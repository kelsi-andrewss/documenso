import { zodResolver } from '@hookform/resolvers/zod';
import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { Trans } from '@lingui/react/macro';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@documenso/ui/primitives/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@documenso/ui/primitives/form/form';
import { Input } from '@documenso/ui/primitives/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@documenso/ui/primitives/select';
import { Textarea } from '@documenso/ui/primitives/textarea';

const CONTACT_ROLES = ['SIGNER', 'CC', 'VIEWER', 'APPROVER'] as const;

const CONTACT_ROLE_LABELS: Record<(typeof CONTACT_ROLES)[number], string> = {
  SIGNER: msg`Signer`.id,
  CC: msg`CC`.id,
  VIEWER: msg`Viewer`.id,
  APPROVER: msg`Approver`.id,
};

const ZContactFormSchema = z.object({
  name: z.string().min(1, msg`Name is required`.id),
  email: z.string().email(msg`Invalid email address`.id),
  company: z.string().optional(),
  role: z.enum(CONTACT_ROLES),
  notes: z.string().optional(),
  tags: z.string().optional(),
});

type TContactFormSchema = z.infer<typeof ZContactFormSchema>;

export type ContactInput = {
  name: string;
  email: string;
  company?: string;
  role: (typeof CONTACT_ROLES)[number];
  notes?: string;
  tags: string[];
};

export type Contact = {
  id: number;
  name: string;
  email: string;
  company: string | null;
  role: (typeof CONTACT_ROLES)[number];
  notes: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
};

export type ContactFormProps = {
  mode: 'create' | 'edit';
  initialData?: Contact;
  onSubmit: (data: ContactInput) => Promise<void>;
  isLoading: boolean;
};

export const ContactForm = ({ mode, initialData, onSubmit, isLoading }: ContactFormProps) => {
  const { t } = useLingui();

  const form = useForm<TContactFormSchema>({
    resolver: zodResolver(ZContactFormSchema),
    defaultValues: {
      name: initialData?.name ?? '',
      email: initialData?.email ?? '',
      company: initialData?.company ?? '',
      role: initialData?.role ?? 'SIGNER',
      notes: initialData?.notes ?? '',
      tags: initialData?.tags?.join(', ') ?? '',
    },
  });

  const handleSubmit = async (values: TContactFormSchema) => {
    const tags = values.tags
      ? values.tags
          .split(',')
          .map((tag) => tag.trim())
          .filter(Boolean)
      : [];

    await onSubmit({
      name: values.name,
      email: values.email,
      company: values.company || undefined,
      role: values.role,
      notes: values.notes || undefined,
      tags,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)}>
        <fieldset disabled={isLoading} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>
                  <Trans>Name</Trans>
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder={t`Contact name`} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>
                  <Trans>Email</Trans>
                </FormLabel>
                <FormControl>
                  <Input {...field} type="email" placeholder={t`email@example.com`} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <Trans>Company</Trans>
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder={t`Company name`} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="role"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>
                  <Trans>Role</Trans>
                </FormLabel>
                <FormControl>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={t`Select a role`} />
                    </SelectTrigger>
                    <SelectContent position="popper">
                      {CONTACT_ROLES.map((role) => (
                        <SelectItem key={role} value={role}>
                          {t(CONTACT_ROLE_LABELS[role])}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="notes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <Trans>Notes</Trans>
                </FormLabel>
                <FormControl>
                  <Textarea {...field} placeholder={t`Optional notes about this contact`} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="tags"
            render={({ field }) => (
              <FormItem>
                <FormLabel>
                  <Trans>Tags</Trans>
                </FormLabel>
                <FormControl>
                  <Input {...field} placeholder={t`Comma-separated tags`} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end">
            <Button type="submit" loading={isLoading}>
              {mode === 'create' ? <Trans>Create</Trans> : <Trans>Update</Trans>}
            </Button>
          </div>
        </fieldset>
      </form>
    </Form>
  );
};
