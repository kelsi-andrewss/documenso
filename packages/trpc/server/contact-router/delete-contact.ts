import { deleteContact } from '@documenso/lib/server-only/contact/delete-contact';

import { authenticatedProcedure } from '../trpc';
import {
  ZDeleteContactRequestSchema,
  ZDeleteContactResponseSchema,
} from './delete-contact.types';

export const deleteContactRoute = authenticatedProcedure
  .input(ZDeleteContactRequestSchema)
  .output(ZDeleteContactResponseSchema)
  .mutation(async ({ input, ctx }) => {
    const { id, organisationId } = input;

    ctx.logger.info({
      input: {
        id,
        organisationId,
      },
    });

    await deleteContact({
      id,
      userId: ctx.user.id,
      organisationId,
    });
  });
