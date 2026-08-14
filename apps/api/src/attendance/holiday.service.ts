import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../database/prisma.service'
import { CreateHolidayDto } from './dto/create-holiday.dto'
import { UpdateHolidayDto } from './dto/update-holiday.dto'
import { dateKeyToDbDate } from './time-utils'

@Injectable()
export class HolidayService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.holiday.findMany({ orderBy: { holidayDate: 'asc' } })
  }

  async create(dto: CreateHolidayDto) {
    try {
      return await this.prisma.holiday.create({
        data: {
          name: dto.name,
          holidayDate: dateKeyToDbDate(dto.holidayDate),
          isWorkingDay: dto.isWorkingDay,
          note: dto.note,
        },
      })
    } catch (error) {
      if (isUniqueError(error)) throw new ConflictException('该日期已经配置过节假日')
      throw error
    }
  }

  async update(id: string, dto: UpdateHolidayDto) {
    const existing = await this.prisma.holiday.findUnique({ where: { id } })
    if (!existing) throw new NotFoundException('节假日配置不存在')
    try {
      return await this.prisma.holiday.update({
        where: { id },
        data: {
          name: dto.name,
          holidayDate: dto.holidayDate ? dateKeyToDbDate(dto.holidayDate) : undefined,
          isWorkingDay: dto.isWorkingDay,
          note: dto.note,
        },
      })
    } catch (error) {
      if (isUniqueError(error)) throw new ConflictException('该日期已经配置过节假日')
      throw error
    }
  }

  findByDateKey(dateKey: string) {
    return this.prisma.holiday.findUnique({ where: { holidayDate: dateKeyToDbDate(dateKey) } })
  }
}

function isUniqueError(error: unknown): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}
