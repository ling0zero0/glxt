import { IsBoolean, IsInt, IsNumber, IsOptional, IsString, Max, Min } from 'class-validator'

export class CreateLocationDto {
  @IsString()
  name!: string

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number

  @IsInt()
  @Min(10)
  @Max(5000)
  radiusMeters = 100
}

export class UpdateLocationDto {
  @IsOptional()
  @IsString()
  name?: string

  @IsOptional()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number

  @IsOptional()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number

  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(5000)
  radiusMeters?: number

  @IsOptional()
  @IsBoolean()
  isActive?: boolean
}
