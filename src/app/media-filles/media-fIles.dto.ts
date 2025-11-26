import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { IsPrismaModel } from '@/services/validators/isPrisma-model-string.validator';
import { IsRef } from '@/services/validators/isRef.validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { MediaFileModelType } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Validate,
  ValidateNested,
} from 'class-validator';

export class MediaFileDto {
  path: string;
  fileType: string;
  fileName: string;
  originalFileName: string;
  type: MediaFileModelType;
}

export class CreateMediaFileDto {
  @IsString()
  @ApiProperty()
  modelId: string;

  // @IsString()
  // @IsNotEmpty()
  // @Validate(IsPrismaModel, ['mediaFile'] as PrismaModels[])
  // @ApiProperty()
  // model: string;

  // @IsEnum(MediaFileModelType)
  // @IsString()
  // @ApiProperty()
  // mediaFileType: MediaFileModelType;

  @IsString()
  @Validate(IsRef, ['user'] as PrismaModels[])
  @ApiProperty()
  userId: string;
}

export class CreateMediaFilesDto {
  @IsString()
  @ApiProperty()
  modelId: string;

  @IsString()
  @Validate(IsRef, ['user'] as PrismaModels[])
  @ApiProperty()
  userId: string;

  // @IsString()
  // @IsNotEmpty()
  // @Validate(IsPrismaModel, ['mediaFile'] as PrismaModels[])
  // @ApiProperty()
  // model: string;

  // @IsEnum(MediaFileModelType)
  // @ApiProperty()
  // mediaFileType: MediaFileModelType;
}
export class MediaFileInfo {
  @IsNumber()
  @ApiProperty()
  mediaFileId: number;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  @ApiPropertyOptional()
  width?: number;

  @IsNumber()
  @IsPositive()
  @IsOptional()
  @ApiPropertyOptional()
  height?: number;
}

export class AssignMediaFilesToModel {
  @IsNumber()
  @ApiProperty()
  modelId: number;

  @IsString()
  @IsNotEmpty()
  @Validate(IsPrismaModel, ['mediaFile'] as PrismaModels[])
  @ApiProperty()
  model: string;

  // @IsArray()
  // @ArrayNotEmpty()
  // @Type(() => MediaFileInfo)
  // @ValidateNested({ each: true })
  // @ApiProperty()
  // mediaFilesInfo: MediaFileInfo[];

  @IsArray()
  @IsNumber({}, { each: true })
  @Validate(IsRef, ['mediaFile'] as PrismaModels[])
  @ApiProperty({ isArray: true, type: Number })
  mediaFilesIds: number[];

  @IsEnum(MediaFileModelType)
  @ApiProperty()
  mediaFileType: MediaFileModelType;
}

export class AssignMediaFileToModel {
  @IsNumber()
  @ApiProperty()
  modelId: number;

  @IsString()
  @IsNotEmpty()
  @Validate(IsPrismaModel, ['mediaFile'] as PrismaModels[])
  @ApiProperty()
  model: string;

  @IsNumber()
  @Validate(IsRef, ['mediaFile'] as PrismaModels[])
  @ApiProperty()
  mediaFileId: number;

  @IsEnum(MediaFileModelType)
  @ApiProperty()
  mediaFileType: MediaFileModelType;

  // @IsNumber()
  // @IsPositive()
  // @IsOptional()
  // @ApiPropertyOptional()
  // width?: number;

  // @IsNumber()
  // @IsPositive()
  // @IsOptional()
  // @ApiPropertyOptional()
  // height?: number;
}
