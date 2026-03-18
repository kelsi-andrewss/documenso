import { prisma } from '@documenso/prisma';

import { AppError, AppErrorCode } from '../../errors/app-error';

export type DeleteContactOptions = {
  id: number;
  userId: number;
  organisationId: string;
};

export const deleteContact = async ({ id, userId, organisationId }: DeleteContactOptions) => {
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
  });

  if (!contact) {
    throw new AppError(AppErrorCode.NOT_FOUND, {
      message: 'Contact not found',
    });
  }

  await prisma.contact.delete({
    where: { id },
  });
};
