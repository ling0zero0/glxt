import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common'
import { PunchType } from '@prisma/client'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { AttendanceService } from './attendance.service'
import { PunchDto } from './dto/punch.dto'

@Controller('attendance')
@UseGuards(JwtAuthGuard)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  @Get('today')
  getToday(@CurrentUser() user: AuthenticatedUser) {
    return this.attendanceService.getToday(user.sub)
  }

  @Post('punch-in')
  punchIn(@CurrentUser() user: AuthenticatedUser, @Body() dto: PunchDto) {
    return this.attendanceService.punch(user.sub, PunchType.CHECK_IN, dto)
  }

  @Post('punch-out')
  punchOut(@CurrentUser() user: AuthenticatedUser, @Body() dto: PunchDto) {
    return this.attendanceService.punch(user.sub, PunchType.CHECK_OUT, dto)
  }
}
