import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator'

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/

export class CreateAttendanceRuleDto {
  @IsString()
  name!: string

  @Matches(timePattern, { message: 'workStartTime 必须使用 HH:mm 格式' })
  workStartTime!: string

  @Matches(timePattern, { message: 'workEndTime 必须使用 HH:mm 格式' })
  workEndTime!: string

  @IsInt()
  @Min(0)
  @Max(120)
  graceMinutes = 0

  @IsOptional()
  @Matches(timePattern, { message: 'earliestInTime 必须使用 HH:mm 格式' })
  earliestInTime?: string

  @IsOptional()
  @Matches(timePattern, { message: 'latestOutTime 必须使用 HH:mm 格式' })
  latestOutTime?: string

  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  workDays!: number[]

  @IsDateString()
  effectiveFrom!: string

  @IsOptional()
  @IsDateString()
  effectiveTo?: string

  @IsOptional()
  @IsString()
  locationId?: string
}
