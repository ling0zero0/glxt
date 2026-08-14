import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator'

export class UpdateHolidayDto {
  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  holidayDate?: string

  @IsOptional()
  @IsBoolean()
  isWorkingDay?: boolean

  @IsOptional()
  @IsString()
  note?: string | null
}
