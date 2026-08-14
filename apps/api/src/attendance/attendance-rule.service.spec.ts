import { AttendanceRuleService } from './attendance-rule.service'

describe('AttendanceRuleService', () => {
  it('normalizes work days when creating a rule', async () => {
    const created = { id: 'rule-1', workDays: '1,3,5' }
    const prisma = {
      attendanceLocation: { findUnique: jest.fn() },
      attendanceRule: { create: jest.fn().mockResolvedValue(created) },
    }
    const service = new AttendanceRuleService(prisma as never)

    const result = await service.create({
      name: '标准工作日',
      workStartTime: '09:00',
      workEndTime: '17:00',
      graceMinutes: 5,
      workDays: [5, 1, 1, 3],
      effectiveFrom: '2026-08-01T00:00:00+08:00',
    })

    expect(result).toEqual(created)
    expect(prisma.attendanceRule.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ workDays: '1,3,5' }) }),
    )
  })

  it('rejects a rule whose end time is not after its start time', async () => {
    const prisma = {
      attendanceLocation: { findUnique: jest.fn() },
      attendanceRule: { create: jest.fn() },
    }
    const service = new AttendanceRuleService(prisma as never)

    await expect(
      service.create({
        name: '错误规则',
        workStartTime: '17:00',
        workEndTime: '09:00',
        graceMinutes: 0,
        workDays: [1, 2, 3, 4, 5],
        effectiveFrom: '2026-08-01T00:00:00+08:00',
      }),
    ).rejects.toThrow('下班时间必须晚于上班时间')
    expect(prisma.attendanceRule.create).not.toHaveBeenCalled()
  })
})
