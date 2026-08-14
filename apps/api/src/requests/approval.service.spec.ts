import { ApprovalDecision, RequestStatus } from '@prisma/client'
import { ApprovalService } from './approval.service'

const globalAdmin = {
  sub: 'admin-1',
  employeeNo: 'admin',
  name: '系统管理员',
  departmentId: 'system-department',
  roles: ['system_admin'],
}

function createPrisma() {
  const prisma = {
    leaveRequest: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest.fn().mockResolvedValue({ id: 'leave-1', status: RequestStatus.APPROVED }),
    },
    correctionRequest: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn(),
      update: jest
        .fn()
        .mockResolvedValue({ id: 'correction-1', status: RequestStatus.APPROVED }),
    },
    approvalRecord: {
      create: jest.fn().mockResolvedValue({ id: 'approval-1' }),
    },
    $transaction: jest.fn(async (operations: Promise<unknown>[]) => Promise.all(operations)),
  }
  return prisma
}

describe('ApprovalService', () => {
  it('approves a multi-day leave and recalculates every affected date', async () => {
    const prisma = createPrisma()
    prisma.leaveRequest.findUnique.mockResolvedValue({
      id: 'leave-1',
      userId: 'teacher-1',
      status: RequestStatus.PENDING,
      startAt: new Date('2026-08-03T00:00:00+08:00'),
      endAt: new Date('2026-08-05T00:00:00+08:00'),
      user: { departmentId: 'department-1' },
    })
    const attendanceService = { recalculate: jest.fn().mockResolvedValue({}) }
    const service = new ApprovalService(prisma as never, attendanceService as never)

    const result = await service.decide(
      globalAdmin,
      'LEAVE',
      'leave-1',
      ApprovalDecision.APPROVED,
      {},
    )

    expect(result).toEqual({ id: 'leave-1', status: RequestStatus.APPROVED })
    expect(attendanceService.recalculate).toHaveBeenCalledTimes(2)
    expect(attendanceService.recalculate).toHaveBeenNthCalledWith(1, 'teacher-1', '2026-08-03')
    expect(attendanceService.recalculate).toHaveBeenNthCalledWith(2, 'teacher-1', '2026-08-04')
    expect(prisma.approvalRecord.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        requestType: 'LEAVE',
        requestId: 'leave-1',
        approverId: 'admin-1',
        decision: ApprovalDecision.APPROVED,
      }),
    })
  })

  it('approves a correction and recalculates its attendance date', async () => {
    const prisma = createPrisma()
    prisma.correctionRequest.findUnique.mockResolvedValue({
      id: 'correction-1',
      userId: 'teacher-1',
      status: RequestStatus.PENDING,
      attendanceDate: new Date('2026-08-03T00:00:00.000Z'),
      user: { departmentId: 'department-1' },
    })
    const attendanceService = { recalculate: jest.fn().mockResolvedValue({}) }
    const service = new ApprovalService(prisma as never, attendanceService as never)

    await service.decide(
      globalAdmin,
      'CORRECTION',
      'correction-1',
      ApprovalDecision.APPROVED,
      {},
    )

    expect(attendanceService.recalculate).toHaveBeenCalledWith('teacher-1', '2026-08-03')
  })

  it('requires a reason when rejecting an application', async () => {
    const prisma = createPrisma()
    prisma.leaveRequest.findUnique.mockResolvedValue({
      id: 'leave-1',
      userId: 'teacher-1',
      status: RequestStatus.PENDING,
      user: { departmentId: 'department-1' },
    })
    const attendanceService = { recalculate: jest.fn() }
    const service = new ApprovalService(prisma as never, attendanceService as never)

    await expect(
      service.decide(globalAdmin, 'LEAVE', 'leave-1', ApprovalDecision.REJECTED, { comment: '  ' }),
    ).rejects.toThrow('驳回申请必须填写原因')
    expect(prisma.$transaction).not.toHaveBeenCalled()
  })

  it('limits department leaders to their own department', async () => {
    const prisma = createPrisma()
    prisma.leaveRequest.findUnique.mockResolvedValue({
      id: 'leave-1',
      userId: 'teacher-1',
      status: RequestStatus.PENDING,
      user: { departmentId: 'other-department' },
    })
    const attendanceService = { recalculate: jest.fn() }
    const service = new ApprovalService(prisma as never, attendanceService as never)
    const leader = {
      ...globalAdmin,
      departmentId: 'department-1',
      roles: ['department_leader'],
    }

    await expect(
      service.decide(leader, 'LEAVE', 'leave-1', ApprovalDecision.APPROVED, {}),
    ).rejects.toThrow('当前账号没有审批该申请的权限')
    expect(prisma.$transaction).not.toHaveBeenCalled()
  })
})
