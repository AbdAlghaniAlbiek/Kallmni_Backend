import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { createClassFromType } from '../types/types.helper';

export class ErrorResponse {
  statusCode: number;
  message: string;
  errorName: string;
  timestamp: string; // ISO String !!
  path: string;
}

export class GetSuccessResponse<T> {
  data: T[];
  meta: MetaData;
}

class MetaData {
  count: number;
  page: number;
}

export class PaginationParamsDto {
  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  @IsNumber()
  @Min(0)
  @Max(100)
  @IsOptional()
  @ApiPropertyOptional({
    type: Number,
    required: false,
    default: 25,
    minimum: 0,
    maximum: 100,
  })
  limit = 25;

  @Transform(({ value }) => parseInt(value, 10), { toClassOnly: true })
  @IsNumber()
  @Min(1)
  @IsOptional()
  @ApiPropertyOptional({
    type: Number,
    required: false,
    default: 1,
    minimum: 1,
  })
  page = 1;
}

export class OrderParamDto {
  @IsString()
  @IsOptional()
  @ApiPropertyOptional({
    type: String,
    required: false,
    default: 'createdAt',
  })
  field = 'createdAt';

  @IsIn(['asc', 'desc'])
  @IsOptional()
  @ApiPropertyOptional({
    enum: ['asc', 'desc'],
    enumName: 'Direction',
    required: false,
    default: 'desc',
  })
  direction = 'desc';
}

export class EntityFilter<TReadDto> {
  @ValidateNested()
  @IsOptional()
  @ApiPropertyOptional({
    type: () => createClassFromType<TReadDto>(),
  })
  filter?: TReadDto;

  @Type(() => OrderParamDto)
  @ValidateNested()
  @IsOptional()
  @ApiProperty({ type: () => OrderParamDto })
  order?: OrderParamDto;

  @Type(() => PaginationParamsDto)
  @ValidateNested()
  @IsOptional()
  @ApiProperty({ type: () => PaginationParamsDto })
  pagination?: PaginationParamsDto;
}
