import { Injectable } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { AuthenticatedUser } from '../auth/types/authenticated-user'
import { PrismaService } from '../database/prisma.service'
import { AuditLogQueryDto } from './dto/audit-log-query.dto'

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  record(
    actorId: string | null,
    action: string,
    resource: string,
    resourceId?: string | null,
    detail?: Record<string, unknown>,
  ) {
    return this.prisma.auditLog.create({
      data: {
        actorId,
        action,
        resource,
        resourceId,
        detail: detail as Prisma.InputJsonValue | undefined,
      },
    })
  }

  async list(actor: AuthenticatedUser, query: AuditLogQueryDto) {
    const page = query.page ?? 1
    const pageSize = query.pageSize ?? 50
    const where: Prisma.AuditLogWhereInput = {
      action: query.action,
      resource: query.resource,
      actorId: query.actorId,
    }
    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.auditLog.count({ where }),
    ])

    return {
      items,
      pagination: { page, pageSize, total, pageCount: Math.ceil(total / pageSize) },
      viewer: { id: actor.sub, roles: actor.roles },
    }
  }
}
