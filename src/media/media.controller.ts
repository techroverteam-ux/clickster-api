import {
  Controller, Post, Param, UseGuards, UseInterceptors, UploadedFiles,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiConsumes } from '@nestjs/swagger';
import { FilesInterceptor } from '@nestjs/platform-express';
import { MediaService } from './media.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@ApiTags('Media')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('media')
export class MediaController {
  constructor(private mediaService: MediaService) {}

  @Post('upload/:issueId')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('files', 5, { limits: { fileSize: 50 * 1024 * 1024 } }))
  async upload(
    @Param('issueId') issueId: string,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return Promise.all(files.map((f) => this.mediaService.upload(f, issueId)));
  }
}
