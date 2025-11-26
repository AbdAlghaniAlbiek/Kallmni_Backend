import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { IsRef } from '@/services/validators/isRef.validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, Validate } from 'class-validator';

export class UserRoomCreateDto {
  @Validate(IsRef, ['room'] as PrismaModels[])
  @IsNumber()
  @ApiProperty({ type: Number })
  roomId: number;

  @Validate(IsRef, ['user'] as PrismaModels[])
  @IsNumber()
  @ApiProperty({ type: Number })
  userId: number;
}
