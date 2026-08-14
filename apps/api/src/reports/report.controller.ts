import { Controller, Get, Query, Res, UseGuards } from '@nestjs/common'
import type { Response } from 'express'
import { CurrentUser } from '../auth/decorators/current-user.decorator'
import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { AttendanceRecordQueryDto } from './dto/attendance-record-query.dto'
import { MonthlyReportQueryDto } from './dto/monthly-report-query.dto'
import { ReportService } from './report.service'

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('system_admin', 'attendance_admin', 'department_leader')
export class ReportController {
  constructor(private readonly reportService: ReportService) {}

  @Get('attendance-records')
  listAttendanceRecords(@CurrentUser() user: AuthenticatedUser, @Query() query: AttendanceRecordQueryDto) {
    return this.reportService.listAttendanceRecords(user, query)
  }

  @Get('attendance-records/export')
  async exportAttendanceRecords(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: AttendanceRecordQueryDto,
    @Res() response: Response,
  ) {
    return this.sendCsv(response, await this.reportService.exportAttendanceRecords(user, query))
  }

  @Get('reports/monthly')
  monthly(@CurrentUser() user: AuthenticatedUser, @Query() query: MonthlyReportQueryDto) {
    return this.reportService.getMonthlyReport(user, query)
  }

  @Get('reports/monthly/export')
  async exportMonthly(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: MonthlyReportQueryDto,
    @Res() response: Response,
  ) {
    return this.sendCsv(response, await this.reportService.exportMonthly(user, query))
  }

  private sendCsv(response: Response, file: { filename: string; content: string }) {
    response.setHeader('Content-Type', 'text/csv; charset=utf-8')
    response.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(file.filename)}`)
    response.send(file.content)
  }
}
