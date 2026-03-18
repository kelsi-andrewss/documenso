import { z } from 'zod';

export const ZDeleteContactRequestSchema = z.object({
  id: z.number().min(1),
  organisationId: z.string(),
});

export const ZDeleteContactResponseSchema = z.void();
