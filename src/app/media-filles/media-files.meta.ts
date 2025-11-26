import { SetMetadata } from '@nestjs/common';
import { MediaFileModelType } from '@prisma/client';

export const MaxFilesSizeConstant = 'MaxFilesSize';
export const MaxFilesSize = (totaMaxFilesSize) =>
  SetMetadata(MaxFilesSizeConstant, totaMaxFilesSize);

export const AcceptedMediaFileModelTypeConstant = 'ModelType';
export const AcceptedModelType = (modelType: MediaFileModelType[]) =>
  SetMetadata(AcceptedMediaFileModelTypeConstant, modelType);

export const MaxUploadedFilesNumberConstant = 'MaxFilesNumber';
export const MaxUploadedFilesNumber = (allowedFilesNumber) =>
  SetMetadata(MaxUploadedFilesNumberConstant, allowedFilesNumber);
