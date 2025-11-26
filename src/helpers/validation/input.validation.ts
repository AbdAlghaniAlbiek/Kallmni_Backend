import { applyDecorators, Type } from '@nestjs/common';
import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type as ClassTransformerType } from 'class-transformer';
import {
  arrayMaxSize,
  ArrayMaxSize,
  ArrayMinSize,
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsDate,
  IsEnum,
  IsNotEmpty,
  IsNotEmptyObject,
  IsNumber,
  IsObject,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxDate,
  MaxLength,
  Min,
  MinDate,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import { createClassFromType } from '../types/types.helper';

export function ValidateString({
  max = 1000,
  min = 0,
  required = true,
  isNotEmpty = true,
  defaultValue = 'lorem ipsume lorem ipsume lorem ipsume lorem ipsume',
}: {
  min?: number;
  max?: number;
  required?: boolean;
  isNotEmpty?: boolean;
  defaultValue?: string;
}) {
  return applyDecorators(
    ApiProperty({
      minLength: min,
      maxLength: max,
      required,
      type: String,
      default: defaultValue,
    }),
    // IsOptional({ always: !required }),
    IsString({ message: i18nValidationMessage('validation.isString') }),
    IsNotEmpty({
      always: isNotEmpty,
      message: i18nValidationMessage('validation.isNotEmpty'),
    }),
    MinLength(min, { message: i18nValidationMessage('validation.minLength') }),
    MaxLength(max, { message: i18nValidationMessage('validation.maxLength') }),
  );
}

export function ValidateNumber({
  max = 1000000,
  min = 0,
  required = true,
  isPositive = true,
  defaultValue = 1,
}: {
  min?: number;
  max?: number;
  required?: boolean;
  isPositive?: boolean;
  defaultValue?: number;
}) {
  return applyDecorators(
    ApiProperty({
      minimum: min,
      maximum: max,
      required,
      type: Number,
      default: defaultValue,
    }),
    // IsOptional({ always: !required }),
    IsNumber({}, { message: i18nValidationMessage('validation.isNumber') }),
    Min(min, { message: i18nValidationMessage('validation.min') }),
    Max(max, { message: i18nValidationMessage('validation.max') }),
    IsPositive({
      always: isPositive,
      message: i18nValidationMessage('validation.INVALID_POSITIVE'),
    }),
  );
}

export function ValidateBoolean({
  required = true,
  defaultValue = true,
}: {
  required?: boolean;
  defaultValue?: boolean;
}) {
  return applyDecorators(
    IsBoolean({
      message: i18nValidationMessage('validation.isBoolean'),
      always: required,
    }),
    ApiProperty({ required, type: Boolean, default: defaultValue }),
  );
}

export function ValidateDate({
  required = true,
  minDate,
  maxDate,
  defaultValue = new Date(),
}: {
  required?: boolean;
  minDate?: Date;
  maxDate?: Date;
  defaultValue?: Date;
}) {
  return applyDecorators(
    Transform(({ value }) => new Date(value)),
    ApiProperty({ required, type: Date, default: defaultValue }),
    IsDate({
      always: required,
      message: i18nValidationMessage('validation.isDate'),
    }),
    MinDate(minDate ?? new Date(), {
      always: required,
      message: i18nValidationMessage('validation.minDate'),
    }),
    MaxDate(maxDate ?? new Date(), {
      always: required,
      message: i18nValidationMessage('validation.maxDate'),
    }),
  );
}

export function ValidateEnum({
  enumType,
  enumName = 'Enum',
  required = true,
}: {
  enumType?: any;
  enumName?: string;
  required?: boolean;
}) {
  return applyDecorators(
    ApiProperty({ required, enum: enumType, enumName }),
    IsEnum(enumType, {
      always: required,
      message: i18nValidationMessage('validation.isEnum'),
    }),
  );
}

export function ValidateObject<T>({
  required = true,
  classType,
}: {
  required?: boolean;
  classType: Type<T>;
}) {
  return applyDecorators(
    ApiProperty({
      required,
      type: () => createClassFromType(classType),
    }),
    ClassTransformerType(() => createClassFromType(classType)),
    ValidateNested(),
    IsObject({ always: required }),
    IsNotEmptyObject({}, { always: required }),
  );
}

export enum ArrayType {
  Number = 'Number',
  String = 'String',
  Date = 'Date',
  Any = 'Any',
}
export function ValidateArray({
  required = true,
  maxSize = 100,
  minSize = 1,
  notEmpty = true,
  arrayType = ArrayType.Any,
}: {
  required?: boolean;
  minSize?: number;
  maxSize?: number;
  notEmpty?: boolean;
  arrayType: ArrayType;
}) {
  let arrType: any;
  let type: Type = String;
  switch (arrayType) {
    case ArrayType.Number: {
      arrType = IsNumber({}, { each: true, always: required });
      type = Number;
      break;
    }
    case ArrayType.String: {
      arrType = IsString({ each: true, always: required });
      type = String;
      break;
    }
    case ArrayType.Date: {
      arrType = IsDate({ each: true, always: required });
      type = Date;
      break;
    }

    default:
      break;
  }

  return applyDecorators(
    ApiProperty({
      required,
      isArray: true,
      type: [type],
      minItems: minSize,
      maxItems: maxSize,
    }),
    arrType,
    IsArray({ always: required }),
    ArrayNotEmpty({ always: notEmpty }),
    ArrayMinSize(minSize, { always: required }),
    ArrayMaxSize(maxSize, { always: required }),
  );
}

export function ValidateArrayObject({
  required = true,
  maxSize = 100,
  minSize = 1,
  notEmpty = true,
  dtoType,
}: {
  required?: boolean;
  minSize?: number;
  maxSize?: number;
  notEmpty?: boolean;
  dtoType: Type;
}) {
  return applyDecorators(
    ApiProperty({
      required,
      isArray: true,
      type: [dtoType],
      minItems: minSize,
      maxItems: maxSize,
    }),
    IsArray({ always: required }),
    ValidateNested({ always: required, each: true }),
    ArrayNotEmpty({ always: notEmpty }),
    ArrayMinSize(minSize, { always: required }),
    ArrayMaxSize(maxSize, { always: required }),
  );
}
