import { MediaFileModelType, PrismaClient } from '@prisma/client';
import { PrismaService } from './prisma.service';
import { Environment } from '@/helpers/constants/environments';
import { PrismaModels } from './prisma-models.type';
import { NotFoundException } from '@nestjs/common';
import { getServerIP } from '@/helpers/server/ipAddress';

// export async function getModelsMediaFiles(
//   nodeEnvironment: string,
//   prisma: PrismaService,
//   entities: any[],
//   mediaFilesFields: any,
// ) {
//   const keys = Object.keys(mediaFilesFields);
//   const values = Object.values(mediaFilesFields) as MediaFileModelType[];

//   await Promise.all(
//     entities.map(async (entity) => {
//       for (let j = 0; j < keys.length; j++) {
//         await prisma.mediaFile
//           .findMany({
//             where: { modelId: entity.id, type: values[j] },
//           })
//           .then((data) => {
//             data.forEach(
//               (item) =>
//                 //TODO:
//                 (item.path =
//                   nodeEnvironment === Environment.Development
//                     ? `http://${getServerIP()}:${process.env.APP_PORT}/public/${item.fileName}`
//                     : ``),
//             );
//             entity[keys[j]] = data;
//           });
//       }
//     }),
//   );
// }

// export async function getModelMediaFiles(
//   nodeEnvironment: string,
//   prisma: PrismaService,
//   entity: any,
//   mediaFilesFields: any,
// ) {
//   const keys = Object.keys(mediaFilesFields);
//   const values = Object.values(mediaFilesFields) as MediaFileModelType[];

//   for (let j = 0; j < keys.length; j++) {
//     await prisma.mediaFile
//       .findMany({
//         where: { modelId: entity.id, type: values[j] },
//       })
//       .then((data) => {
//         data.forEach(
//           (item) =>
//             //TODO:
//             (item.path =
//               nodeEnvironment === Environment.Development
//                 ? `http://localhost:4000/${item.path}`
//                 : ``),
//         );
//         entity[keys[j]] = data;
//       });
//   }

//   // for (let j = 0; j < keys.length; j++) {
//   //   entity[keys[j]] = await prisma.mediaFile.findMany({
//   //     where: { modelId: entity.id, modelType: values[j] },
//   //   });
//   // }
// }

export async function checkEntityExist(
  prisma: PrismaService,
  model: PrismaModels,
  id: number,
  modelSingleName: string,
  info?: {
    where?: any;
    include?: { [relation: string]: boolean };
  },
) {
  const entity = await prisma[model]['findFirst']({
    where: { id, ...(info?.where && { ...info?.where }) },
    ...(info?.include && { include: { ...info?.include } }),
  });
  if (!entity) {
    throw new NotFoundException(`${modelSingleName} not found`);
  }

  return entity;
}

export function getPrismaModels() {
  const models: PrismaModels[] = [];

  Object.keys(PrismaClient).forEach((prop) => {
    if (prop !== '$extends') models.push(prop as PrismaModels);
  });

  return models;
}
