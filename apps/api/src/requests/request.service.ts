import {
  ConflictException,
  Injectable,
  NotFoundException,
  BadRequestException,
  Optional,
} from '@nestjs/common'
import { RequestStatus } from '@prisma/client'
import { PrismaService } from '../database/prisma.service'
import { AuditService } from '../audit/audit.service'
import { PeriodLockService } from '../period-lock/period-lock.service'
import { CreateCorrectionRequestDto } from './dto/create-correction-request.dto'
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto'
import { dateKeyToDbDate, getDateKey } from '../attendance/time-utils'

@Injectable()
export class RequestService {
  constructor(
    private readonly prisma: PrismaService,
    @Optional() private readonly periodLockService?: PeriodLockService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  async createLeave(userId: string, dto: CreateLeaveRequestDto) {
    const startAt = new Date(dto.startAt)
    const endAt = new Date(dto.endAt)
    this.ensureTimeRange(startAt, endAt)
    await this.periodLockService?.ensureRangeUnlocked(dateKeysBetween(startAt, endAt))

    const conflict = await this.prisma.leaveRequest.findFirst({
      where: {
        userId,
        status: { in: [RequestStatus.PENDING, RequestStatus.APPROVED] },
        startAt: { lt: endAt },
        endAt: { gt: startAt },
      },
    })
    if (conflict) throw new ConflictException('当前时间范围内已有请假申请')

    const request = await this.prisma.leaveRequest.create({
      data: {
        userId,
        leaveType: dto.leaveType,
        startAt,
        endAt,
        reason: dto.reason,
      },
    })
    await this.auditService?.record(userId, 'CREATE', 'LEAVE_REQUEST', request.id, {
      startAt: startAt.toISOString(),
      endAt: endAt.toISOString(),
      leaveType: dto.leaveType,
    })
    return request
  }

  async createCorrection(userId: string, dto: CreateCorrectionRequestDto) {
    if (!dto.requestedInAt && !dto.requestedOutAt) {
      throw new BadRequestException('至少填写一个补卡时间')
    }

    const requestedInAt = dto.requestedInAt ? new Date(dto.requestedInAt) : null
    const requestedOutAt = dto.requestedOutAt ? new Date(dto.requestedOutAt) : null
    this.ensureCorrectionTimes(dto.attendanceDate, requestedInAt, requestedOutAt)
    await this.periodLockService?.ensureUnlocked(dto.attendanceDate)
    const attendanceDate = dateKeyToDbDate(dto.attendanceDate)

    const conflict = await this.prisma.correctionRequest.findFirst({
      where: {
        userId,
        attendanceDate,
        status: { in: [RequestStatus.PENDING, RequestStatus.APPROVED] },
      },
    })
    if (conflict) throw new ConflictException('该日期已有补卡申请')

    const request = await this.prisma.correctionRequest.create({
      data: {
        userId,
        attendanceDate,
        requestedInAt,
        requestedOutAt,
        reason: dto.reason,
      },
    })
    await this.auditService?.record(userId, 'CREATE', 'CORRECTION_REQUEST', request.id, {
      attendanceDate: dto.attendanceDate,
    })
    return request
  }

  async listMine(userId: string) {
    const [leaveRequests, correctionRequests] = await Promise.all([
      this.prisma.leaveRequest.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.correctionRequest.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
      }),
    ])
    const rejectionRecords = await this.prisma.approvalRecord.findMany({
      where: {
        decision: 'REJECTED',
        OR: [
          { requestType: 'LEAVE', requestId: { in: leaveRequests.map(({ id }) => id) } },
          { requestType: 'CORRECTION', requestId: { in: correctionRequests.map(({ id }) => id) } },
        ],
      },
      orderBy: { createdAt: 'desc' },
    })
    const rejectionByKey = new Map(
      rejectionRecords.map((record) => [`${record.requestType}:${record.requestId}`, record.comment]),
    )

    return {
      leaveRequests: leaveRequests.map((request) => ({
        ...request,
        rejectionReason: rejectionByKey.get(`LEAVE:${request.id}`) ?? null,
      })),
      correctionRequests: correctionRequests.map((request) => ({
        ...request,
        rejectionReason: rejectionByKey.get(`CORRECTION:${request.id}`) ?? null,
      })),
    }
  }

  async withdraw(userId: string, requestType: 'LEAVE' | 'CORRECTION', id: string) {
    if (requestType === 'LEAVE') {
      const request = await this.prisma.leaveRequest.findUnique({ where: { id } })
      if (!request || request.userId !== userId) throw new NotFoundException('请假申请不存在')
      this.ensurePending(request.status)
      await this.periodLockService?.ensureRangeUnlocked(dateKeysBetween(request.startAt, request.endAt))
      const updated = await this.prisma.leaveRequest.update({
        where: { id },
        data: { status: RequestStatus.WITHDRAWN, withdrawnAt: new Date() },
      })
      await this.auditService?.record(userId, 'WITHDRAW', 'LEAVE_REQUEST', id)
      return updated
    }

    const request = await this.prisma.correctionRequest.findUnique({ where: { id } })
    if (!request || request.userId !== userId) throw new NotFoundException('补卡申请不存在')
    this.ensurePending(request.status)
    await this.periodLockService?.ensureUnlocked(getDateKey(request.attendanceDate))
    const updated = await this.prisma.correctionRequest.update({
      where: { id },
      data: { status: RequestStatus.WITHDRAWN, withdrawnAt: new Date() },
    })
    await this.auditService?.record(userId, 'WITHDRAW', 'CORRECTION_REQUEST', id)
    return updated
  }

  private ensurePending(status: RequestStatus) {
    if (status !== RequestStatus.PENDING) throw new ConflictException('只有待审批申请可以撤回')
  }

  private ensureTimeRange(startAt: Date, endAt: Date) {
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime()) || endAt <= startAt) {
      throw new BadRequestException('申请结束时间必须晚于开始时间')
    }
  }

  private ensureCorrectionTimes(
    attendanceDate: string,
    requestedInAt: Date | null,
    requestedOutAt: Date | null,
  ) {
    for (const requestedAt of [requestedInAt, requestedOutAt]) {
      if (!requestedAt || Number.isNaN(requestedAt.getTime())) {
        throw new BadRequestException('补卡时间格式无效')
      }
      if (getDateKey(requestedAt) !== attendanceDate) {
        throw new BadRequestException('补卡时间必须属于考勤日期')
      }
    }

    if (requestedInAt && requestedOutAt && requestedOutAt <= requestedInAt) {
      throw new BadRequestException('补卡下班时间必须晚于上班时间')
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
