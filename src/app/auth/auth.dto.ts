import {
  ValidateBoolean,
  ValidateNumber,
  ValidateString,
} from '@/helpers/validation/input.validation';
import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { IsRef } from '@/services/validators/isRef.validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Validate,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class RegisterAuthDto {
  @IsEmail()
  @IsNotEmpty()
  // @IsString({ message: i18nValidationMessage('validation.isString') })
  @ApiProperty({ type: String })
  email: string;

  @ValidateString({ min: 6, max: 25 })
  password: string;

  @ValidateString({ min: 3, max: 30 })
  name: string;

  @ValidateString({})
  phoneNumber: string;

  @IsNumber()
  @Validate(IsRef, ['mediaFile'] as PrismaModels[])
  @IsOptional()
  @ApiPropertyOptional({ type: Number })
  profileImageId?: number;

  @ValidateBoolean({ defaultValue: false, required: false })
  @IsOptional()
  keepMeSignedIn?: boolean;
}

export class SignInAuthDto {
  @ValidateString({})
  phoneNumber: string;

  @ValidateString({ min: 6, max: 25 })
  password: string;

  @ValidateBoolean({ defaultValue: false, required: false })
  @IsOptional()
  keepMeSignedIn?: boolean;
}
