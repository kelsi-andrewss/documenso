import { ContactRole } from '@prisma/client';
import { z } from 'zod';

export const ZGetContactRequestSchema = z.object({
  id: z.number().min(1),
  organisationId: z.string(),
});

export const ZGetContactResponseSchema = z.object({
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
});

export type TGetContactResponse = z.infer<typeof ZGetContactResponseSchema>;
