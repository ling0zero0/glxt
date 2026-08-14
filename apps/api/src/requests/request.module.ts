import { Module } from '@nestjs/common'
import { AttendanceConfigModule } from '../attendance/attendance-config.module'
import { AuthModule } from '../auth/auth.module'
import { AuditModule } from '../audit/audit.module'
import { PeriodLockModule } from '../period-lock/period-lock.module'
import { ApprovalController } from './approval.controller'
import { ApprovalService } from './approval.service'
import { RequestController } from './request.controller'
import { RequestService } from './request.service'

@Module({
  imports: [AuthModule, AttendanceConfigModule, AuditModule, PeriodLockModule],
  controllers: [RequestController, ApprovalController],
  providers: [RequestService, ApprovalService],
})
export class RequestModule {}
