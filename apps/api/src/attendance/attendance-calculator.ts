import { AttendanceStatus, PunchType } from '@prisma/client'

export interface AttendanceRuleInput {
  workStartTime: string
  workEndTime: string
  graceMinutes: number
  workDays: number[]
  earliestInTime?: string | null
  latestOutTime?: string | null
}

export interface AttendanceCalculationInput {
  dateKey: string
  rule: AttendanceRuleInput
  checkInAt?: Date | null
  checkOutAt?: Date | null
  holiday?: { isWorkingDay: boolean } | null
  onLeave?: boolean
  timezone?: string
}

export interface AttendanceCalculationResult {
  status: AttendanceStatus
  lateMinutes: number
  earlyLeaveMinutes: number
  isWorkingDay: boolean
}

const weekdayNumbers: Record<string, number> = {
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
  Sun: 7,
}

export function calculateAttendance(
  input: AttendanceCalculationInput,
): AttendanceCalculationResult {
  const timezone = input.timezone ?? 'Asia/Shanghai'
  const weekday = getWeekday(input.dateKey, timezone)
  const isWorkingDay = input.holiday
    ? input.holiday.isWorkingDay
    : input.rule.workDays.includes(weekday)

  if (!isWorkingDay) {
    return result(AttendanceStatus.REST_DAY, 0, 0, false)
  }

  if (input.onLeave) {
    return result(AttendanceStatus.LEAVE, 0, 0, true)
  }

  const hasCheckIn = Boolean(input.checkInAt)
  const hasCheckOut = Boolean(input.checkOutAt)

  if (!hasCheckIn && !hasCheckOut) {
    return result(AttendanceStatus.ABSENT, 0, 0, true)
  }

  if (!hasCheckIn || !hasCheckOut) {
    return result(AttendanceStatus.MISSING, 0, 0, true)
  }

  const startMinutes = parseClockTime(input.rule.workStartTime)
  const endMinutes = parseClockTime(input.rule.workEndTime)
  const checkInMinutes = getMinutes(input.checkInAt!, timezone)
  const checkOutMinutes = getMinutes(input.checkOutAt!, timezone)
  const lateMinutes = Math.max(0, checkInMinutes - startMinutes - input.rule.graceMinutes)
  const earlyLeaveMinutes = Math.max(0, endMinutes - input.rule.graceMinutes - checkOutMinutes)

  let status: AttendanceStatus = AttendanceStatus.NORMAL
  if (lateMinutes > 0 && earlyLeaveMinutes > 0) status = AttendanceStatus.LATE_AND_EARLY
  else if (lateMinutes > 0) status = AttendanceStatus.LATE
  else if (earlyLeaveMinutes > 0) status = AttendanceStatus.EARLY_LEAVE

  return result(status, lateMinutes, earlyLeaveMinutes, true)
}

export function validatePunchWindow(
  punchType: PunchType,
  now: Date,
  rule: AttendanceRuleInput,
  timezone = 'Asia/Shanghai',
): string | null {
  const nowMinutes = getMinutes(now, timezone)

  if (punchType === PunchType.CHECK_IN && rule.earliestInTime) {
    if (nowMinutes < parseClockTime(rule.earliestInTime)) return '当前尚未到上班打卡时间'
  }

  if (punchType === PunchType.CHECK_OUT && rule.latestOutTime) {
    if (nowMinutes > parseClockTime(rule.latestOutTime)) return '当前已超过下班打卡时间'
  }

  return null
}

export function parseWorkDays(value: string): number[] {
  const days = value
    .split(',')
    .map((day) => Number(day.trim()))
    .filter((day) => Number.isInteger(day) && day >= 1 && day <= 7)

  return [...new Set(days)].sort((a, b) => a - b)
}

export function parseClockTime(value: string): number {
  const match = /^(?:[01]\d|2[0-3]):[0-5]\d$/.exec(value)
  if (!match) throw new Error(`无效的时间格式：${value}`)
  const [hours, minutes] = value.split(':').map(Number)
  return hours * 60 + minutes
}

function getWeekday(dateKey: string, timezone: string): number {
  const date = new Date(`${dateKey}T12:00:00+08:00`)
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: timezone, weekday: 'short' }).format(date)
  const number = weekdayNumbers[weekday]
  if (!number) throw new Error(`无法解析日期：${dateKey}`)
  return number
}

function getMinutes(date: Date, timezone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const hour = Number(parts.find((part) => part.type === 'hour')?.value)
  const minute = Number(parts.find((part) => part.type === 'minute')?.value)
  return hour * 60 + minute
}

function result(
  status: AttendanceStatus,
  lateMinutes: number,
  earlyLeaveMinutes: number,
  isWorkingDay: boolean,
): AttendanceCalculationResult {
  return { status, lateMinutes, earlyLeaveMinutes, isWorkingDay }
}
