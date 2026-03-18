import { getContacts } from '@documenso/lib/server-only/contact/get-contacts';

import { authenticatedProcedure } from '../trpc';
import { ZGetContactsRequestSchema, ZGetContactsResponseSchema } from './get-contacts.types';

export const getContactsRoute = authenticatedProcedure
  .input(ZGetContactsRequestSchema)
  .output(ZGetContactsResponseSchema)
  .query(async ({ input, ctx }) => {
    const { organisationId, query, page, perPage } = input;

    ctx.logger.info({
      input: {
        organisationId,
      },
    });

    return await getContacts({
      userId: ctx.user.id,
      organisationId,
      query,
      page,
      perPage,
    });
  });
