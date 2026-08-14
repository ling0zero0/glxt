import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { AttendanceRule } from '@prisma/client'
import { PrismaService } from '../database/prisma.service'
import { CreateAttendanceRuleDto } from './dto/create-attendance-rule.dto'
import { UpdateAttendanceRuleDto } from './dto/update-attendance-rule.dto'
import { parseClockTime, parseWorkDays, type AttendanceRuleInput } from './attendance-calculator'
import { dateKeyToStart } from './time-utils'

@Injectable()
export class AttendanceRuleService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.attendanceRule.findMany({
      include: { location: true },
      orderBy: [{ effectiveFrom: 'desc' }, { createdAt: 'desc' }],
    })
  }

  async create(dto: CreateAttendanceRuleDto) {
    this.validateRuleTimes(dto.workStartTime, dto.workEndTime, dto.effectiveFrom, dto.effectiveTo)
    await this.ensureLocation(dto.locationId)

    try {
      return await this.prisma.attendanceRule.create({
        data: {
          name: dto.name,
          workStartTime: dto.workStartTime,
          workEndTime: dto.workEndTime,
          graceMinutes: dto.graceMinutes,
          earliestInTime: dto.earliestInTime,
          latestOutTime: dto.latestOutTime,
          workDays: normalizeWorkDays(dto.workDays),
          effectiveFrom: new Date(dto.effectiveFrom),
          effectiveTo: dto.effectiveTo ? new Date(dto.effectiveTo) : null,
          locationId: dto.locationId,
        },
        include: { location: true },
      })
    } catch (error) {
      if (isUniqueError(error)) throw new ConflictException('考勤规则数据已存在')
      throw error
    }
  }

  async update(id: string, dto: UpdateAttendanceRuleDto) {
    const existing = await this.prisma.attendanceRule.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException('考勤规则不存在')

    const workStartTime = dto.workStartTime ?? existing.workStartTime
    const workEndTime = dto.workEndTime ?? existing.workEndTime
    const effectiveFrom = dto.effectiveFrom ?? existing.effectiveFrom.toISOString()
    const effectiveTo = dto.effectiveTo === undefined
      ? existing.effectiveTo?.toISOString()
      : dto.effectiveTo ?? undefined
    this.validateRuleTimes(workStartTime, workEndTime, effectiveFrom, effectiveTo)
    await this.ensureLocation(dto.locationId === undefined ? existing.locationId ?? undefined : dto.locationId ?? undefined)

    return this.prisma.attendanceRule.update({
      where: { id },
      data: {
        name: dto.name,
        workStartTime: dto.workStartTime,
        workEndTime: dto.workEndTime,
        graceMinutes: dto.graceMinutes,
        earliestInTime: dto.earliestInTime,
        latestOutTime: dto.latestOutTime,
        workDays: dto.workDays ? normalizeWorkDays(dto.workDays) : undefined,
        effectiveFrom: dto.effectiveFrom ? new Date(dto.effectiveFrom) : undefined,
        effectiveTo: dto.effectiveTo === undefined ? undefined : dto.effectiveTo ? new Date(dto.effectiveTo) : null,
        locationId: dto.locationId === undefined ? undefined : dto.locationId,
        isActive: dto.isActive,
      },
      include: { location: true },
    })
  }

  async getActiveRule(dateKey: string) {
    const target = dateKeyToStart(dateKey)
    return this.prisma.attendanceRule.findFirst({
      where: {
        isActive: true,
        effectiveFrom: { lte: target },
        OR: [{ effectiveTo: null }, { effectiveTo: { gte: target } }],
      },
      include: { location: true },
      orderBy: { effectiveFrom: 'desc' },
    })
  }

  toCalculatorInput(rule: AttendanceRule): AttendanceRuleInput {
    return {
      workStartTime: rule.workStartTime,
      workEndTime: rule.workEndTime,
      graceMinutes: rule.graceMinutes,
      workDays: parseWorkDays(rule.workDays),
      earliestInTime: rule.earliestInTime,
      latestOutTime: rule.latestOutTime,
    }
  }

  private async ensureLocation(locationId?: string | null) {
    if (!locationId) return
    const location = await this.prisma.attendanceLocation.findUnique({ where: { id: locationId } })
    if (!location) throw new NotFoundException('打卡地点不存在')
  }

  private validateRuleTimes(
    workStartTime: string,
    workEndTime: string,
    effectiveFrom: string,
    effectiveTo?: string | null,
  ) {
    try {
      if (parseClockTime(workEndTime) <= parseClockTime(workStartTime)) {
        throw new Error('下班时间必须晚于上班时间')
      }
      const from = new Date(effectiveFrom)
      if (Number.isNaN(from.getTime())) throw new Error('生效时间无效')
      if (effectiveTo) {
        const to = new Date(effectiveTo)
        if (Number.isNaN(to.getTime()) || to <= from) throw new Error('失效时间必须晚于生效时间')
      }
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : '考勤规则参数无效')
    }
  }
}

function normalizeWorkDays(days: number[]) {
  return [...new Set(days)].sort((a, b) => a - b).join(',')
}

function isUniqueError(error: unknown): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}
