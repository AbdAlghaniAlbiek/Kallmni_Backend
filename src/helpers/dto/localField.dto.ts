import {
  ArrayNotEmpty,
  IsArray,
  IsDefined,
  IsNotEmpty,
  IsNotEmptyObject,
  IsObject,
  IsOptional,
  IsString,
  isString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export type Locale = 'en' | 'ar';
export type LocaleCap = 'En' | 'Ar';

export type Direction = 'ltr' | 'rtl';

export enum DirectionType {
  LTR = 'ltr',
  RTL = 'rtl',
}

export enum LocaleType {
  En = 'en',
  Ar = 'ar',
}

export enum LocaleCapitalizeType {
  En = 'En',
  Ar = 'Ar',
}

interface IBaseLocalField {
  en: string;
  ar?: string;
}

export class LocaleField implements IBaseLocalField {
  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @ApiProperty()
  en: string;

  @IsNotEmpty()
  @IsString()
  @MinLength(2)
  @IsOptional()
  @ApiPropertyOptional()
  ar?: string;
}

export class QueryLocaleField implements IBaseLocalField {
  constructor(en?: string, ar?: string) {
    this.en = en ?? '';
    this.ar = ar ?? '';
  }
  en: string;
  ar?: string;
}
