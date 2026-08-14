import { AttendanceStatus, PunchType } from '@prisma/client'
import { AttendanceService } from './attendance.service'

const rule = {
  id: 'rule-1',
  name: '标准工作日',
  workStartTime: '09:00',
  workEndTime: '17:00',
  graceMinutes: 5,
  earliestInTime: '07:00',
  latestOutTime: '22:00',
  workDays: '1,2,3,4,5',
  effectiveFrom: new Date('2026-08-01T00:00:00+08:00'),
  effectiveTo: null,
  isActive: true,
  locationId: null,
  location: null,
  createdAt: new Date(),
  updatedAt: new Date(),
}

describe('AttendanceService', () => {
  function createService(overrides?: {
    existingRequest?: object | null
    approvedLeave?: object | null
    approvedCorrection?: object | null
    punches?: object[]
  }) {
    const record = {
      id: 'punch-1',
      userId: 'user-1',
      punchType: PunchType.CHECK_IN,
      punchedAt: new Date('2026-08-03T01:00:00.000Z'),
      source: 'H5',
      latitude: null,
      longitude: null,
      requestId: 'request-1',
      createdAt: new Date(),
    }
    const prisma = {
      punchRecord: {
        findUnique: jest.fn().mockResolvedValue(overrides?.existingRequest ?? null),
        create: jest.fn().mockResolvedValue(record),
        findMany: jest.fn().mockResolvedValue(overrides?.punches ?? [record]),
      },
      leaveRequest: {
        findFirst: jest.fn().mockResolvedValue(overrides?.approvedLeave ?? null),
      },
      correctionRequest: {
        findFirst: jest.fn().mockResolvedValue(overrides?.approvedCorrection ?? null),
      },
      attendanceDaySummary: {
        findUnique: jest.fn().mockResolvedValue(null),
        upsert: jest.fn().mockResolvedValue({ status: AttendanceStatus.MISSING }),
      },
    }
    const ruleService = {
      getActiveRule: jest.fn().mockResolvedValue(rule),
      toCalculatorInput: jest.fn().mockReturnValue({
        workStartTime: '09:00',
        workEndTime: '17:00',
        graceMinutes: 5,
        workDays: [1, 2, 3, 4, 5],
        earliestInTime: '07:00',
        latestOutTime: '22:00',
      }),
    }
    const holidayService = { findByDateKey: jest.fn().mockResolvedValue(null) }
    return {
      service: new AttendanceService(prisma as never, ruleService as never, holidayService as never),
      prisma,
    }
  }

  it('writes an immutable punch record and recalculates the day summary', async () => {
    const { service, prisma } = createService()
    const now = new Date('2026-08-03T01:00:00.000Z')

    const result = await service.punch(
      'user-1',
      PunchType.CHECK_IN,
      { requestId: 'request-1', source: 'H5' },
      now,
    )

    expect(prisma.punchRecord.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 'user-1',
        punchType: PunchType.CHECK_IN,
        punchedAt: now,
        requestId: 'request-1',
      }),
    })
    expect(prisma.attendanceDaySummary.upsert).toHaveBeenCalled()
    expect(result.summary.status).toBe(AttendanceStatus.MISSING)
  })

  it('returns an idempotent result for a retried punch request', async () => {
    const existing = { id: 'existing-punch' }
    const { service, prisma } = createService({ existingRequest: existing })

    const result = await service.punch(
      'user-1',
      PunchType.CHECK_IN,
      { requestId: 'request-1', source: 'H5' },
      new Date('2026-08-03T01:00:00.000Z'),
    )

    expect(result.record).toBe(existing)
    expect(prisma.punchRecord.create).not.toHaveBeenCalled()
  })

  it('marks a day as leave after an approved leave request', async () => {
    const { service, prisma } = createService({
      approvedLeave: { leaveType: '事假' },
    })

    await service.recalculate('user-1', '2026-08-03')

    expect(prisma.attendanceDaySummary.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({
          status: AttendanceStatus.LEAVE,
          note: '已审批请假：事假',
        }),
      }),
    )
  })

  it('uses approved correction times when recalculating a day', async () => {
    const { service, prisma } = createService({
      punches: [],
      approvedCorrection: {
        requestedInAt: new Date('2026-08-03T01:00:00.000Z'),
        requestedOutAt: new Date('2026-08-03T09:00:00.000Z'),
      },
    })

    await service.recalculate('user-1', '2026-08-03')

    expect(prisma.attendanceDaySummary.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({
          status: AttendanceStatus.NORMAL,
          checkInAt: new Date('2026-08-03T01:00:00.000Z'),
          checkOutAt: new Date('2026-08-03T09:00:00.000Z'),
          note: '已审批补卡',
        }),
      }),
    )
  })
})
