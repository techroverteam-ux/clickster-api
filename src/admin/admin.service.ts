import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IssueStatus } from '@prisma/client';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  async getAnalytics() {
    const [totalIssues, totalUsers, byStatus] = await Promise.all([
      this.prisma.issue.count({ where: { deletedAt: null } }),
      this.prisma.user.count({ where: { deletedAt: null } }),
      this.prisma.issue.groupBy({ by: ['status'], _count: true, where: { deletedAt: null } }),
    ]);
    return { totalIssues, totalUsers, byStatus };
  }

  async searchIssues(query?: string, status?: IssueStatus, page = 1, limit = 20) {
    const where: any = { deletedAt: null };
    if (status) where.status = status;
    if (query) {
      where.OR = [
        { title: { contains: query, mode: 'insensitive' } },
        { description: { contains: query, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.issue.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          creator: { select: { id: true, name: true } },
          assignee: { select: { id: true, name: true } },
        },
      }),
      this.prisma.issue.count({ where }),
    ]);
    return { items, total, page, limit };
  }
}
