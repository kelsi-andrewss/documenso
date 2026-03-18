import { createContact } from '@documenso/lib/server-only/contact/create-contact';

import { authenticatedProcedure } from '../trpc';
import {
  ZCreateContactRequestSchema,
  ZCreateContactResponseSchema,
} from './create-contact.types';

export const createContactRoute = authenticatedProcedure
  .input(ZCreateContactRequestSchema)
  .output(ZCreateContactResponseSchema)
  .mutation(async ({ input, ctx }) => {
    const { organisationId, name, email, company, role, notes, tags } = input;

    ctx.logger.info({
      input: {
        organisationId,
      },
    });

    return await createContact({
      userId: ctx.user.id,
      organisationId,
      name,
      email,
      company,
      role,
      notes,
      tags,
    });
  });
