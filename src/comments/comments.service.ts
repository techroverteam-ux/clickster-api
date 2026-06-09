import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCommentDto } from './dto/comments.dto';

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async create(issueId: string, userId: string, dto: CreateCommentDto) {
    return this.prisma.comment.create({
      data: { content: dto.content, userId, issueId },
      include: { user: { select: { id: true, name: true, avatar: true } } },
    });
  }

  async update(id: string, userId: string, dto: CreateCommentDto) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment || comment.deletedAt) throw new NotFoundException();
    if (comment.userId !== userId) throw new ForbiddenException('Can only edit own comments');
    return this.prisma.comment.update({ where: { id }, data: { content: dto.content } });
  }

  async remove(id: string, userId: string, userRole: string) {
    const comment = await this.prisma.comment.findUnique({ where: { id } });
    if (!comment || comment.deletedAt) throw new NotFoundException();
    if (comment.userId !== userId && !['ADMIN', 'MODERATOR'].includes(userRole)) {
      throw new ForbiddenException();
    }
    return this.prisma.comment.update({ where: { id }, data: { deletedAt: new Date() } });
  }
}
