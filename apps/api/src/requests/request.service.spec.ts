import { RequestStatus } from '@prisma/client'
import { RequestService } from './request.service'

function createPrisma() {
  return {
    leaveRequest: {
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'leave-1' }),
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({ id: 'leave-1', status: RequestStatus.WITHDRAWN }),
    },
    correctionRequest: {
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'correction-1' }),
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({ id: 'correction-1', status: RequestStatus.WITHDRAWN }),
    },
    approvalRecord: {
      findMany: jest.fn().mockResolvedValue([]),
    },
  }
}

describe('RequestService', () => {
  it('rejects an overlapping leave request', async () => {
    const prisma = createPrisma()
    prisma.leaveRequest.findFirst.mockResolvedValue({ id: 'existing-leave' })
    const service = new RequestService(prisma as never)

    await expect(
      service.createLeave('user-1', {
        leaveType: '事假',
        startAt: '2026-08-03T09:00:00+08:00',
        endAt: '2026-08-03T17:00:00+08:00',
        reason: '个人事务',
      }),
    ).rejects.toThrow('当前时间范围内已有请假申请')
    expect(prisma.leaveRequest.create).not.toHaveBeenCalled()
  })

  it('creates a correction request with normalized date values', async () => {
    const prisma = createPrisma()
    const service = new RequestService(prisma as never)

    await service.createCorrection('user-1', {
      attendanceDate: '2026-08-03',
      requestedInAt: '2026-08-03T09:00:00+08:00',
      requestedOutAt: '2026-08-03T17:00:00+08:00',
      reason: '忘记打卡',
    })

    expect(prisma.correctionRequest.create).toHaveBeenCalledWith({
      data: {
        userId: 'user-1',
        attendanceDate: new Date('2026-08-03T00:00:00.000Z'),
        requestedInAt: new Date('2026-08-03T01:00:00.000Z'),
        requestedOutAt: new Date('2026-08-03T09:00:00.000Z'),
        reason: '忘记打卡',
      },
    })
  })

  it('rejects correction times outside the attendance date', async () => {
    const prisma = createPrisma()
    const service = new RequestService(prisma as never)

    await expect(
      service.createCorrection('user-1', {
        attendanceDate: '2026-08-03',
        requestedInAt: '2026-08-04T09:00:00+08:00',
        reason: '日期填写错误',
      }),
    ).rejects.toThrow('补卡时间必须属于考勤日期')
    expect(prisma.correctionRequest.findFirst).not.toHaveBeenCalled()
  })

  it('withdraws only a pending request owned by the current user', async () => {
    const prisma = createPrisma()
    prisma.leaveRequest.findUnique.mockResolvedValue({
      id: 'leave-1',
      userId: 'user-1',
      status: RequestStatus.PENDING,
    })
    const service = new RequestService(prisma as never)

    await service.withdraw('user-1', 'LEAVE', 'leave-1')

    expect(prisma.leaveRequest.update).toHaveBeenCalledWith({
      where: { id: 'leave-1' },
      data: { status: RequestStatus.WITHDRAWN, withdrawnAt: expect.any(Date) },
    })
  })

  it('does not allow an approved request to be withdrawn', async () => {
    const prisma = createPrisma()
    prisma.correctionRequest.findUnique.mockResolvedValue({
      id: 'correction-1',
      userId: 'user-1',
      status: RequestStatus.APPROVED,
    })
    const service = new RequestService(prisma as never)

    await expect(service.withdraw('user-1', 'CORRECTION', 'correction-1')).rejects.toThrow(
      '只有待审批申请可以撤回',
    )
    expect(prisma.correctionRequest.update).not.toHaveBeenCalled()
  })

  it('returns the latest rejection reason with personal request history', async () => {
    const prisma = createPrisma()
    prisma.leaveRequest.findMany.mockResolvedValue([
      {
        id: 'leave-1',
        status: RequestStatus.REJECTED,
        reason: '请假原因',
      },
    ])
    prisma.approvalRecord.findMany.mockResolvedValue([
      {
        requestType: 'LEAVE',
        requestId: 'leave-1',
        comment: '请补充证明材料',
      },
    ])
    const service = new RequestService(prisma as never)

    const result = await service.listMine('user-1')

    expect(result.leaveRequests[0]).toEqual(
      expect.objectContaining({ rejectionReason: '请补充证明材料' }),
    )
  })
})
