import { AttendanceStatus, PunchType } from '@prisma/client'
import {
  calculateAttendance,
  parseClockTime,
  parseWorkDays,
  validatePunchWindow,
  type AttendanceRuleInput,
} from './attendance-calculator'

const rule: AttendanceRuleInput = {
  workStartTime: '09:00',
  workEndTime: '17:00',
  graceMinutes: 5,
  workDays: [1, 2, 3, 4, 5],
  earliestInTime: '07:00',
  latestOutTime: '22:00',
}

const shanghai = (value: string) => new Date(`${value}+08:00`)

describe('attendance calculator', () => {
  it('calculates normal attendance within the grace window', () => {
    const result = calculateAttendance({
      dateKey: '2026-08-03',
      rule,
      checkInAt: shanghai('2026-08-03T09:05:00'),
      checkOutAt: shanghai('2026-08-03T17:00:00'),
    })

    expect(result).toEqual({
      status: AttendanceStatus.NORMAL,
      lateMinutes: 0,
      earlyLeaveMinutes: 0,
      isWorkingDay: true,
    })
  })

  it('calculates late, early leave, and combined abnormal states', () => {
    expect(
      calculateAttendance({
        dateKey: '2026-08-03',
        rule,
        checkInAt: shanghai('2026-08-03T09:06:00'),
        checkOutAt: shanghai('2026-08-03T17:00:00'),
      }).status,
    ).toBe(AttendanceStatus.LATE)

    expect(
      calculateAttendance({
        dateKey: '2026-08-03',
        rule,
        checkInAt: shanghai('2026-08-03T09:00:00'),
        checkOutAt: shanghai('2026-08-03T16:54:00'),
      }).status,
    ).toBe(AttendanceStatus.EARLY_LEAVE)

    expect(
      calculateAttendance({
        dateKey: '2026-08-03',
        rule,
        checkInAt: shanghai('2026-08-03T09:06:00'),
        checkOutAt: shanghai('2026-08-03T16:54:00'),
      }).status,
    ).toBe(AttendanceStatus.LATE_AND_EARLY)
  })

  it('distinguishes missing punches, absence, leave, and rest days', () => {
    expect(calculateAttendance({ dateKey: '2026-08-03', rule }).status).toBe(AttendanceStatus.ABSENT)
    expect(
      calculateAttendance({
        dateKey: '2026-08-03',
        rule,
        checkInAt: shanghai('2026-08-03T09:00:00'),
      }).status,
    ).toBe(AttendanceStatus.MISSING)
    expect(
      calculateAttendance({ dateKey: '2026-08-03', rule, onLeave: true }).status,
    ).toBe(AttendanceStatus.LEAVE)
    expect(calculateAttendance({ dateKey: '2026-08-09', rule }).status).toBe(AttendanceStatus.REST_DAY)
  })

  it('honors a working holiday override and punch windows', () => {
    expect(
      calculateAttendance({
        dateKey: '2026-08-09',
        rule,
        holiday: { isWorkingDay: true },
        checkInAt: shanghai('2026-08-09T09:00:00'),
        checkOutAt: shanghai('2026-08-09T17:00:00'),
      }).status,
    ).toBe(AttendanceStatus.NORMAL)

    expect(
      validatePunchWindow(PunchType.CHECK_IN, shanghai('2026-08-03T06:59:00'), rule),
    ).toBe('当前尚未到上班打卡时间')
    expect(
      validatePunchWindow(PunchType.CHECK_OUT, shanghai('2026-08-03T22:01:00'), rule),
    ).toBe('当前已超过下班打卡时间')
  })

  it('parses and validates rule time values', () => {
    expect(parseClockTime('09:30')).toBe(570)
    expect(parseWorkDays('5,1,1,8,0,3')).toEqual([1, 3, 5])
    expect(() => parseClockTime('25:00')).toThrow('无效的时间格式')
  })
})
