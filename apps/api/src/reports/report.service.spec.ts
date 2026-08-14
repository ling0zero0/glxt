import { AttendanceStatus, PunchType } from '@prisma/client'
import { ReportService } from './report.service'

const admin = {
  sub: 'admin-1',
  employeeNo: 'admin',
  name: '系统管理员',
  departmentId: 'department-1',
  roles: ['system_admin'],
}

const teacher = {
  id: 'teacher-1',
  employeeNo: 'T001',
  name: '测试教师',
  department: { id: 'department-1', name: '语文组', code: 'CHINESE' },
}

function createPrisma() {
  return {
    attendanceDaySummary: {
      findMany: jest.fn().mockResolvedValue([]),
      count: jest.fn().mockResolvedValue(0),
    },
    punchRecord: {
      findMany: jest.fn().mockResolvedValue([]),
    },
    user: {
      findMany: jest.fn().mockResolvedValue([teacher]),
    },
  }
}

describe('ReportService', () => {
  it('returns paged attendance records with their raw punches', async () => {
    const prisma = createPrisma()
    const summary = {
      id: 'summary-1',
      userId: 'teacher-1',
      attendanceDate: new Date('2026-08-03T00:00:00.000Z'),
      status: AttendanceStatus.LATE,
      checkInAt: new Date('2026-08-03T01:10:00.000Z'),
      checkOutAt: new Date('2026-08-03T09:00:00.000Z'),
      lateMinutes: 10,
      earlyLeaveMinutes: 0,
      note: null,
      user: teacher,
    }
    prisma.attendanceDaySummary.findMany.mockResolvedValue([summary])
    prisma.attendanceDaySummary.count.mockResolvedValue(1)
    prisma.punchRecord.findMany.mockResolvedValue([
      {
        id: 'punch-1',
        userId: 'teacher-1',
        punchType: PunchType.CHECK_IN,
        punchedAt: new Date('2026-08-03T01:10:00.000Z'),
        source: 'H5',
      },
    ])
    const service = new ReportService(
      prisma as never,
      {} as never,
      {} as never,
      { record: jest.fn() } as never,
    )

    const result = await service.listAttendanceRecords(admin, {
      dateFrom: '2026-08-03',
      dateTo: '2026-08-03',
      page: 1,
      pageSize: 20,
    })

    expect(result.pagination.total).toBe(1)
    expect(result.items[0]).toEqual(
      expect.objectContaining({ attendanceDate: '2026-08-03', status: AttendanceStatus.LATE }),
    )
    expect(result.items[0].punches).toHaveLength(1)
  })

  it('counts missing historical workdays as absent in a monthly report', async () => {
    const prisma = createPrisma()
    prisma.attendanceDaySummary.findMany.mockResolvedValue([
      {
        userId: 'teacher-1',
        attendanceDate: new Date('2026-07-01T00:00:00.000Z'),
        status: AttendanceStatus.NORMAL,
        lateMinutes: 0,
        earlyLeaveMinutes: 0,
      },
    ])
    const ruleService = {
      getActiveRule: jest.fn().mockResolvedValue({
        workStartTime: '09:00',
        workEndTime: '17:00',
        graceMinutes: 5,
        workDays: '1,2,3,4,5',
        earliestInTime: null,
        latestOutTime: null,
      }),
      toCalculatorInput: jest.fn().mockReturnValue({
        workStartTime: '09:00',
        workEndTime: '17:00',
        graceMinutes: 5,
        workDays: [1, 2, 3, 4, 5],
        earliestInTime: null,
        latestOutTime: null,
      }),
    }
    const holidayService = { findByDateKey: jest.fn().mockResolvedValue(null) }
    const service = new ReportService(
      prisma as never,
      ruleService as never,
      holidayService as never,
      { record: jest.fn() } as never,
    )

    const result = await service.getMonthlyReport(admin, { month: '2026-07' })

    expect(result.rows[0].normalDays).toBeGreaterThanOrEqual(1)
    expect(result.rows[0].absentDays).toBeGreaterThan(0)
    expect(result.rows[0].scheduledDays).toBeGreaterThan(0)
  })

  it('exports a UTF-8 CSV and records the export audit', async () => {
    const prisma = createPrisma()
    const auditService = { record: jest.fn().mockResolvedValue({}) }
    const ruleService = {
      getActiveRule: jest.fn().mockResolvedValue(null),
      toCalculatorInput: jest.fn(),
    }
    const service = new ReportService(
      prisma as never,
      ruleService as never,
      {} as never,
      auditService as never,
    )

    const result = await service.exportMonthly(admin, { month: '2026-08' })

    expect(result.filename).toBe('attendance-monthly-2026-08.csv')
    expect(result.content.startsWith('\uFEFF')).toBe(true)
    expect(result.content).toContain('工号')
    expect(auditService.record).toHaveBeenCalledWith(
      'admin-1',
      'EXPORT',
      'MONTHLY_REPORT',
      '2026-08',
      expect.objectContaining({ format: 'csv' }),
    )
  })

  it('limits department leaders to their own department in report queries', async () => {
    const prisma = createPrisma()
    const service = new ReportService(
      prisma as never,
      {} as never,
      {} as never,
      { record: jest.fn() } as never,
    )
    const leader = { ...admin, departmentId: 'department-2', roles: ['department_leader'] }

    await service.listAttendanceRecords(leader, {
      dateFrom: '2026-08-03',
      dateTo: '2026-08-03',
    })

    expect(prisma.attendanceDaySummary.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({ user: { departmentId: 'department-2' } }),
      }),
    )
  })
})
