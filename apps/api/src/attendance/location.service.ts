import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from '../database/prisma.service'
import { CreateLocationDto, UpdateLocationDto } from './dto/create-location.dto'

@Injectable()
export class LocationService {
  constructor(private readonly prisma: PrismaService) {}

  list() {
    return this.prisma.attendanceLocation.findMany({ orderBy: { name: 'asc' } })
  }

  async create(dto: CreateLocationDto) {
    try {
      return await this.prisma.attendanceLocation.create({ data: dto })
    } catch (error) {
      if (isUniqueError(error)) throw new ConflictException('打卡地点已存在')
      throw error
    }
  }

  async update(id: string, dto: UpdateLocationDto) {
    const location = await this.prisma.attendanceLocation.findUnique({ where: { id } })
    if (!location) throw new NotFoundException('打卡地点不存在')
    return this.prisma.attendanceLocation.update({ where: { id }, data: dto })
  }
}

function isUniqueError(error: unknown): error is { code: string } {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002'
}
