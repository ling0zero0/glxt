import { Module } from '@nestjs/common'
import { AttendanceConfigModule } from '../attendance/attendance-config.module'
import { AuthModule } from '../auth/auth.module'
import { AuditModule } from '../audit/audit.module'
import { ReportController } from './report.controller'
import { ReportService } from './report.service'

@Module({
  imports: [AuthModule, AuditModule, AttendanceConfigModule],
  controllers: [ReportController],
  providers: [ReportService],
})
export class ReportModule {}
