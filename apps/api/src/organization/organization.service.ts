import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { UserStatus } from '@prisma/client'
import { hash } from 'bcryptjs'
import { PrismaService } from '../database/prisma.service'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { CreateDepartmentDto } from './dto/create-department.dto'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateDepartmentDto } from './dto/update-department.dto'

@Injectable()
export class OrganizationService {
  constructor(private readonly prisma: PrismaService) {}

  listDepartments() {
    return this.prisma.department.findMany({
      include: { _count: { select: { users: true } } },
      orderBy: { name: 'asc' },
    })
  }

  async createDepartment(dto: CreateDepartmentDto) {
    if (dto.parentId) await this.ensureDepartment(dto.parentId)

    try {
      return await this.prisma.department.create({ data: dto })
    } catch (error) {
      if (this.isUniqueConstraintError(error)) {
        throw new ConflictException('部门编码已存在')
      }
      throw error
    }
  }

  async updateDepartment(id: string, dto: UpdateDepartmentDto) {
    await this.ensureDepartment(id)
    if (dto.parentId) {
      if (dto.parentId === id) throw new ConflictException('部门不能将自己设为上级部门')
      await this.ensureDepartment(dto.parentId)
    }

    try {
      return await this.prisma.department.update({ where: { id }, data: dto })
    } catch (error) {
      if (this.isUniqueConstraintError(error)) {
        throw new ConflictException('部门编码已存在')
      }
      throw error
    }
  }

  listRoles() {
    return this.prisma.role.findMany({
      orderBy: [{ isSystem: 'desc' }, { code: 'asc' }],
      select: { id: true, code: true, name: true, description: true, isSystem: true },
    })
  }

  async listUsers(actor: AuthenticatedUser) {
    const canViewAll = actor.roles.some((role) =>
      ['system_admin', 'attendance_admin'].includes(role),
    )
    const users = await this.prisma.user.findMany({
      where: canViewAll ? undefined : { departmentId: actor.departmentId },
      include: {
        department: true,
        userRoles: { include: { role: true } },
      },
      orderBy: [{ department: { name: 'asc' } }, { employeeNo: 'asc' }],
    })

    return users.map((user) => this.toPublicUser(user))
  }

  async createUser(dto: CreateUserDto) {
    await this.ensureDepartment(dto.departmentId)
    const roles = await this.prisma.role.findMany({ where: { code: { in: dto.roleCodes } } })
    if (roles.length !== dto.roleCodes.length || roles.length !== new Set(dto.roleCodes).size) {
      throw new NotFoundException('存在无效的角色编码')
    }

    try {
      const user = await this.prisma.user.create({
        data: {
          employeeNo: dto.employeeNo,
          name: dto.name,
          phone: dto.phone,
          passwordHash: await hash(dto.password, 12),
          departmentId: dto.departmentId,
          userRoles: {
            create: roles.map((role) => ({ roleId: role.id })),
          },
        },
        include: {
          department: true,
          userRoles: { include: { role: true } },
        },
      })

      return this.toPublicUser(user)
    } catch (error) {
      if (this.isUniqueConstraintError(error)) {
        throw new ConflictException('工号或手机号已存在')
      }
      throw error
    }
  }

  async updateUserStatus(id: string, status: UserStatus) {
    await this.ensureUser(id)
    const user = await this.prisma.user.update({
      where: { id },
      data: { status },
      include: {
        department: true,
        userRoles: { include: { role: true } },
      },
    })

    return this.toPublicUser(user)
  }

  private async ensureDepartment(id: string) {
    const department = await this.prisma.department.findUnique({ where: { id } })
    if (!department) throw new NotFoundException('部门不存在')
    return department
  }

  private async ensureUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } })
    if (!user) throw new NotFoundException('教师账号不存在')
    return user
  }

  private toPublicUser(user: {
    id: string
    employeeNo: string
    name: string
    phone: string | null
    status: UserStatus
    department: { id: string; name: string; code: string | null }
    userRoles: { role: { code: string; name: string } }[]
  }) {
    return {
      id: user.id,
      employeeNo: user.employeeNo,
      name: user.name,
      phone: user.phone,
      status: user.status,
      department: user.department,
      roles: user.userRoles.map(({ role }) => ({ code: role.code, name: role.name })),
    }
  }

  private isUniqueConstraintError(error: unknown): error is { code: string } {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
  }
}
