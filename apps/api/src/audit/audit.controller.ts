import { Controller, Get, Query, UseGuards } from '@nestjs/common'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { AuditService } from './audit.service'
import { AuditLogQueryDto } from './dto/audit-log-query.dto'

@Controller('audit-logs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('system_admin', 'attendance_admin')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  list(@CurrentUser() user: AuthenticatedUser, @Query() query: AuditLogQueryDto) {
    return this.auditService.list(user, query)
  }
}
