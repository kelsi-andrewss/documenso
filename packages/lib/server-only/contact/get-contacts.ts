import { Prisma } from '@prisma/client';

import { prisma } from '@documenso/prisma';

import type { FindResultResponse } from '../../types/search-params';

export type GetContactsOptions = {
  userId: number;
  organisationId: string;
  query?: string;
  page?: number;
  perPage?: number;
};

export const getContacts = async ({
  userId,
  organisationId,
  query,
  page = 1,
  perPage = 10,
}: GetContactsOptions) => {
  const whereClause: Prisma.ContactWhereInput = {
    organisationId,
    organisation: {
      members: {
        some: {
          userId,
        },
      },
    },
  };

  if (query && query.length > 0) {
    whereClause.OR = [
      { name: { contains: query, mode: Prisma.QueryMode.insensitive } },
      { email: { contains: query, mode: Prisma.QueryMode.insensitive } },
    ];
  }

  const [data, count] = await Promise.all([
    prisma.contact.findMany({
      where: whereClause,
      skip: Math.max(page - 1, 0) * perPage,
      take: perPage,
      orderBy: {
        createdAt: 'desc',
      },
      select: {
        id: true,
        createdAt: true,
        updatedAt: true,
        name: true,
        email: true,
        company: true,
        role: true,
        notes: true,
        tags: true,
        organisationId: true,
      },
    }),
    prisma.contact.count({
      where: whereClause,
    }),
  ]);

  return {
    data,
    count,
    currentPage: Math.max(page, 1),
    perPage,
    totalPages: Math.ceil(count / perPage),
  } satisfies FindResultResponse<typeof data>;
};
