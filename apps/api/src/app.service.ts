import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaService } from './database/prisma.service'

@Injectable()
export class AppService {
  constructor(
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  getHealth() {
    return {
      status: 'ok',
      service: 'teacher-attendance-api',
      environment: this.configService.get<string>('NODE_ENV', 'development'),
      timestamp: new Date().toISOString(),
      database: this.configService.get<string>('DATABASE_URL') ? 'configured' : 'not_configured',
    } as const
  }

  async getReadiness() {
    if (!this.configService.get<string>('DATABASE_URL')) {
      return { status: 'not_ready', database: 'not_configured' } as const
    }

    try {
      await this.prisma.$queryRaw`SELECT 1`
      return { status: 'ready', database: 'ok' } as const
    } catch {
      return { status: 'not_ready', database: 'unavailable' } as const
    }
  }
}
