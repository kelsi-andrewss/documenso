import { updateContact } from '@documenso/lib/server-only/contact/update-contact';

import { authenticatedProcedure } from '../trpc';
import {
  ZUpdateContactRequestSchema,
  ZUpdateContactResponseSchema,
} from './update-contact.types';

export const updateContactRoute = authenticatedProcedure
  .input(ZUpdateContactRequestSchema)
  .output(ZUpdateContactResponseSchema)
  .mutation(async ({ input, ctx }) => {
    const { id, organisationId, data } = input;

    ctx.logger.info({
      input: {
        id,
        organisationId,
      },
    });

    return await updateContact({
      id,
      userId: ctx.user.id,
      organisationId,
      data,
    });
  });
