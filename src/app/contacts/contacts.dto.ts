import { ReadDto } from '@/helpers/generic/generic.dto';
import { ValidateString } from '@/helpers/validation/input.validation';
import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { IsRef } from '@/services/validators/isRef.validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsOptional, Validate } from 'class-validator';

export class ContactCreateDto {
  @ValidateString({})
  phoneNumber: string;

  @ValidateString({ min: 2, max: 30 })
  name: string;
}

export class ContactUpdateDto {
  @ValidateString({ min: 6, max: 30 })
  @IsOptional()
  name: string;
}

export class ContactReadDto extends ReadDto {
  @ValidateString({ min: 6, max: 30 })
  @IsOptional()
  name: string;
}
