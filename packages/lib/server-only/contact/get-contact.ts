import { prisma } from '@documenso/prisma';

import { AppError, AppErrorCode } from '../../errors/app-error';

export type GetContactOptions = {
  id: number;
  userId: number;
  organisationId: string;
};

export const getContact = async ({ id, userId, organisationId }: GetContactOptions) => {
  const contact = await prisma.contact.findFirst({
    where: {
      id,
      organisationId,
      organisation: {
        members: {
          some: {
            userId,
          },
        },
      },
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
  });

  if (!contact) {
    throw new AppError(AppErrorCode.NOT_FOUND, {
      message: 'Contact not found',
    });
  }

  return contact;
};
