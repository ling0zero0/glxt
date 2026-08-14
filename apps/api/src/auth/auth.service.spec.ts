import { UserStatus } from '@prisma/client'
import { hash } from 'bcryptjs'
import { AuthService } from './auth.service'

describe('AuthService', () => {
  const user = {
    id: 'user-1',
    employeeNo: 'T001',
    name: '测试教师',
    phone: '13800000000',
    passwordHash: '',
    status: UserStatus.ACTIVE,
    departmentId: 'department-1',
    department: { id: 'department-1', name: '语文组', code: 'CHINESE' },
    userRoles: [{ role: { code: 'teacher', name: '教师' } }],
  }

  it('returns an access token and sanitized user on valid credentials', async () => {
    user.passwordHash = await hash('secret123', 4)
    const prisma = { user: { findFirst: jest.fn().mockResolvedValue(user) } }
    const jwtService = { signAsync: jest.fn().mockResolvedValue('access-token') }
    const service = new AuthService(prisma as never, jwtService as never)

    const result = await service.login({ login: 'T001', password: 'secret123' })

    expect(result.accessToken).toBe('access-token')
    expect(result.user.employeeNo).toBe('T001')
    expect(result.user.roles).toEqual([{ code: 'teacher', name: '教师' }])
    expect(result.user).not.toHaveProperty('passwordHash')
  })

  it('rejects an invalid password without revealing which credential failed', async () => {
    user.passwordHash = await hash('secret123', 4)
    const prisma = { user: { findFirst: jest.fn().mockResolvedValue(user) } }
    const jwtService = { signAsync: jest.fn() }
    const service = new AuthService(prisma as never, jwtService as never)

    await expect(service.login({ login: 'T001', password: 'wrong123' })).rejects.toThrow(
      '账号或密码错误',
    )
    expect(jwtService.signAsync).not.toHaveBeenCalled()
  })
})
