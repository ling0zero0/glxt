import { ExecutionContext } from '@nestjs/common'
import { RolesGuard } from './roles.guard'

describe('RolesGuard', () => {
  function contextFor(user: { roles: string[] }) {
    return {
      getHandler: () => 'handler',
      getClass: () => 'class',
      switchToHttp: () => ({ getRequest: () => ({ user }) }),
    } as unknown as ExecutionContext
  }

  it('allows a user with one of the required roles', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['attendance_admin']) }
    const guard = new RolesGuard(reflector as never)

    expect(guard.canActivate(contextFor({ roles: ['attendance_admin'] }))).toBe(true)
  })

  it('rejects a user outside the required role set', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue(['system_admin']) }
    const guard = new RolesGuard(reflector as never)

    expect(() => guard.canActivate(contextFor({ roles: ['teacher'] }))).toThrow(
      '当前账号没有执行此操作的权限',
    )
  })
})
