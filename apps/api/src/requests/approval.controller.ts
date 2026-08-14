import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common'
import { ApprovalDecision } from '@prisma/client'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { ApprovalService } from './approval.service'
import { ApprovalCommentDto } from './dto/approval-comment.dto'

@Controller('approval-requests')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('system_admin', 'attendance_admin', 'department_leader')
export class ApprovalController {
  constructor(private readonly approvalService: ApprovalService) {}

  @Get()
  listPending(@CurrentUser() user: AuthenticatedUser) {
    return this.approvalService.listPending(user)
  }

  @Post(':requestType/:id/approve')
  approve(
    @CurrentUser() user: AuthenticatedUser,
    @Param('requestType') requestType: 'LEAVE' | 'CORRECTION',
    @Param('id') id: string,
    @Body() dto: ApprovalCommentDto,
  ) {
    return this.approvalService.decide(user, requestType, id, ApprovalDecision.APPROVED, dto)
  }

  @Post(':requestType/:id/reject')
  reject(
    @CurrentUser() user: AuthenticatedUser,
    @Param('requestType') requestType: 'LEAVE' | 'CORRECTION',
    @Param('id') id: string,
    @Body() dto: ApprovalCommentDto,
  ) {
    return this.approvalService.decide(user, requestType, id, ApprovalDecision.REJECTED, dto)
  }
}
