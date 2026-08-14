import { IsBoolean, IsOptional, IsString, Matches } from 'class-validator'

export class CreateHolidayDto {
  @IsString()
  name!: string

  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'holidayDate 必须使用 YYYY-MM-DD 格式' })
  holidayDate!: string

  @IsBoolean()
  isWorkingDay = false

  @IsOptional()
  @IsString()
  note?: string
}
