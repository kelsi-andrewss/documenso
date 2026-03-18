import { useState } from 'react';

import { useLingui } from '@lingui/react/macro';
import { Trans } from '@lingui/react/macro';
import { Contact as ContactIcon, Plus } from 'lucide-react';

import { useCurrentOrganisation } from '@documenso/lib/client-only/providers/organisation';
import { trpc } from '@documenso/trpc/react';
import { Button } from '@documenso/ui/primitives/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@documenso/ui/primitives/dialog';
import { useToast } from '@documenso/ui/primitives/use-toast';

import type { ContactInput } from '~/components/contact/contact-form';
import { ContactForm } from '~/components/contact/contact-form';
import { ContactList } from '~/components/contact/contact-list';
import { appMetaTags } from '~/utils/meta';

export function meta() {
  return appMetaTags('Contacts');
}

export default function ContactsPage() {
  const { t } = useLingui();
  const { toast } = useToast();
  const organisation = useCurrentOrganisation();

  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const { data, isLoading, isLoadingError } = trpc.contact.getMany.useQuery(
    {
      organisationId: organisation.id,
      search: searchQuery || undefined,
    },
    {
      placeholderData: (previousData) => previousData,
    },
  );

  const { mutateAsync: createContact, isPending: isCreating } =
    trpc.contact.create.useMutation({
      onSuccess: () => {
        toast({
          title: t`Success`,
          description: t`Contact created successfully.`,
          duration: 5000,
        });

        setIsCreateDialogOpen(false);
      },
      onError: () => {
        toast({
          title: t`An error occurred`,
          description: t`We couldn't create the contact. Please try again.`,
          variant: 'destructive',
        });
      },
    });

  const { mutateAsync: deleteContact } = trpc.contact.delete.useMutation({
    onSuccess: () => {
      toast({
        title: t`Success`,
        description: t`Contact deleted successfully.`,
        duration: 5000,
      });
    },
    onError: () => {
      toast({
        title: t`An error occurred`,
        description: t`We couldn't delete the contact. Please try again.`,
        variant: 'destructive',
      });
    },
  });

  const contacts = data?.contacts ?? [];

  const handleCreate = async (input: ContactInput) => {
    await createContact({
      ...input,
      organisationId: organisation.id,
    });
  };

  const handleDelete = async (id: number) => {
    await deleteContact({
      id,
      organisationId: organisation.id,
    });
  };

  return (
    <div className="mx-auto w-full max-w-screen-xl px-4 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-4">
        <div className="flex flex-row items-center">
          <ContactIcon className="text-muted-foreground mr-3 h-8 w-8" />
          <h2 className="text-4xl font-semibold">
            <Trans>Contacts</Trans>
          </h2>
        </div>

        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              <Trans>Add Contact</Trans>
            </Button>
          </DialogTrigger>

          <DialogContent position="center">
            <DialogHeader>
              <DialogTitle>
                <Trans>Create Contact</Trans>
              </DialogTitle>
            </DialogHeader>

            <ContactForm mode="create" onSubmit={handleCreate} isLoading={isCreating} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="mt-8">
        <ContactList
          contacts={contacts}
          onDelete={handleDelete}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />
      </div>
    </div>
  );
}
