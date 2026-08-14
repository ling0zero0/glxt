import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { AppController } from './app.controller'
import { AppService } from './app.service'
import { AuthModule } from './auth/auth.module'
import { DatabaseModule } from './database/database.module'
import { OrganizationModule } from './organization/organization.module'
import { AttendanceConfigModule } from './attendance/attendance-config.module'
import { RequestModule } from './requests/request.module'
import { AuditModule } from './audit/audit.module'
import { PeriodLockModule } from './period-lock/period-lock.module'
import { ReportModule } from './reports/report.module'

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule,
    OrganizationModule,
    AttendanceConfigModule,
    RequestModule,
    AuditModule,
    PeriodLockModule,
    ReportModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
