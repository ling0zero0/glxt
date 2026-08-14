import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { AuditService } from '../audit/audit.service'
import { PrismaService } from '../database/prisma.service'
import { monthOfDateKey, monthToDbDate, ensureMonth } from './month-utils'

const globalAdminRoles = ['system_admin', 'attendance_admin']

@Injectable()
export class PeriodLockService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly auditService: AuditService,
  ) {}

  list() {
    return this.prisma.attendancePeriodLock.findMany({
      orderBy: { periodMonth: 'desc' },
      include: {
        lockedBy: { select: { id: true, employeeNo: true, name: true } },
        unlockedBy: { select: { id: true, employeeNo: true, name: true } },
      },
    })
  }

  async get(month: string) {
    return this.prisma.attendancePeriodLock.findUnique({ where: { periodMonth: monthToDbDate(month) } })
  }

  async lock(actor: AuthenticatedUser, month: string) {
    this.ensureAdmin(actor)
    const normalizedMonth = ensureMonth(month)
    const periodMonth = monthToDbDate(normalizedMonth)
    const existing = await this.prisma.attendancePeriodLock.findUnique({ where: { periodMonth } })
    if (existing?.isLocked) throw new ConflictException('该月份已经锁定')

    const lock = existing
      ? await this.prisma.attendancePeriodLock.update({
          where: { id: existing.id },
          data: {
            isLocked: true,
            lockedAt: new Date(),
            lockedById: actor.sub,
            unlockedAt: null,
            unlockedById: null,
          },
        })
      : await this.prisma.attendancePeriodLock.create({
          data: { periodMonth, isLocked: true, lockedById: actor.sub },
        })

    await this.auditService.record(actor.sub, 'LOCK', 'ATTENDANCE_PERIOD', lock.id, {
      month: normalizedMonth,
    })
    return lock
  }

  async unlock(actor: AuthenticatedUser, month: string) {
    this.ensureAdmin(actor)
    const normalizedMonth = ensureMonth(month)
    const existing = await this.prisma.attendancePeriodLock.findUnique({
      where: { periodMonth: monthToDbDate(normalizedMonth) },
    })
    if (!existing) throw new NotFoundException('该月份尚未锁定')
    if (!existing.isLocked) throw new ConflictException('该月份已经解锁')

    const lock = await this.prisma.attendancePeriodLock.update({
      where: { id: existing.id },
      data: { isLocked: false, unlockedAt: new Date(), unlockedById: actor.sub },
    })
    await this.auditService.record(actor.sub, 'UNLOCK', 'ATTENDANCE_PERIOD', lock.id, {
      month: normalizedMonth,
    })
    return lock
  }

  async ensureUnlocked(dateKey: string) {
    await this.ensureMonthsUnlocked([monthOfDateKey(dateKey)])
  }

  async ensureRangeUnlocked(dateKeys: string[]) {
    await this.ensureMonthsUnlocked([...new Set(dateKeys.map(monthOfDateKey))])
  }

  private async ensureMonthsUnlocked(months: string[]) {
    if (!months.length) return
    const locks = await this.prisma.attendancePeriodLock.findMany({
      where: {
        periodMonth: { in: months.map(monthToDbDate) },
        isLocked: true,
      },
      select: { periodMonth: true },
    })
    if (locks.length) {
      throw new ConflictException(`考勤月份已锁定：${locks.map((lock) => lock.periodMonth.toISOString().slice(0, 7)).join('、')}`)
    }
  }

  private ensureAdmin(actor: AuthenticatedUser) {
    if (!actor.roles.some((role) => globalAdminRoles.includes(role))) {
      throw new ForbiddenException('当前账号没有锁定考勤月份的权限')
    }
  }
}
