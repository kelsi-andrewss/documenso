import { ContactRole } from '@prisma/client';
import { z } from 'zod';

export const ZUpdateContactRequestSchema = z.object({
  id: z.number().min(1),
  organisationId: z.string(),
  data: z.object({
    name: z.string().min(1).optional(),
    email: z.string().email().optional(),
    company: z.string().nullable().optional(),
    role: z.nativeEnum(ContactRole).optional(),
    notes: z.string().nullable().optional(),
    tags: z.array(z.string()).optional(),
  }),
});

export const ZUpdateContactResponseSchema = z.object({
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

export type TUpdateContactResponse = z.infer<typeof ZUpdateContactResponseSchema>;
