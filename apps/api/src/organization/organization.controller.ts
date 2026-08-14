import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common'
import { UserStatus } from '@prisma/client'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { CreateDepartmentDto } from './dto/create-department.dto'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateDepartmentDto } from './dto/update-department.dto'
import { UpdateUserStatusDto } from './dto/update-user-status.dto'
import { OrganizationService } from './organization.service'

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Get('departments')
  @Roles('system_admin', 'attendance_admin')
  listDepartments() {
    return this.organizationService.listDepartments()
  }

  @Post('departments')
  @Roles('system_admin', 'attendance_admin')
  createDepartment(@Body() dto: CreateDepartmentDto) {
    return this.organizationService.createDepartment(dto)
  }

  @Patch('departments/:id')
  @Roles('system_admin', 'attendance_admin')
  updateDepartment(@Param('id') id: string, @Body() dto: UpdateDepartmentDto) {
    return this.organizationService.updateDepartment(id, dto)
  }

  @Get('roles')
  @Roles('system_admin', 'attendance_admin')
  listRoles() {
    return this.organizationService.listRoles()
  }

  @Get('users')
  @Roles('system_admin', 'attendance_admin', 'department_leader')
  listUsers(@CurrentUser() user: AuthenticatedUser) {
    return this.organizationService.listUsers(user)
  }

  @Post('users')
  @Roles('system_admin', 'attendance_admin')
  createUser(@Body() dto: CreateUserDto) {
    return this.organizationService.createUser(dto)
  }

  @Patch('users/:id/status')
  @Roles('system_admin', 'attendance_admin')
  updateUserStatus(@Param('id') id: string, @Body() dto: UpdateUserStatusDto) {
    return this.organizationService.updateUserStatus(id, dto.status as UserStatus)
  }
}
