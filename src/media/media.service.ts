import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service';
import { MediaType } from '@prisma/client';
import { put, del } from '@vercel/blob';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_VIDEO_TYPES = ['video/mp4', 'video/webm'];
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const MAX_VIDEO_SIZE = 50 * 1024 * 1024;

@Injectable()
export class MediaService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  async upload(file: Express.Multer.File, issueId: string) {
    const isImage = ALLOWED_IMAGE_TYPES.includes(file.mimetype);
    const isVideo = ALLOWED_VIDEO_TYPES.includes(file.mimetype);

    if (!isImage && !isVideo) throw new BadRequestException('Unsupported file type');
    if (isImage && file.size > MAX_IMAGE_SIZE) throw new BadRequestException('Image too large (max 5MB)');
    if (isVideo && file.size > MAX_VIDEO_SIZE) throw new BadRequestException('Video too large (max 50MB)');

    const blob = await put(`clickster/${issueId}/${file.originalname}`, file.buffer, {
      access: 'public',
      token: this.config.get('BLOB_READ_WRITE_TOKEN'),
    });

    return this.prisma.media.create({
      data: {
        url: blob.url,
        type: isImage ? MediaType.IMAGE : MediaType.VIDEO,
        filename: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
        issueId,
      },
    });
  }

  async remove(id: string) {
    const media = await this.prisma.media.findUnique({ where: { id } });
    if (media) {
      await del(media.url, { token: this.config.get('BLOB_READ_WRITE_TOKEN') });
      await this.prisma.media.delete({ where: { id } });
    }
  }
}
