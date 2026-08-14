import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module'
import { AuditModule } from '../audit/audit.module'
import { PeriodLockModule } from '../period-lock/period-lock.module'
import { AttendanceConfigController } from './attendance-config.controller'
import { AttendanceRuleService } from './attendance-rule.service'
import { HolidayService } from './holiday.service'
import { LocationService } from './location.service'
import { AttendanceService } from './attendance.service'
import { AttendanceController } from './attendance.controller'

@Module({
  imports: [AuthModule, AuditModule, PeriodLockModule],
  controllers: [AttendanceConfigController, AttendanceController],
  providers: [AttendanceRuleService, HolidayService, LocationService, AttendanceService],
  exports: [AttendanceRuleService, HolidayService, LocationService, AttendanceService],
})
export class AttendanceConfigModule {}
