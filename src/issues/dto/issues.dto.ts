import { IsString, IsNumber, IsOptional, IsEnum, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IssuePriority, IssueStatus } from '@prisma/client';

export class CreateIssueDto {
  @ApiProperty() @IsString() @MinLength(5) title: string;
  @ApiProperty() @IsString() @MinLength(10) description: string;
  @ApiProperty() @IsNumber() latitude: number;
  @ApiProperty() @IsNumber() longitude: number;
  @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
  @ApiProperty({ enum: IssuePriority, required: false }) @IsOptional() @IsEnum(IssuePriority) priority?: IssuePriority;
}

export class UpdateIssueDto {
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MinLength(5) title?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() @MinLength(10) description?: string;
  @ApiProperty({ required: false }) @IsOptional() @IsString() address?: string;
}

export class AssignIssueDto {
  @ApiProperty() @IsString() assigneeId: string;
}

export class UpdateStatusDto {
  @ApiProperty({ enum: IssueStatus }) @IsEnum(IssueStatus) status: IssueStatus;
  @ApiProperty({ required: false }) @IsOptional() @IsString() rejectReason?: string;
}

export class NearbyQueryDto {
  @ApiProperty() @IsNumber() latitude: number;
  @ApiProperty() @IsNumber() longitude: number;
  @ApiProperty({ required: false, default: 5 }) @IsOptional() @IsNumber() radiusKm?: number;
}
