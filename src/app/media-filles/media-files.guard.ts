import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { MediaFileModelType } from '@prisma/client';
import { Request } from 'express';
import { Observable } from 'rxjs';
import {
  AcceptedMediaFileModelTypeConstant,
  MaxFilesSizeConstant,
  MaxUploadedFilesNumberConstant,
} from './media-files.meta';

@Injectable()
export class FilesSizeGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const maxFileSize = this.reflector.get<number>(
      MaxFilesSizeConstant,
      context.getHandler(),
    );

    if (!maxFileSize) {
      // If maxFileSize is not specified, allow passage
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const files = request.files;

    if (!files || !Array.isArray(files)) {
      // No files uploaded
      return true;
    }

    const totalFileSize = files.reduce((total, file) => total + file.size, 0);

    if (totalFileSize > maxFileSize) {
      // Total file size exceeds the limit
      throw new BadRequestException(`File size must not exceed 25 GB`);
    }

    // Total file size is within the limit
    return true;
  }
}

@Injectable()
export class AcceptedMediaFileModelTypeGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const acceptedModelType = this.reflector.get<MediaFileModelType[]>(
      AcceptedMediaFileModelTypeConstant,
      context.getHandler(),
    );
    const { params } = context.switchToHttp().getRequest<Request>();

    if (!acceptedModelType) return true;

    const isAcceptedModelType = acceptedModelType.some(
      (modelType) =>
        modelType === <MediaFileModelType>params.mediaFileType.toString(),
    );
    if (isAcceptedModelType) {
      return true;
    }

    throw new BadRequestException(`Media file model-type unaccepted`);
  }
}

@Injectable()
export class MaxUploadedNumberGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const allowedFilesNumber = this.reflector.get<number>(
      MaxUploadedFilesNumberConstant,
      context.getHandler(),
    );
    const { files } = context.switchToHttp().getRequest<Request>();

    if (typeof files === 'undefined') return true;

    if ((files?.length as number) > allowedFilesNumber)
      throw new BadRequestException(
        `You have uploaded more files than the allowed limit`,
      );

    return true;
  }
}
