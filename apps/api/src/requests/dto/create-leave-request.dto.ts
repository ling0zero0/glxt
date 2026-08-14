import { IsDateString, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

export class CreateLeaveRequestDto {
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  leaveType!: string

  @IsDateString()
  startAt!: string

  @IsDateString()
  endAt!: string

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason!: string

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string
}
