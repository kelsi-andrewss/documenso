import type { ContactRole } from '@prisma/client';

import { prisma } from '@documenso/prisma';

import { AppError, AppErrorCode } from '../../errors/app-error';

export type CreateContactOptions = {
  userId: number;
  organisationId: string;
  name: string;
  email: string;
  company?: string;
  role?: ContactRole;
  notes?: string;
  tags?: string[];
};

export const createContact = async ({
  userId,
  organisationId,
  name,
  email,
  company,
  role,
  notes,
  tags,
}: CreateContactOptions) => {
  const organisation = await prisma.organisation.findFirst({
    where: {
      id: organisationId,
      members: {
        some: {
          userId,
        },
      },
    },
  });

  if (!organisation) {
    throw new AppError(AppErrorCode.UNAUTHORIZED, {
      message: 'You do not have access to this organisation',
    });
  }

  const existingContact = await prisma.contact.findUnique({
    where: {
      email_organisationId: {
        email,
        organisationId,
      },
    },
  });

  if (existingContact) {
    throw new AppError(AppErrorCode.ALREADY_EXISTS, {
      message: 'A contact with this email already exists in this organisation',
    });
  }

  return await prisma.contact.create({
    data: {
      name,
      email,
      company,
      role,
      notes,
      tags: tags ?? [],
      organisationId,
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
};
