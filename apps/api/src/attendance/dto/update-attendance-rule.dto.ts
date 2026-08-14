import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  Min,
} from 'class-validator'

const timePattern = /^(?:[01]\d|2[0-3]):[0-5]\d$/

export class UpdateAttendanceRuleDto {
  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @Matches(timePattern)
  workStartTime?: string

  @IsOptional()
  @Matches(timePattern)
  workEndTime?: string

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(120)
  graceMinutes?: number

  @IsOptional()
  @Matches(timePattern)
  earliestInTime?: string | null

  @IsOptional()
  @Matches(timePattern)
  latestOutTime?: string | null

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Max(7, { each: true })
  workDays?: number[]

  @IsOptional()
  @IsDateString()
  effectiveFrom?: string

  @IsOptional()
  @IsDateString()
  effectiveTo?: string | null

  @IsOptional()
  @IsString()
  locationId?: string | null

  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
