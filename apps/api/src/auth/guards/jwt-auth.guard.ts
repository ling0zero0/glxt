import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { Request } from 'express'
import { PrismaService } from '../../database/prisma.service'
import { AuthenticatedUser } from '../types/authenticated-user'

type AuthenticatedRequest = Request & { user?: AuthenticatedUser }

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>()
    const authorization = request.headers.authorization
    const [scheme, token] = authorization?.split(' ') ?? []

    if (scheme?.toLowerCase() !== 'bearer' || !token) {
      throw new UnauthorizedException('缺少有效的登录凭证')
    }

    try {
      const payload = await this.jwtService.verifyAsync<AuthenticatedUser>(token)
      const user = await this.prisma.user.findUnique({
        where: { id: payload.sub },
        select: {
          employeeNo: true,
          name: true,
          departmentId: true,
          status: true,
          userRoles: { select: { role: { select: { code: true } } } },
        },
      })

      if (!user || user.status !== 'ACTIVE') {
        throw new UnauthorizedException('账号不存在或已停用')
      }

      request.user = {
        ...payload,
        employeeNo: user.employeeNo,
        name: user.name,
        departmentId: user.departmentId,
        roles: user.userRoles.map(({ role }) => role.code),
      }
      return true
    } catch (error) {
      if (error instanceof UnauthorizedException) throw error
      throw new UnauthorizedException('登录凭证已失效或无效')
    }
  }
}
