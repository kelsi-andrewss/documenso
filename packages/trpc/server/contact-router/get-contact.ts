import { getContact } from '@documenso/lib/server-only/contact/get-contact';

import { authenticatedProcedure } from '../trpc';
import { ZGetContactRequestSchema, ZGetContactResponseSchema } from './get-contact.types';

export const getContactRoute = authenticatedProcedure
  .input(ZGetContactRequestSchema)
  .output(ZGetContactResponseSchema)
  .query(async ({ input, ctx }) => {
    const { id, organisationId } = input;

    ctx.logger.info({
      input: {
        id,
        organisationId,
      },
    });

    return await getContact({
      id,
      userId: ctx.user.id,
      organisationId,
    });
  });
