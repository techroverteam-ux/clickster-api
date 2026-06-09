import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateIssueDto, UpdateIssueDto, AssignIssueDto, UpdateStatusDto } from './dto/issues.dto';
import { IssueStatus } from '@prisma/client';

@Injectable()
export class IssuesService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateIssueDto) {
    return this.prisma.issue.create({
      data: { ...dto, creatorId: userId },
      include: { creator: { select: { id: true, name: true } }, media: true },
    });
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      this.prisma.issue.findMany({
        where: { deletedAt: null },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          creator: { select: { id: true, name: true } },
          media: true,
          _count: { select: { comments: true, supports: true } },
        },
      }),
      this.prisma.issue.count({ where: { deletedAt: null } }),
    ]);
    return { items, total, page, limit };
  }

  async findNearby(lat: number, lng: number, radiusKm = 5, page = 1, limit = 20) {
    // Haversine approximation using bounding box + Prisma raw for distance
    const kmPerDegLat = 111.32;
    const kmPerDegLng = 111.32 * Math.cos((lat * Math.PI) / 180);
    const latDelta = radiusKm / kmPerDegLat;
    const lngDelta = radiusKm / kmPerDegLng;

    const skip = (page - 1) * limit;
    const items = await this.prisma.issue.findMany({
      where: {
        deletedAt: null,
        latitude: { gte: lat - latDelta, lte: lat + latDelta },
        longitude: { gte: lng - lngDelta, lte: lng + lngDelta },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        creator: { select: { id: true, name: true } },
        media: true,
        _count: { select: { comments: true, supports: true } },
      },
    });
    return { items, page, limit };
  }

  async findOne(id: string) {
    const issue = await this.prisma.issue.findUnique({
      where: { id },
      include: {
        creator: { select: { id: true, name: true, avatar: true } },
        assignee: { select: { id: true, name: true } },
        media: true,
        comments: {
          where: { deletedAt: null },
          include: { user: { select: { id: true, name: true, avatar: true } } },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { supports: true } },
      },
    });
    if (!issue || issue.deletedAt) throw new NotFoundException('Issue not found');
    return issue;
  }

  async update(id: string, userId: string, dto: UpdateIssueDto) {
    const issue = await this.prisma.issue.findUnique({ where: { id } });
    if (!issue || issue.deletedAt) throw new NotFoundException();
    if (issue.creatorId !== userId) throw new ForbiddenException('Can only edit own issues');
    return this.prisma.issue.update({ where: { id }, data: dto });
  }

  async remove(id: string, userId: string, userRole: string) {
    const issue = await this.prisma.issue.findUnique({ where: { id } });
    if (!issue || issue.deletedAt) throw new NotFoundException();
    if (issue.creatorId !== userId && !['ADMIN', 'MODERATOR'].includes(userRole)) {
      throw new ForbiddenException();
    }
    return this.prisma.issue.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async assign(id: string, dto: AssignIssueDto) {
    return this.prisma.issue.update({
      where: { id },
      data: { assigneeId: dto.assigneeId, status: IssueStatus.ASSIGNED },
    });
  }

  async updateStatus(id: string, dto: UpdateStatusDto) {
    const data: any = { status: dto.status };
    if (dto.status === IssueStatus.REJECTED && dto.rejectReason) {
      data.rejectReason = dto.rejectReason;
    }
    return this.prisma.issue.update({ where: { id }, data });
  }
}
