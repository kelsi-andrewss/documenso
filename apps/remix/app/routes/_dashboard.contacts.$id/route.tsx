import { useState } from 'react';

import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { Trans } from '@lingui/react/macro';
import { Loader, Trash2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { useCurrentOrganisation } from '@documenso/lib/client-only/providers/organisation';
import { AppError } from '@documenso/lib/errors/app-error';
import { trpc } from '@documenso/trpc/react';
import { Button } from '@documenso/ui/primitives/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@documenso/ui/primitives/dialog';
import { useToast } from '@documenso/ui/primitives/use-toast';

import type { ContactInput } from '~/components/contact/contact-form';
import { ContactForm } from '~/components/contact/contact-form';
import { GenericErrorLayout } from '~/components/general/generic-error-layout';

import type { Route } from './+types/route';

export default function ContactDetailPage({ params }: Route.ComponentProps) {
  const { t } = useLingui();
  const { toast } = useToast();
  const navigate = useNavigate();
  const organisation = useCurrentOrganisation();

  const contactId = Number(params.id);

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const { data: contact, isLoading: isLoadingContact } = trpc.contact.get.useQuery(
    {
      id: contactId,
      organisationId: organisation.id,
    },
    {
      enabled: !Number.isNaN(contactId),
    },
  );

  const { mutateAsync: updateContact, isPending: isUpdating } =
    trpc.contact.update.useMutation({
      onSuccess: () => {
        toast({
          title: t`Success`,
          description: t`Contact updated successfully.`,
          duration: 5000,
        });
      },
      onError: (err) => {
        const error = AppError.parseError(err);
        console.error(error);

        toast({
          title: t`An error occurred`,
          description: t`We couldn't update the contact. Please try again.`,
          variant: 'destructive',
        });
      },
    });

  const { mutateAsync: deleteContact, isPending: isDeleting } =
    trpc.contact.delete.useMutation({
      onSuccess: () => {
        toast({
          title: t`Success`,
          description: t`Contact deleted successfully.`,
          duration: 5000,
        });

        void navigate('/contacts');
      },
      onError: () => {
        toast({
          title: t`An error occurred`,
          description: t`We couldn't delete the contact. Please try again.`,
          variant: 'destructive',
        });
      },
    });

  if (isLoadingContact) {
    return (
      <div className="flex items-center justify-center rounded-lg py-32">
        <Loader className="text-muted-foreground h-6 w-6 animate-spin" />
      </div>
    );
  }

  if (!contact) {
    return (
      <GenericErrorLayout
        errorCode={404}
        errorCodeMap={{
          404: {
            heading: msg`Contact not found`,
            subHeading: msg`404 Contact not found`,
            message: msg`The contact you are looking for may have been removed or may have never existed.`,
          },
        }}
        primaryButton={
          <Button asChild>
            <Link to="/contacts">
              <Trans>Back to contacts</Trans>
            </Link>
          </Button>
        }
        secondaryButton={null}
      />
    );
  }

  const handleUpdate = async (input: ContactInput) => {
    await updateContact({
      id: contactId,
      organisationId: organisation.id,
      data: input,
    });
  };

  const handleDelete = async () => {
    await deleteContact({
      id: contactId,
      organisationId: organisation.id,
    });
  };

  return (
    <div className="mx-auto w-full max-w-screen-xl px-4 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-4">
        <div>
          <h2 className="text-4xl font-semibold">{contact.name}</h2>
          <p className="text-muted-foreground mt-1 text-sm">{contact.email}</p>
        </div>

        <Button
          variant="destructive"
          onClick={() => setIsDeleteDialogOpen(true)}
          title={t`Delete contact`}
        >
          <Trash2 className="mr-2 h-4 w-4" />
          <Trans>Delete</Trans>
        </Button>
      </div>

      <div className="mt-8 max-w-2xl">
        <ContactForm
          mode="edit"
          initialData={contact}
          onSubmit={handleUpdate}
          isLoading={isUpdating}
        />
      </div>

      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(value) => !isDeleting && setIsDeleteDialogOpen(value)}
      >
        <DialogContent position="center">
          <DialogHeader>
            <DialogTitle>
              <Trans>Are you sure?</Trans>
            </DialogTitle>
            <DialogDescription className="mt-4">
              <Trans>
                You are about to delete{' '}
                <span className="font-semibold">{contact.name}</span>. This action cannot be
                undone.
              </Trans>
            </DialogDescription>
          </DialogHeader>

          <fieldset disabled={isDeleting}>
            <DialogFooter>
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsDeleteDialogOpen(false)}
              >
                <Trans>Cancel</Trans>
              </Button>

              <Button
                type="button"
                variant="destructive"
                loading={isDeleting}
                onClick={handleDelete}
              >
                <Trans>Delete</Trans>
              </Button>
            </DialogFooter>
          </fieldset>
        </DialogContent>
      </Dialog>
    </div>
  );
}
