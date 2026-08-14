import { IsOptional, IsString, Matches } from 'class-validator'

export class MonthlyReportQueryDto {
  @IsString()
  @Matches(/^\d{4}-\d{2}$/)
  month!: string

  @IsOptional()
  @IsString()
  departmentId?: string

  @IsOptional()
  @IsString()
  userId?: string
}
