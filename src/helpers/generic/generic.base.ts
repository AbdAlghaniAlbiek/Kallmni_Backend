import { EntityFilter, GetSuccessResponse } from '../dto/response.dto';
import { ReadDto } from './generic.dto';

export interface GenericBase<
  TCreateDto,
  TUpdateDto,
  TReadDto extends ReadDto,
  TResponse,
  TUser,
> {
  create(data: TCreateDto, user: TUser): Promise<TResponse>;

  update(id: number, data: TUpdateDto, user: TUser): Promise<TResponse>;

  delete(id: number, user: TUser): Promise<TResponse>;

  getOne(id: number, user: TUser): Promise<TResponse>;

  getAll(
    data: EntityFilter<TReadDto>,
    user: TUser,
  ): Promise<GetSuccessResponse<TResponse>>;

  // restore(id: number, user: TUser): Promise<TResponse>;
}
