import { Injectable, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SupportsService {
  constructor(private prisma: PrismaService) {}

  async toggle(issueId: string, userId: string) {
    const existing = await this.prisma.support.findUnique({
      where: { userId_issueId: { userId, issueId } },
    });

    if (existing) {
      await this.prisma.$transaction([
        this.prisma.support.delete({ where: { id: existing.id } }),
        this.prisma.issue.update({ where: { id: issueId }, data: { supportCount: { decrement: 1 } } }),
      ]);
      return { supported: false };
    }

    await this.prisma.$transaction([
      this.prisma.support.create({ data: { userId, issueId } }),
      this.prisma.issue.update({ where: { id: issueId }, data: { supportCount: { increment: 1 } } }),
    ]);
    return { supported: true };
  }

  async hasSupported(issueId: string, userId: string) {
    const s = await this.prisma.support.findUnique({
      where: { userId_issueId: { userId, issueId } },
    });
    return { supported: !!s };
  }
}
