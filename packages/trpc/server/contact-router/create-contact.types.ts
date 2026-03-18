import { ContactRole } from '@prisma/client';
import { z } from 'zod';

export const ZCreateContactRequestSchema = z.object({
  organisationId: z.string(),
  name: z.string().min(1, { message: 'Name is required' }),
  email: z.string().email({ message: 'Invalid email address' }),
  company: z.string().optional(),
  role: z.nativeEnum(ContactRole).optional(),
  notes: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const ZCreateContactResponseSchema = z.object({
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

export type TCreateContactResponse = z.infer<typeof ZCreateContactResponseSchema>;
