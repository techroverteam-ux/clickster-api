import { Controller, Post, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SupportsService } from './supports.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Supports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('issues/:issueId/support')
export class SupportsController {
  constructor(private supportsService: SupportsService) {}

  @Post()
  toggle(@Param('issueId') issueId: string, @CurrentUser('id') userId: string) {
    return this.supportsService.toggle(issueId, userId);
  }

  @Get()
  check(@Param('issueId') issueId: string, @CurrentUser('id') userId: string) {
    return this.supportsService.hasSupported(issueId, userId);
  }
}
