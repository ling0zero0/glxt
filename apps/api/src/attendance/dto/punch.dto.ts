import { IsNumber, IsOptional, IsString, MaxLength, MinLength } from 'class-validator'

export class PunchDto {
  @IsString()
  @MinLength(8)
  @MaxLength(100)
  requestId!: string

  @IsString()
  @MinLength(1)
  @MaxLength(30)
  source!: string

  @IsOptional()
  @IsNumber()
  latitude?: number

  @IsOptional()
  @IsNumber()
  longitude?: number
}
