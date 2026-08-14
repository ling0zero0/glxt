import { ForbiddenException, Injectable, NotFoundException, BadRequestException, Optional } from '@nestjs/common'
import { ApprovalDecision, RequestStatus } from '@prisma/client'
import { AttendanceService } from '../attendance/attendance.service'
import { getDateKey } from '../attendance/time-utils'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { PrismaService } from '../database/prisma.service'
import { AuditService } from '../audit/audit.service'
import { PeriodLockService } from '../period-lock/period-lock.service'
import { ApprovalCommentDto } from './dto/approval-comment.dto'

type RequestType = 'LEAVE' | 'CORRECTION'

@Injectable()
export class ApprovalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly attendanceService: AttendanceService,
    @Optional() private readonly periodLockService?: PeriodLockService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  async listPending(actor: AuthenticatedUser) {
    const canViewAll = actor.roles.some((role) => ['system_admin', 'attendance_admin'].includes(role))
    const userScope = canViewAll ? undefined : { departmentId: actor.departmentId }
    const [leaveRequests, correctionRequests] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where: { status: RequestStatus.PENDING, user: userScope },
        include: { user: { include: { department: true } } },
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.correctionRequest.findMany({
        where: { status: RequestStatus.PENDING, user: userScope },
        include: { user: { include: { department: true } } },
        orderBy: { createdAt: 'asc' },
      }),
    ])
    return { leaveRequests, correctionRequests }
  }

  async decide(
    actor: AuthenticatedUser,
    requestType: RequestType,
    id: string,
    decision: ApprovalDecision,
    dto: ApprovalCommentDto,
  ) {
    if (requestType !== 'LEAVE' && requestType !== 'CORRECTION') {
      throw new BadRequestException('申请类型无效')
    }
    const request = await this.findRequest(requestType, id)
    if (!request) throw new NotFoundException('审批申请不存在')
    if (request.status !== RequestStatus.PENDING) throw new BadRequestException('该申请已经处理')
    if (decision === ApprovalDecision.REJECTED && !dto.comment?.trim()) {
      throw new BadRequestException('驳回申请必须填写原因')
    }
    this.ensureScope(actor, request.user.departmentId)
    if ('startAt' in request) {
      await this.periodLockService?.ensureRangeUnlocked(dateKeysBetween(request.startAt, request.endAt))
    } else {
      await this.periodLockService?.ensureUnlocked(getDateKey(request.attendanceDate))
    }

    const [updated] = await this.prisma.$transaction([
      requestType === 'LEAVE'
        ? this.prisma.leaveRequest.update({ where: { id }, data: { status: decision } })
        : this.prisma.correctionRequest.update({ where: { id }, data: { status: decision } }),
      this.prisma.approvalRecord.create({
        data: {
          requestType,
          requestId: id,
          approverId: actor.sub,
          decision,
          comment: dto.comment,
        },
      }),
    ])

    if (decision === ApprovalDecision.APPROVED) {
      if ('startAt' in request) {
        for (const dateKey of dateKeysBetween(request.startAt, request.endAt)) {
          await this.attendanceService.recalculate(request.userId, dateKey)
        }
      } else {
        await this.attendanceService.recalculate(request.userId, getDateKey(request.attendanceDate))
      }
    }

    await this.auditService?.record(actor.sub, decision === ApprovalDecision.APPROVED ? 'APPROVE' : 'REJECT', `${requestType}_REQUEST`, id, {
      requestType,
      decision,
      comment: dto.comment ?? null,
    })

    return updated
  }

  private async findRequest(requestType: RequestType, id: string) {
    if (requestType === 'LEAVE') {
      return this.prisma.leaveRequest.findUnique({ where: { id }, include: { user: true } })
    }
    return this.prisma.correctionRequest.findUnique({ where: { id }, include: { user: true } })
  }

  private ensureScope(actor: AuthenticatedUser, departmentId: string) {
    const isGlobal = actor.roles.some((role) => ['system_admin', 'attendance_admin'].includes(role))
    if (!isGlobal && (!actor.roles.includes('department_leader') || actor.departmentId !== departmentId)) {
      throw new ForbiddenException('当前账号没有审批该申请的权限')
    }
  }
}

function dateKeysBetween(startAt: Date, endAt: Date): string[] {
  const start = new Date(startAt)
  const end = new Date(endAt)
  end.setMilliseconds(end.getMilliseconds() - 1)
  const keys: string[] = []
  let cursor = new Date(start)
  while (cursor <= end && keys.length < 366) {
    keys.push(getDateKey(cursor))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return [...new Set(keys)]
}
