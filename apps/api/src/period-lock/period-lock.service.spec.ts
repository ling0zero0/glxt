import { RequestStatus } from '@prisma/client'
import { PeriodLockService } from './period-lock.service'

const admin = {
  sub: 'admin-1',
  employeeNo: 'admin',
  name: '系统管理员',
  departmentId: 'department-1',
  roles: ['system_admin'],
}

function createPrisma() {
  return {
    attendancePeriodLock: {
      findMany: jest.fn().mockResolvedValue([]),
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'lock-1', isLocked: true }),
      update: jest.fn().mockResolvedValue({ id: 'lock-1', isLocked: false }),
    },
  }
}

describe('PeriodLockService', () => {
  it('creates a monthly lock and records the operation', async () => {
    const prisma = createPrisma()
    const auditService = { record: jest.fn().mockResolvedValue({}) }
    const service = new PeriodLockService(prisma as never, auditService as never)

    await service.lock(admin, '2026-08')

    expect(prisma.attendancePeriodLock.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ isLocked: true, lockedById: 'admin-1' }),
    })
    expect(auditService.record).toHaveBeenCalledWith(
      'admin-1',
      'LOCK',
      'ATTENDANCE_PERIOD',
      'lock-1',
      { month: '2026-08' },
    )
  })

  it('rejects operations from a non-admin account', async () => {
    const prisma = createPrisma()
    const auditService = { record: jest.fn() }
    const service = new PeriodLockService(prisma as never, auditService as never)

    await expect(
      service.lock({ ...admin, roles: ['department_leader'] }, '2026-08'),
    ).rejects.toThrow('当前账号没有锁定考勤月份的权限')
    expect(prisma.attendancePeriodLock.create).not.toHaveBeenCalled()
  })

  it('blocks writes while a month is locked', async () => {
    const prisma = createPrisma()
    prisma.attendancePeriodLock.findMany.mockResolvedValue([
      { periodMonth: new Date('2026-08-01T00:00:00.000Z') },
    ])
    const auditService = { record: jest.fn() }
    const service = new PeriodLockService(prisma as never, auditService as never)

    await expect(service.ensureUnlocked('2026-08-03')).rejects.toThrow('考勤月份已锁定')
  })

  it('unlocks a locked month and records the operator', async () => {
    const prisma = createPrisma()
    prisma.attendancePeriodLock.findUnique.mockResolvedValue({
      id: 'lock-1',
      isLocked: true,
    })
    const auditService = { record: jest.fn().mockResolvedValue({}) }
    const service = new PeriodLockService(prisma as never, auditService as never)

    await service.unlock(admin, '2026-08')

    expect(prisma.attendancePeriodLock.update).toHaveBeenCalledWith({
      where: { id: 'lock-1' },
      data: expect.objectContaining({ isLocked: false, unlockedById: 'admin-1' }),
    })
    expect(auditService.record).toHaveBeenCalledWith(
      'admin-1',
      'UNLOCK',
      'ATTENDANCE_PERIOD',
      'lock-1',
      { month: '2026-08' },
    )
  })
})
