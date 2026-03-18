import type { ContactRole } from '@prisma/client';

import { prisma } from '@documenso/prisma';

import { AppError, AppErrorCode } from '../../errors/app-error';

export type UpdateContactOptions = {
  id: number;
  userId: number;
  organisationId: string;
  data: {
    name?: string;
    email?: string;
    company?: string | null;
    role?: ContactRole;
    notes?: string | null;
    tags?: string[];
  };
};

export const updateContact = async ({
  id,
  userId,
  organisationId,
  data,
}: UpdateContactOptions) => {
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

  if (data.email && data.email !== contact.email) {
    const existingContact = await prisma.contact.findUnique({
      where: {
        email_organisationId: {
          email: data.email,
          organisationId,
        },
      },
    });

    if (existingContact) {
      throw new AppError(AppErrorCode.ALREADY_EXISTS, {
        message: 'A contact with this email already exists in this organisation',
      });
    }
  }

  return await prisma.contact.update({
    where: { id },
    data,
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
};
