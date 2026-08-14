import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { RequestService } from './request.service'
import { CreateLeaveRequestDto } from './dto/create-leave-request.dto'
import { CreateCorrectionRequestDto } from './dto/create-correction-request.dto'

@Controller()
@UseGuards(JwtAuthGuard)
export class RequestController {
  constructor(private readonly requestService: RequestService) {}

  @Post('leave-requests')
  createLeave(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateLeaveRequestDto) {
    return this.requestService.createLeave(user.sub, dto)
  }

  @Post('correction-requests')
  createCorrection(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateCorrectionRequestDto) {
    return this.requestService.createCorrection(user.sub, dto)
  }

  @Get('my-requests')
  listMine(@CurrentUser() user: AuthenticatedUser) {
    return this.requestService.listMine(user.sub)
  }

  @Post('leave-requests/:id/withdraw')
  withdrawLeave(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.requestService.withdraw(user.sub, 'LEAVE', id)
  }

  @Post('correction-requests/:id/withdraw')
  withdrawCorrection(@CurrentUser() user: AuthenticatedUser, @Param('id') id: string) {
    return this.requestService.withdraw(user.sub, 'CORRECTION', id)
  }
}
