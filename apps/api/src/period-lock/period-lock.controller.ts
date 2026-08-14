import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { PeriodLockService } from './period-lock.service'

@Controller('attendance-period-locks')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('system_admin', 'attendance_admin')
export class PeriodLockController {
  constructor(private readonly periodLockService: PeriodLockService) {}

  @Get()
  list() {
    return this.periodLockService.list()
  }

  @Get(':month')
  get(@Param('month') month: string) {
    return this.periodLockService.get(month)
  }

  @Post(':month/lock')
  lock(@CurrentUser() user: AuthenticatedUser, @Param('month') month: string) {
    return this.periodLockService.lock(user, month)
  }

  @Post(':month/unlock')
  unlock(@CurrentUser() user: AuthenticatedUser, @Param('month') month: string) {
    return this.periodLockService.unlock(user, month)
  }
}
