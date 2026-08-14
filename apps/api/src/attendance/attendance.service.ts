import { BadRequestException, Injectable, Optional } from '@nestjs/common'
import { AttendanceStatus, PunchType, RequestStatus } from '@prisma/client'
import { PrismaService } from '../database/prisma.service'
import { AuditService } from '../audit/audit.service'
import { PeriodLockService } from '../period-lock/period-lock.service'
import {
  calculateAttendance,
  validatePunchWindow,
} from './attendance-calculator'
import { AttendanceRuleService } from './attendance-rule.service'
import { distanceMeters } from './geo'
import { HolidayService } from './holiday.service'
import { PunchDto } from './dto/punch.dto'
import {
  dateKeyToDbDate,
  dateKeyToNextStart,
  dateKeyToStart,
  getDateKey,
} from './time-utils'

@Injectable()
export class AttendanceService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ruleService: AttendanceRuleService,
    private readonly holidayService: HolidayService,
    @Optional() private readonly periodLockService?: PeriodLockService,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  async getToday(userId: string, now = new Date()) {
    const dateKey = getDateKey(now)
    await this.periodLockService?.ensureUnlocked(dateKey)
    const rule = await this.ruleService.getActiveRule(dateKey)
    if (!rule) {
      return {
        dateKey,
        status: 'NO_RULE',
        isWorkingDay: false,
        rule: null,
        summary: null,
        punches: [],
      }
    }

    const holiday = await this.holidayService.findByDateKey(dateKey)
    const approvedLeave = await this.findApprovedLeave(userId, dateKey)
    const calculation = calculateAttendance({
      dateKey,
      rule: this.ruleService.toCalculatorInput(rule),
      holiday,
      onLeave: Boolean(approvedLeave),
    })
    const summary = await this.prisma.attendanceDaySummary.findUnique({
      where: { userId_attendanceDate: { userId, attendanceDate: dateKeyToDbDate(dateKey) } },
    })
    const punches = await this.findPunches(userId, dateKey)

    return {
      dateKey,
      status:
        summary?.status ??
        (approvedLeave
          ? AttendanceStatus.LEAVE
          : calculation.isWorkingDay
            ? 'NOT_STARTED'
            : AttendanceStatus.REST_DAY),
      isWorkingDay: calculation.isWorkingDay,
      rule: {
        id: rule.id,
        name: rule.name,
        workStartTime: rule.workStartTime,
        workEndTime: rule.workEndTime,
        graceMinutes: rule.graceMinutes,
        earliestInTime: rule.earliestInTime,
        latestOutTime: rule.latestOutTime,
        workDays: this.ruleService.toCalculatorInput(rule).workDays,
        location: rule.location,
      },
      summary,
      punches,
    }
  }

  async punch(userId: string, punchType: PunchType, dto: PunchDto, now = new Date()) {
    const dateKey = getDateKey(now)
    const rule = await this.ruleService.getActiveRule(dateKey)
    if (!rule) throw new BadRequestException('今日没有生效的考勤规则')

    const holiday = await this.holidayService.findByDateKey(dateKey)
    const ruleInput = this.ruleService.toCalculatorInput(rule)
    const dayStatus = calculateAttendance({ dateKey, rule: ruleInput, holiday })
    if (!dayStatus.isWorkingDay) throw new BadRequestException('今日不是考勤工作日')

    const windowError = validatePunchWindow(punchType, now, ruleInput)
    if (windowError) throw new BadRequestException(windowError)
    this.validateLocation(rule.location, dto)

    const existing = await this.prisma.punchRecord.findUnique({ where: { requestId: dto.requestId } })
    if (existing) {
      return { record: existing, summary: await this.recalculate(userId, dateKey) }
    }

    const record = await this.prisma.punchRecord.create({
      data: {
        userId,
        punchType,
        punchedAt: now,
        source: dto.source,
        latitude: dto.latitude,
        longitude: dto.longitude,
        requestId: dto.requestId,
      },
    })
    await this.auditService?.record(userId, 'PUNCH', 'PUNCH_RECORD', record.id, {
      punchType,
      dateKey,
      source: dto.source,
    })
    const summary = await this.recalculate(userId, dateKey)
    return { record, summary }
  }

  async recalculate(userId: string, dateKey: string) {
    await this.periodLockService?.ensureUnlocked(dateKey)
    const rule = await this.ruleService.getActiveRule(dateKey)
    if (!rule) throw new BadRequestException('没有可用于计算的考勤规则')
    const holiday = await this.holidayService.findByDateKey(dateKey)
    const punches = await this.findPunches(userId, dateKey)
    const [approvedLeave, approvedCorrection] = await Promise.all([
      this.findApprovedLeave(userId, dateKey),
      this.findApprovedCorrection(userId, dateKey),
    ])
    const punchedInAt = punches.find((punch) => punch.punchType === PunchType.CHECK_IN)?.punchedAt ?? null
    const punchedOutAt = [...punches]
      .reverse()
      .find((punch) => punch.punchType === PunchType.CHECK_OUT)?.punchedAt ?? null
    const checkIn = approvedCorrection?.requestedInAt ?? punchedInAt
    const checkOut = approvedCorrection?.requestedOutAt ?? punchedOutAt
    const calculation = calculateAttendance({
      dateKey,
      rule: this.ruleService.toCalculatorInput(rule),
      checkInAt: checkIn,
      checkOutAt: checkOut,
      holiday,
      onLeave: Boolean(approvedLeave),
    })

    return this.prisma.attendanceDaySummary.upsert({
      where: { userId_attendanceDate: { userId, attendanceDate: dateKeyToDbDate(dateKey) } },
      create: {
        userId,
        attendanceDate: dateKeyToDbDate(dateKey),
        status: calculation.status,
        checkInAt: checkIn,
        checkOutAt: checkOut,
        lateMinutes: calculation.lateMinutes,
        earlyLeaveMinutes: calculation.earlyLeaveMinutes,
        note: buildSummaryNote(approvedLeave, approvedCorrection),
      },
      update: {
        status: calculation.status,
        checkInAt: checkIn,
        checkOutAt: checkOut,
        lateMinutes: calculation.lateMinutes,
        earlyLeaveMinutes: calculation.earlyLeaveMinutes,
        note: buildSummaryNote(approvedLeave, approvedCorrection),
      },
    })
  }

  private findApprovedLeave(userId: string, dateKey: string) {
    const dayStart = dateKeyToStart(dateKey)
    const dayEnd = dateKeyToNextStart(dateKey)
    return this.prisma.leaveRequest.findFirst({
      where: {
        userId,
        status: RequestStatus.APPROVED,
        startAt: { lt: dayEnd },
        endAt: { gt: dayStart },
      },
      orderBy: { startAt: 'asc' },
    })
  }

  private findApprovedCorrection(userId: string, dateKey: string) {
    return this.prisma.correctionRequest.findFirst({
      where: {
        userId,
        attendanceDate: dateKeyToDbDate(dateKey),
        status: RequestStatus.APPROVED,
      },
      orderBy: [{ updatedAt: 'desc' }, { createdAt: 'desc' }],
    })
  }

  private findPunches(userId: string, dateKey: string) {
    return this.prisma.punchRecord.findMany({
      where: {
        userId,
        punchedAt: {
          gte: dateKeyToStart(dateKey),
          lt: dateKeyToNextStart(dateKey),
        },
      },
      orderBy: { punchedAt: 'asc' },
    })
  }

  private validateLocation(
    location: { latitude: unknown; longitude: unknown; radiusMeters: number; isActive: boolean } | null,
    dto: PunchDto,
  ) {
    if (!location || !location.isActive) return
    if (dto.latitude === undefined || dto.longitude === undefined) {
      throw new BadRequestException('打卡需要提供当前位置')
    }

    const distance = distanceMeters(
      Number(location.latitude),
      Number(location.longitude),
      dto.latitude,
      dto.longitude,
    )
    if (distance > location.radiusMeters) {
      throw new BadRequestException(`当前不在打卡范围内（距离约 ${Math.round(distance)} 米）`)
    }
  }
}

function buildSummaryNote(
  leave: { leaveType: string } | null,
  correction: { requestedInAt: Date | null; requestedOutAt: Date | null } | null,
) {
  if (leave) return `已审批请假：${leave.leaveType}`
  if (correction) return '已审批补卡'
  return null
}
