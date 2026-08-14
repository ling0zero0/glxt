import { IsDateString, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator'

export class CreateCorrectionRequestDto {
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'attendanceDate 必须使用 YYYY-MM-DD 格式' })
  attendanceDate!: string

  @IsOptional()
  @IsDateString()
  requestedInAt?: string

  @IsOptional()
  @IsDateString()
  requestedOutAt?: string

  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason!: string
}
