import { UserStatus } from '@prisma/client'
import { OrganizationService } from './organization.service'

describe('OrganizationService', () => {
  it('rejects an unknown parent department', async () => {
    const prisma = {
      department: { findUnique: jest.fn().mockResolvedValue(null) },
    }
    const service = new OrganizationService(prisma as never)

    await expect(
      service.createDepartment({ name: '语文组', parentId: 'missing-parent' }),
    ).rejects.toThrow('部门不存在')
  })

  it('creates a user with a hashed password and assigned roles', async () => {
    const createdUser = {
      id: 'user-1',
      employeeNo: 'T001',
      name: '测试教师',
      phone: null,
      status: UserStatus.ACTIVE,
      department: { id: 'department-1', name: '语文组', code: 'CHINESE' },
      userRoles: [{ role: { code: 'teacher', name: '教师' } }],
    }
    const prisma = {
      department: { findUnique: jest.fn().mockResolvedValue({ id: 'department-1' }) },
      role: {
        findMany: jest.fn().mockResolvedValue([{ id: 'role-1', code: 'teacher' }]),
      },
      user: { create: jest.fn().mockResolvedValue(createdUser) },
    }
    const service = new OrganizationService(prisma as never)

    const result = await service.createUser({
      employeeNo: 'T001',
      name: '测试教师',
      password: 'secret123',
      departmentId: 'department-1',
      roleCodes: ['teacher'],
    })

    expect(result.employeeNo).toBe('T001')
    expect(result.roles).toEqual([{ code: 'teacher', name: '教师' }])
    const createCall = prisma.user.create.mock.calls[0][0]
    expect(createCall.data.passwordHash).not.toBe('secret123')
    expect(createCall.data.userRoles.create).toEqual([{ roleId: 'role-1' }])
  })

  it('limits department leaders to their own department', async () => {
    const prisma = {
      user: { findMany: jest.fn().mockResolvedValue([]) },
    }
    const service = new OrganizationService(prisma as never)

    await service.listUsers({
      sub: 'leader-1',
      employeeNo: 'L001',
      name: '部门负责人',
      departmentId: 'department-1',
      roles: ['department_leader'],
    })

    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { departmentId: 'department-1' } }),
    )
  })
})
