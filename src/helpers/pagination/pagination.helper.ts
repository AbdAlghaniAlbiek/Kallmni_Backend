import { PrismaService } from '@/services/prisma/prisma.service';
import { PrismaModels } from '@/services/prisma/prisma-models.type';
import { EntityFilter } from '../dto/response.dto';

export async function paginateEntities<TReadDto, TResponse>(
  prisma: PrismaService,
  info: EntityFilter<TReadDto>,
  model: PrismaModels,
  meta?: { include: any },
): Promise<{
  data: TResponse[];
  meta: { count: number; page: number };
}> {
  const page = info?.pagination?.page ?? 1;
  const limit = info?.pagination?.limit ?? 25;
  const offset = (page - 1) * limit;

  const entities = await prisma[model]['findMany']({
    ...(meta?.include && { include: { ...meta?.include } }),
    ...(info?.filter && { where: { ...info?.filter } }),
    ...(info?.pagination && {
      skip: offset,
      take: limit,
    }),
    ...(info?.order && {
      orderBy: info?.order?.field
        ? {
            [info?.order?.field]: info?.order?.direction ?? 'desc',
          }
        : {
            createdAt: 'asc',
          },
    }),
  });

  const allEntities = await prisma[model]['findMany']({
    ...(info?.filter && { where: { ...info?.filter } }),
  });

  return {
    data: entities,
    meta: {
      count: allEntities.length,
      page,
    },
  };
}
