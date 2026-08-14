import { Body, Controller, Get, Param, Patch, Post, UseGuards } from '@nestjs/common'
import { Roles } from '../auth/decorators/roles.decorator'
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard'
import { RolesGuard } from '../auth/guards/roles.guard'
import { AttendanceRuleService } from './attendance-rule.service'
import { CreateAttendanceRuleDto } from './dto/create-attendance-rule.dto'
import { UpdateAttendanceRuleDto } from './dto/update-attendance-rule.dto'
import { CreateHolidayDto } from './dto/create-holiday.dto'
import { UpdateHolidayDto } from './dto/update-holiday.dto'
import { CreateLocationDto, UpdateLocationDto } from './dto/create-location.dto'
import { HolidayService } from './holiday.service'
import { LocationService } from './location.service'

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('system_admin', 'attendance_admin')
export class AttendanceConfigController {
  constructor(
    private readonly ruleService: AttendanceRuleService,
    private readonly holidayService: HolidayService,
    private readonly locationService: LocationService,
  ) {}

  @Get('attendance-rules')
  listRules() {
    return this.ruleService.list()
  }

  @Post('attendance-rules')
  createRule(@Body() dto: CreateAttendanceRuleDto) {
    return this.ruleService.create(dto)
  }

  @Patch('attendance-rules/:id')
  updateRule(@Param('id') id: string, @Body() dto: UpdateAttendanceRuleDto) {
    return this.ruleService.update(id, dto)
  }

  @Get('holidays')
  listHolidays() {
    return this.holidayService.list()
  }

  @Post('holidays')
  createHoliday(@Body() dto: CreateHolidayDto) {
    return this.holidayService.create(dto)
  }

  @Patch('holidays/:id')
  updateHoliday(@Param('id') id: string, @Body() dto: UpdateHolidayDto) {
    return this.holidayService.update(id, dto)
  }

  @Get('attendance-locations')
  listLocations() {
    return this.locationService.list()
  }

  @Post('attendance-locations')
  createLocation(@Body() dto: CreateLocationDto) {
    return this.locationService.create(dto)
  }

  @Patch('attendance-locations/:id')
  updateLocation(@Param('id') id: string, @Body() dto: UpdateLocationDto) {
    return this.locationService.update(id, dto)
  }
}
