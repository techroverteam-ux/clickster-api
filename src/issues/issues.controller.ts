import {
  Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IssuesService } from './issues.service';
import { CreateIssueDto, UpdateIssueDto, AssignIssueDto, UpdateStatusDto } from './dto/issues.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@ApiTags('Issues')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('issues')
export class IssuesController {
  constructor(private issuesService: IssuesService) {}

  @Post()
  create(@CurrentUser('id') userId: string, @Body() dto: CreateIssueDto) {
    return this.issuesService.create(userId, dto);
  }

  @Get()
  findAll(@Query('page') page?: string, @Query('limit') limit?: string) {
    return this.issuesService.findAll(+(page || 1), +(limit || 20));
  }

  @Get('nearby')
  findNearby(
    @Query('lat') lat: string,
    @Query('lng') lng: string,
    @Query('radius') radius?: string,
    @Query('page') page?: string,
  ) {
    return this.issuesService.findNearby(+lat, +lng, +(radius || 5), +(page || 1));
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.issuesService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @CurrentUser('id') userId: string, @Body() dto: UpdateIssueDto) {
    return this.issuesService.update(id, userId, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser() user: any) {
    return this.issuesService.remove(id, user.id, user.role);
  }

  @Roles(Role.OFFICER, Role.ADMIN)
  @Patch(':id/assign')
  assign(@Param('id') id: string, @Body() dto: AssignIssueDto) {
    return this.issuesService.assign(id, dto);
  }

  @Roles(Role.OFFICER, Role.ADMIN)
  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.issuesService.updateStatus(id, dto);
  }
}
