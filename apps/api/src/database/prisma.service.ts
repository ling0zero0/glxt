import { Injectable, OnModuleDestroy } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PrismaClient } from '@prisma/client'

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(configService: ConfigService) {
    super({
      datasources: {
        db: {
          url:
            configService.get<string>('DATABASE_URL') ??
            'mysql://attendance:attendance@localhost:3306/teacher_attendance',
        },
      },
    })
  }

  async onModuleDestroy() {
    await this.$disconnect()
  }
}
