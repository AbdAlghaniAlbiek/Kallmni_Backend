import {
  applyDecorators,
  UnsupportedMediaTypeException,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { MediaFileModelType } from '@prisma/client';
import { extname, join } from 'path';
import { v4 as uuid } from 'uuid';
import { AcceptedModelType, MaxUploadedFilesNumber } from './media-files.meta';
import {
  AcceptedMediaFileModelTypeGuard,
  FilesSizeGuard,
  MaxUploadedNumberGuard,
} from './media-files.guard';
import {
  FileFieldsInterceptor,
  FileInterceptor,
  FilesInterceptor,
} from '@nestjs/platform-express';
import { diskStorage } from 'multer';

export class FileField {
  name: string;
  maxCount: number;
}

export function UploadMultipleFilesForSingleField(
  modelType: MediaFileModelType[],
  fieldName: string,
  maximumFilesUploadedNumber: number,
  // maximumFilesUploadedSize: number,
  maxFileSize: number,
  multiMediaFilesConditions,
) {
  return applyDecorators(
    AcceptedModelType(modelType),
    // MaxUploadedFilesNumber(maximumFilesUploadedSize),
    UseGuards(
      AcceptedMediaFileModelTypeGuard,
      // MaxUploadedNumberGuard,
      // FilesSizeGuard,
    ),
    UseInterceptors(
      FilesInterceptor(fieldName, maximumFilesUploadedNumber, {
        limits: {
          fileSize: maxFileSize,
        },
        storage: diskStorage({
          destination:
            process.env.PublicLocalStoragePath ||
            join(process.cwd(), 'upload/public'),

          filename: randomFileName(),
        }),
        fileFilter: multiMediaFilesConditions,
      }),
    ),
  );
}

export function UploadSingleFile(
  modelType: MediaFileModelType[],
  fieldName: string,
  maxFileSize: number,
  fileFilter: any,
) {
  return applyDecorators(
    AcceptedModelType(modelType),
    UseGuards(AcceptedMediaFileModelTypeGuard),
    UseInterceptors(
      FileInterceptor(fieldName, {
        limits: {
          fileSize: maxFileSize,
        },
        storage: diskStorage({
          destination:
            process.env.PublicLocalStoragePath ||
            join(process.cwd(), 'upload/public'),

          filename: randomFileName(),
        }),
        fileFilter,
      }),
    ),
  );
}

export function UploadMultipleFilesForMultipleFields(
  modelType: MediaFileModelType[],
  maximumFilesUploadedNumber: number,
  fieldFields: FileField[],
  maxFileSize: number,
  fileFilter: any,
) {
  return applyDecorators(
    AcceptedModelType(modelType),
    MaxUploadedFilesNumber(maximumFilesUploadedNumber),
    UseGuards(
      AcceptedMediaFileModelTypeGuard,
      MaxUploadedNumberGuard,
      FilesSizeGuard,
    ),
    UseInterceptors(
      FileFieldsInterceptor(fieldFields, {
        limits: {
          fileSize: maxFileSize,
        },
        storage: diskStorage({
          destination:
            process.env.PublicLocalStoragePath ||
            join(process.cwd(), 'upload/public'),

          filename: randomFileName(),
        }),
        fileFilter,
      }),
    ),
  );
}

export function notAcceptedFileFilter(mimetypes: string[]) {
  return (
    req,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (mimetypes.some((m) => file.mimetype.includes(m))) {
      callback(
        new UnsupportedMediaTypeException(
          `File's extension type isn't accepted`,
        ),
        false,
      );
    } else {
      callback(null, true);
    }
  };
}

export function multiMediaFilesConditions(
  acceptedMimetypes: { mimetypes: string[]; isAccepted: boolean },
  maxFilesSize,
) {
  return (
    req,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    const ext = file.mimetype.split['/'][1];

    if (acceptedMimetypes.isAccepted) {
      if (acceptedMimetypes.mimetypes.includes(ext)) {
        callback(
          new UnsupportedMediaTypeException(
            `One the uploaded file's extension type isn't accepted`,
          ),
          false,
        );
      }
    } else {
      if (!acceptedMimetypes.mimetypes.includes(ext)) {
        callback(
          new UnsupportedMediaTypeException(
            `One the uploaded file's extension type isn't accepted`,
          ),
          false,
        );
      }
    }

    // const totalFilesSize = files.reduce((total, file) => total + file.size, 0);

    // if (totalFilesSize > maxFilesSize) {
    //   callback(
    //     new UnsupportedMediaTypeException(
    //       `Total files size exceeds ${maxFilesSize}`,
    //     ),
    //     false,
    //   );
    // }

    callback(null, true);
  };
}

export function acceptedFilesFilter(mimetypes: string[]) {
  return (
    req,
    file: Express.Multer.File,
    callback: (error: Error | null, acceptFile: boolean) => void,
  ) => {
    if (mimetypes.some((m) => file.mimetype.includes(m))) {
      callback(null, true);
    } else {
      callback(
        new UnsupportedMediaTypeException(
          `File's extension type isn't accepted`,
        ),
        false,
      );
    }
  };
}

export function randomFileName() {
  return (
    req,
    file,
    callback: (error: Error | null, fileName: string) => void,
  ) => {
    return callback(null, `${uuid()}_${extname(file.originalname)}`);
  };
}
