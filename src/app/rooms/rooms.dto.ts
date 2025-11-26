import { ReadDto } from '@/helpers/generic/generic.dto';
import {
  ArrayType,
  ValidateArray,
  ValidateEnum,
  ValidateNumber,
  ValidateString,
} from '@/helpers/validation/input.validation';
import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { IsRef } from '@/services/validators/isRef.validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { RoomType } from '@prisma/client';
import {
  ArrayNotEmpty,
  arrayNotEmpty,
  IsArray,
  IsNumber,
  IsOptional,
  Validate,
} from 'class-validator';

export class RoomCreateDto {
  @ValidateString({ min: 5, max: 40 })
  @IsOptional()
  groupName?: string;

  @ValidateEnum({ enumName: 'Room Type', enumType: RoomType })
  type: RoomType;

  //   @ValidateArray({ arrayType: ArrayType.Number })
  //   users: number[];
}

export class RoomUpdateDto {
  @ValidateString({ min: 5, max: 40 })
  @IsOptional()
  groupName: string;

  @IsArray()
  // @ArrayNotEmpty()
  @IsNumber({}, { each: true })
  @Validate(IsRef, ['user'] as PrismaModels[])
  @IsOptional()
  @ApiPropertyOptional()
  userIds: number[];
}

export class RoomReadDto extends ReadDto {
  @ValidateEnum({ enumName: 'Room Type', enumType: RoomType })
  @IsOptional()
  type?: RoomType;
}

export class RoomAddAdmins {
  @ValidateArray({ arrayType: ArrayType.Number })
  groupAdminsIds: number[];
}
