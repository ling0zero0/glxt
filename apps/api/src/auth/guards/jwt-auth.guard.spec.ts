import { ExecutionContext } from '@nestjs/common'
import { JwtAuthGuard } from './jwt-auth.guard'

describe('JwtAuthGuard', () => {
  function contextFor(request: { headers: { authorization?: string }; user?: unknown }) {
    return {
      switchToHttp: () => ({ getRequest: () => request }),
    } as unknown as ExecutionContext
  }

  it('rejects a request without a bearer token', async () => {
    const guard = new JwtAuthGuard({ verifyAsync: jest.fn() } as never, {} as never)
    const request = { headers: {} }

    await expect(guard.canActivate(contextFor(request))).rejects.toThrow('缺少有效的登录凭证')
  })

  it('attaches the verified user to the request', async () => {
    const payload = {
      sub: 'user-1',
      employeeNo: 'T001',
      name: '测试教师',
      departmentId: 'department-1',
      roles: ['teacher'],
    }
    const jwtService = { verifyAsync: jest.fn().mockResolvedValue(payload) }
    const prisma = {
      user: {
        findUnique: jest.fn().mockResolvedValue({
          employeeNo: 'T001',
          name: '测试教师',
          departmentId: 'department-1',
          status: 'ACTIVE',
          userRoles: [{ role: { code: 'teacher' } }],
        }),
      },
    }
    const guard = new JwtAuthGuard(jwtService as never, prisma as never)
    const request: { headers: { authorization?: string }; user?: unknown } = {
      headers: { authorization: 'Bearer token' },
    }

    await expect(guard.canActivate(contextFor(request))).resolves.toBe(true)
    expect(request.user).toEqual(payload)
  })
})
