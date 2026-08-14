import { BadRequestException, Injectable } from '@nestjs/common'
import { AttendanceStatus, Prisma } from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { AuditService } from '../audit/audit.service'
import {
  calculateAttendance,
  type AttendanceCalculationResult,
} from '../attendance/attendance-calculator'
import { AttendanceRuleService } from '../attendance/attendance-rule.service'
import { HolidayService } from '../attendance/holiday.service'
import { PrismaService } from '../database/prisma.service'
import {
  assertDateKey,
  dateKeyToDbDate,
  dateKeyToNextStart,
  dateKeyToStart,
  getDateKey,
} from '../attendance/time-utils'
import { AttendanceRecordQueryDto } from './dto/attendance-record-query.dto'
import { MonthlyReportQueryDto } from './dto/monthly-report-query.dto'
import { ensureMonth } from '../period-lock/month-utils'

const globalReportRoles = ['system_admin', 'attendance_admin']
const reportStatuses = Object.values(AttendanceStatus)

export interface DateRange {
  dateFrom: string
  dateTo: string
}

@Injectable()
export class ReportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ruleService: AttendanceRuleService,
    private readonly holidayService: HolidayService,
    private readonly auditService: AuditService,
  ) {}

  async listAttendanceRecords(actor: AuthenticatedUser, query: AttendanceRecordQueryDto) {
    const range = this.normalizeDateRange(query.dateFrom, query.dateTo)
    const page = query.page ?? 1
    const pageSize = query.pageSize ?? 50
    const userWhere = this.buildUserWhere(actor, query.departmentId, query.userId)
    const where: Prisma.AttendanceDaySummaryWhereInput = {
      attendanceDate: {
        gte: dateKeyToDbDate(range.dateFrom),
        lte: dateKeyToDbDate(range.dateTo),
      },
      status: query.status,
      ...(userWhere ? { user: userWhere } : {}),
    }

    const [rows, total] = await Promise.all([
      this.prisma.attendanceDaySummary.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              employeeNo: true,
              name: true,
              department: { select: { id: true, name: true, code: true } },
            },
          },
        },
        orderBy: [{ attendanceDate: 'desc' }, { user: { employeeNo: 'asc' } }],
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.attendanceDaySummary.count({ where }),
    ])

    const userIds = [...new Set(rows.map((row) => row.userId))]
    const punches = userIds.length
      ? await this.prisma.punchRecord.findMany({
          where: {
            userId: { in: userIds },
            punchedAt: {
              gte: dateKeyToStart(range.dateFrom),
              lt: dateKeyToNextStart(range.dateTo),
            },
          },
          orderBy: { punchedAt: 'asc' },
        })
      : []
    const punchMap = new Map<string, typeof punches>()
    for (const punch of punches) {
      const key = `${punch.userId}:${getDateKey(punch.punchedAt)}`
      const list = punchMap.get(key) ?? []
      list.push(punch)
      punchMap.set(key, list)
    }

    return {
      items: rows.map((row) => ({
        id: row.id,
        attendanceDate: getDateKey(row.attendanceDate),
        status: row.status,
        checkInAt: row.checkInAt,
        checkOutAt: row.checkOutAt,
        lateMinutes: row.lateMinutes,
        earlyLeaveMinutes: row.earlyLeaveMinutes,
        note: row.note,
        user: row.user,
        punches: punchMap.get(`${row.userId}:${getDateKey(row.attendanceDate)}`) ?? [],
      })),
      filters: range,
      pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) },
    }
  }

  async getMonthlyReport(actor: AuthenticatedUser, query: MonthlyReportQueryDto) {
    const month = ensureMonth(query.month)
    const range = monthRange(month)
    const userWhere = this.buildUserWhere(actor, query.departmentId, query.userId)
    const [users, summaries] = await Promise.all([
      this.prisma.user.findMany({
        where: userWhere,
        select: {
          id: true,
          employeeNo: true,
          name: true,
          department: { select: { id: true, name: true, code: true } },
        },
        orderBy: [{ department: { name: 'asc' } }, { employeeNo: 'asc' }],
      }),
      this.prisma.attendanceDaySummary.findMany({
        where: {
          attendanceDate: {
            gte: dateKeyToDbDate(range.dateFrom),
            lte: dateKeyToDbDate(range.dateTo),
          },
          ...(userWhere ? { user: userWhere } : {}),
        },
      }),
    ])

    const todayKey = getDateKey(new Date())
    const dates = dateKeysBetween(range.dateFrom, range.dateTo).filter((dateKey) => dateKey <= todayKey)
    const dayCalculations = await Promise.all(
      dates.map(async (dateKey) => {
        const rule = await this.ruleService.getActiveRule(dateKey)
        if (!rule) return { dateKey, calculation: null }
        const holiday = await this.holidayService.findByDateKey(dateKey)
        const calculation = calculateAttendance({
          dateKey,
          rule: this.ruleService.toCalculatorInput(rule),
          holiday,
        })
        return { dateKey, calculation }
      }),
    )
    const calculationMap = new Map(dayCalculations.map((item) => [item.dateKey, item.calculation]))
    const summaryMap = new Map(summaries.map((summary) => [`${summary.userId}:${getDateKey(summary.attendanceDate)}`, summary]))

    const rows = users.map((user) => buildMonthlyRow(user, dates, calculationMap, summaryMap))
    return {
      month,
      dateFrom: range.dateFrom,
      dateTo: range.dateTo,
      throughDate: dates.at(-1) ?? null,
      rows,
      totals: sumMonthlyRows(rows),
    }
  }

  async exportMonthly(actor: AuthenticatedUser, query: MonthlyReportQueryDto) {
    const report = await this.getMonthlyReport(actor, query)
    const headers = [
      '工号',
      '姓名',
      '部门',
      '应出勤天数',
      '已记录天数',
      '正常',
      '迟到',
      '早退',
      '迟到且早退',
      '缺卡',
      '请假',
      '缺勤',
      '迟到分钟',
      '早退分钟',
    ]
    const rows = report.rows.map((row) => [
      row.user.employeeNo,
      row.user.name,
      row.user.department.name,
      row.scheduledDays,
      row.recordedDays,
      row.normalDays,
      row.lateDays,
      row.earlyLeaveDays,
      row.lateAndEarlyDays,
      row.missingDays,
      row.leaveDays,
      row.absentDays,
      row.lateMinutes,
      row.earlyLeaveMinutes,
    ])
    await this.auditService.record(actor.sub, 'EXPORT', 'MONTHLY_REPORT', report.month, {
      format: 'csv',
      rowCount: rows.length,
    })
    return {
      filename: `attendance-monthly-${report.month}.csv`,
      content: toCsv(headers, rows),
    }
  }

  async exportAttendanceRecords(actor: AuthenticatedUser, query: AttendanceRecordQueryDto) {
    const records = await this.listAttendanceRecords(actor, { ...query, page: 1, pageSize: 100 } as AttendanceRecordQueryDto)
    const headers = ['日期', '工号', '姓名', '部门', '状态', '上班时间', '下班时间', '迟到分钟', '早退分钟', '原始打卡']
    const rows = records.items.map((record) => [
      record.attendanceDate,
      record.user.employeeNo,
      record.user.name,
      record.user.department.name,
      record.status,
      record.checkInAt?.toISOString() ?? '',
      record.checkOutAt?.toISOString() ?? '',
      record.lateMinutes,
      record.earlyLeaveMinutes,
      record.punches.map((punch) => `${punch.punchType}:${punch.punchedAt.toISOString()}`).join('; '),
    ])
    const range = this.normalizeDateRange(query.dateFrom, query.dateTo)
    await this.auditService.record(actor.sub, 'EXPORT', 'ATTENDANCE_RECORDS', null, {
      format: 'csv',
      dateFrom: range.dateFrom,
      dateTo: range.dateTo,
      rowCount: rows.length,
    })
    return {
      filename: `attendance-records-${range.dateFrom}-${range.dateTo}.csv`,
      content: toCsv(headers, rows),
    }
  }

  private buildUserWhere(actor: AuthenticatedUser, departmentId?: string, userId?: string): Prisma.UserWhereInput | undefined {
    const filters: Prisma.UserWhereInput[] = []
    if (!actor.roles.some((role) => globalReportRoles.includes(role))) {
      filters.push({ departmentId: actor.departmentId })
    }
    if (departmentId) filters.push({ departmentId })
    if (userId) filters.push({ id: userId })
    if (!filters.length) return undefined
    return filters.length === 1 ? filters[0] : { AND: filters }
  }

  private normalizeDateRange(dateFrom?: string, dateTo?: string): DateRange {
    const today = getDateKey(new Date())
    const normalizedFrom = dateFrom ?? today
    const normalizedTo = dateTo ?? normalizedFrom
    try {
      assertDateKey(normalizedFrom)
      assertDateKey(normalizedTo)
    } catch {
      throw new BadRequestException('查询日期必须是有效的 YYYY-MM-DD')
    }
    if (normalizedTo < normalizedFrom) throw new BadRequestException('结束日期不能早于开始日期')
    const start = dateKeyToDbDate(normalizedFrom).getTime()
    const end = dateKeyToDbDate(normalizedTo).getTime()
    if ((end - start) / 86_400_000 > 93) throw new BadRequestException('单次最多查询 94 天')
    return { dateFrom: normalizedFrom, dateTo: normalizedTo }
  }
}

function monthRange(month: string): DateRange {
  const [year, monthNumber] = month.split('-').map(Number)
  const lastDay = new Date(Date.UTC(year, monthNumber, 0)).toISOString().slice(0, 10)
  return { dateFrom: `${month}-01`, dateTo: lastDay }
}

function dateKeysBetween(dateFrom: string, dateTo: string): string[] {
  const keys: string[] = []
  const cursor = dateKeyToDbDate(dateFrom)
  const end = dateKeyToDbDate(dateTo)
  while (cursor <= end) {
    keys.push(cursor.toISOString().slice(0, 10))
    cursor.setUTCDate(cursor.getUTCDate() + 1)
  }
  return keys
}

function buildMonthlyRow(
  user: {
    id: string
    employeeNo: string
    name: string
    department: { id: string; name: string; code: string | null }
  },
  dates: string[],
  calculations: Map<string, AttendanceCalculationResult | null>,
  summaries: Map<string, {
    userId: string
    attendanceDate: Date
    status: AttendanceStatus
    lateMinutes: number
    earlyLeaveMinutes: number
  }>,
) {
  const statusCounts = Object.fromEntries(reportStatuses.map((status) => [status, 0])) as Record<AttendanceStatus, number>
  let scheduledDays = 0
  let recordedDays = 0
  let lateMinutes = 0
  let earlyLeaveMinutes = 0

  for (const dateKey of dates) {
    const calculation = calculations.get(dateKey)
    if (!calculation) continue
    const summary = summaries.get(`${user.id}:${dateKey}`)
    const status = summary?.status ?? (calculation.isWorkingDay ? AttendanceStatus.ABSENT : AttendanceStatus.REST_DAY)
    statusCounts[status] += 1
    if (calculation.isWorkingDay) scheduledDays += 1
    if (summary) {
      recordedDays += 1
      lateMinutes += summary.lateMinutes
      earlyLeaveMinutes += summary.earlyLeaveMinutes
    }
  }

  return {
    user,
    scheduledDays,
    recordedDays,
    normalDays: statusCounts.NORMAL,
    lateDays: statusCounts.LATE,
    earlyLeaveDays: statusCounts.EARLY_LEAVE,
    lateAndEarlyDays: statusCounts.LATE_AND_EARLY,
    missingDays: statusCounts.MISSING,
    leaveDays: statusCounts.LEAVE,
    absentDays: statusCounts.ABSENT,
    restDays: statusCounts.REST_DAY,
    lateMinutes,
    earlyLeaveMinutes,
    statusCounts,
  }
}

function sumMonthlyRows(rows: ReturnType<typeof buildMonthlyRow>[]) {
  return rows.reduce(
    (total, row) => ({
      scheduledDays: total.scheduledDays + row.scheduledDays,
      recordedDays: total.recordedDays + row.recordedDays,
      normalDays: total.normalDays + row.normalDays,
      lateDays: total.lateDays + row.lateDays,
      earlyLeaveDays: total.earlyLeaveDays + row.earlyLeaveDays,
      lateAndEarlyDays: total.lateAndEarlyDays + row.lateAndEarlyDays,
      missingDays: total.missingDays + row.missingDays,
      leaveDays: total.leaveDays + row.leaveDays,
      absentDays: total.absentDays + row.absentDays,
      restDays: total.restDays + row.restDays,
      lateMinutes: total.lateMinutes + row.lateMinutes,
      earlyLeaveMinutes: total.earlyLeaveMinutes + row.earlyLeaveMinutes,
    }),
    {
      scheduledDays: 0,
      recordedDays: 0,
      normalDays: 0,
      lateDays: 0,
      earlyLeaveDays: 0,
      lateAndEarlyDays: 0,
      missingDays: 0,
      leaveDays: 0,
      absentDays: 0,
      restDays: 0,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
    },
  )
}

function toCsv(headers: string[], rows: unknown[][]) {
  return `\uFEFF${[headers, ...rows].map((row) => row.map(csvValue).join(',')).join('\r\n')}\r\n`
}

function csvValue(value: unknown) {
  const text = value === null || value === undefined ? '' : String(value)
  return /[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}
