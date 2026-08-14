import { Module } from '@nestjs/common'
import { AuthModule } from '../auth/auth.module'
import { AuditModule } from '../audit/audit.module'
import { PeriodLockController } from './period-lock.controller'
import { PeriodLockService } from './period-lock.service'

@Module({
  imports: [AuthModule, AuditModule],
  controllers: [PeriodLockController],
  providers: [PeriodLockService],
  exports: [PeriodLockService],
})
export class PeriodLockModule {}
