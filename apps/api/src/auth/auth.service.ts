import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { UserStatus } from '@prisma/client'
import { compare } from 'bcryptjs'
import { PrismaService } from '../database/prisma.service'
import { LoginDto } from './dto/login.dto'
import { AuthenticatedUser } from './types/authenticated-user'

type UserWithAccess = NonNullable<Awaited<ReturnType<AuthService['findUserWithAccess']>>>

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(dto: LoginDto) {
    const user = await this.findUserWithAccess(dto.login)
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('账号或密码错误')
    }

    const passwordMatches = await compare(dto.password, user.passwordHash)
    if (!passwordMatches) {
      throw new UnauthorizedException('账号或密码错误')
    }

    const accessUser = this.toAuthenticatedUser(user)
    const accessToken = await this.jwtService.signAsync(accessUser)

    return {
      accessToken,
      user: this.toPublicUser(user),
    }
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        department: true,
        userRoles: { include: { role: true } },
      },
    })

    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('账号不存在或已停用')
    }

    return this.toPublicUser(user)
  }

  private async findUserWithAccess(login: string) {
    return this.prisma.user.findFirst({
      where: {
        OR: [{ employeeNo: login }, { phone: login }],
      },
      include: {
        department: true,
        userRoles: { include: { role: true } },
      },
    })
  }

  private toAuthenticatedUser(user: UserWithAccess): AuthenticatedUser {
    return {
      sub: user.id,
      employeeNo: user.employeeNo,
      name: user.name,
      departmentId: user.departmentId,
      roles: user.userRoles.map(({ role }) => role.code),
    }
  }

  private toPublicUser(user: UserWithAccess) {
    return {
      id: user.id,
      employeeNo: user.employeeNo,
      name: user.name,
      phone: user.phone,
      status: user.status,
      department: {
        id: user.department.id,
        name: user.department.name,
        code: user.department.code,
      },
      roles: user.userRoles.map(({ role }) => ({
        code: role.code,
        name: role.name,
      })),
    }
  }
}
