import { ContactRole } from '@prisma/client';
import { z } from 'zod';

import { ZFindResultResponse, ZFindSearchParamsSchema } from '@documenso/lib/types/search-params';

export const ZGetContactsRequestSchema = ZFindSearchParamsSchema.extend({
  organisationId: z.string(),
});

export const ZGetContactsResponseSchema = ZFindResultResponse.extend({
  data: z
    .object({
      id: z.number(),
      createdAt: z.date(),
      updatedAt: z.date(),
      name: z.string(),
      email: z.string(),
      company: z.string().nullable(),
      role: z.nativeEnum(ContactRole),
      notes: z.string().nullable(),
      tags: z.array(z.string()),
      organisationId: z.string(),
    })
    .array(),
});

export type TGetContactsResponse = z.infer<typeof ZGetContactsResponseSchema>;
