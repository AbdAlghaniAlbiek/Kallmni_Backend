import { ReadDto } from '@/helpers/generic/generic.dto';
import { ValidateString } from '@/helpers/validation/input.validation';
import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { IsRef } from '@/services/validators/isRef.validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsNumber,
  IsOptional,
  IsString,
  Validate,
} from 'class-validator';

export class CreateMessageWithMediaFileDto {
  // @IsString()
  // @ApiProperty()
  // modelId: string;

  // @IsString()
  // @IsNotEmpty()
  // @Validate(IsPrismaModel, ['mediaFile'] as PrismaModels[])
  // @ApiProperty()
  // model: string;

  // @IsEnum(MediaFileModelType)
  // @IsString()
  // @ApiProperty()
  // mediaFileType: MediaFileModelType;

  // @IsString()
  // @Validate(IsRef, ['user'] as PrismaModels[])
  // @ApiProperty()
  // userId: string;

  @IsString()
  @ApiProperty()
  mediaFileType: string;

  @IsString()
  @ApiProperty({ type: String })
  userRoomId: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ type: String })
  message?: string;

  @IsString()
  @ApiProperty({ type: Number })
  senderId: string;

  @IsString()
  @ApiProperty({ type: Number })
  receiverId: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ type: Boolean })
  isVoiceMessage: string;
}

export class ChatMessageCreateDto {
  @IsString()
  @ApiProperty({ type: String })
  userRoomId: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ type: String })
  message?: string;

  @IsNumber({}, { each: true })
  @IsArray()
  @ArrayNotEmpty()
  @IsOptional()
  @ApiPropertyOptional({ type: [Number], isArray: true })
  mediaFiles: number[];

  @IsNumber()
  @ApiProperty({ type: Number })
  senderId: number;

  @IsNumber()
  @ApiProperty({ type: Number })
  receiverId: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ type: Boolean })
  isVoiceMessage: string;
}

export class ChatMessageUpdateDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ type: String })
  message?: string;

  @IsNumber({}, { each: true })
  @Validate(IsRef, ['mediaFile'] as PrismaModels[])
  @IsOptional()
  @ApiPropertyOptional({ isArray: true, type: Number })
  mediaFiles?: number[];
}

export class ChatMessageReadDto extends ReadDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({ type: String })
  userRoomId: string;
}
