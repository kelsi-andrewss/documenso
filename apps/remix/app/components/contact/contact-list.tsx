import { useMemo, useState } from 'react';

import { msg } from '@lingui/core/macro';
import { useLingui } from '@lingui/react';
import { Trans } from '@lingui/react/macro';
import { Contact as ContactIcon, Search, Trash2 } from 'lucide-react';

import { Badge } from '@documenso/ui/primitives/badge';
import { Button } from '@documenso/ui/primitives/button';
import type { DataTableColumnDef } from '@documenso/ui/primitives/data-table';
import { DataTable } from '@documenso/ui/primitives/data-table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@documenso/ui/primitives/dialog';
import { Input } from '@documenso/ui/primitives/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@documenso/ui/primitives/select';

import type { Contact } from './contact-form';

const CONTACT_ROLES = ['SIGNER', 'CC', 'VIEWER', 'APPROVER'] as const;

const CONTACT_ROLE_LABELS: Record<(typeof CONTACT_ROLES)[number], string> = {
  SIGNER: msg`Signer`.id,
  CC: msg`CC`.id,
  VIEWER: msg`Viewer`.id,
  APPROVER: msg`Approver`.id,
};

const ROLE_BADGE_VARIANT: Record<
  (typeof CONTACT_ROLES)[number],
  'default' | 'secondary' | 'neutral' | 'warning'
> = {
  SIGNER: 'default',
  CC: 'neutral',
  VIEWER: 'secondary',
  APPROVER: 'warning',
};

export type ContactListProps = {
  contacts: Contact[];
  onDelete: (id: number) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
};

export const ContactList = ({
  contacts,
  onDelete,
  searchQuery,
  onSearchChange,
}: ContactListProps) => {
  const { _ } = useLingui();

  const [roleFilter, setRoleFilter] = useState<string>('ALL');
  const [deleteContactId, setDeleteContactId] = useState<number | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const contactToDelete = contacts.find((c) => c.id === deleteContactId);

  const filteredContacts = useMemo(() => {
    let result = contacts;

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (contact) =>
          contact.name.toLowerCase().includes(query) ||
          contact.email.toLowerCase().includes(query),
      );
    }

    if (roleFilter !== 'ALL') {
      result = result.filter((contact) => contact.role === roleFilter);
    }

    return result;
  }, [contacts, searchQuery, roleFilter]);

  const handleDeleteClick = (id: number) => {
    setDeleteContactId(id);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (deleteContactId !== null) {
      onDelete(deleteContactId);
      setIsDeleteDialogOpen(false);
      setDeleteContactId(null);
    }
  };

  const columns = useMemo(() => {
    return [
      {
        header: _(msg`Name`),
        accessorKey: 'name',
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <ContactIcon className="text-muted-foreground h-4 w-4" />
            <span className="font-medium">{row.original.name}</span>
          </div>
        ),
      },
      {
        header: _(msg`Email`),
        accessorKey: 'email',
      },
      {
        header: _(msg`Company`),
        accessorKey: 'company',
        cell: ({ row }) => row.original.company || '-',
      },
      {
        header: _(msg`Role`),
        accessorKey: 'role',
        cell: ({ row }) => (
          <Badge variant={ROLE_BADGE_VARIANT[row.original.role]} size="small">
            {_(CONTACT_ROLE_LABELS[row.original.role])}
          </Badge>
        ),
      },
      {
        header: _(msg`Tags`),
        accessorKey: 'tags',
        cell: ({ row }) =>
          row.original.tags.length > 0 ? (
            <div className="flex flex-wrap gap-1">
              {row.original.tags.map((tag) => (
                <Badge key={tag} variant="neutral" size="small">
                  {tag}
                </Badge>
              ))}
            </div>
          ) : (
            '-'
          ),
      },
      {
        header: _(msg`Actions`),
        cell: ({ row }) => (
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              title={_(msg`Delete contact`)}
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteClick(row.original.id);
              }}
            >
              <Trash2 className="h-4 w-4 text-red-500" />
            </Button>
          </div>
        ),
      },
    ] satisfies DataTableColumnDef<Contact>[];
  }, []);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="relative w-64">
          <Search className="text-muted-foreground absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={_(msg`Search contacts...`)}
            className="pl-9"
          />
        </div>

        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder={_(msg`Filter by role`)} />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="ALL">
              <Trans>All roles</Trans>
            </SelectItem>
            {CONTACT_ROLES.map((role) => (
              <SelectItem key={role} value={role}>
                {_(CONTACT_ROLE_LABELS[role])}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <DataTable
        columns={columns}
        data={filteredContacts}
        emptyState={
          <div className="text-muted-foreground flex flex-col items-center py-16">
            <ContactIcon className="mb-4 h-12 w-12" />
            <p className="text-lg font-medium">
              <Trans>No contacts found</Trans>
            </p>
            <p className="text-sm">
              {searchQuery || roleFilter !== 'ALL' ? (
                <Trans>Try adjusting your search or filter criteria.</Trans>
              ) : (
                <Trans>Add your first contact to get started.</Trans>
              )}
            </p>
          </div>
        }
      />

      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(value) => {
          setIsDeleteDialogOpen(value);

          if (!value) {
            setDeleteContactId(null);
          }
        }}
      >
        <DialogContent position="center">
          <DialogHeader>
            <DialogTitle>
              <Trans>Are you sure?</Trans>
            </DialogTitle>
            <DialogDescription className="mt-4">
              <Trans>
                You are about to delete{' '}
                <span className="font-semibold">{contactToDelete?.name}</span>. This action cannot
                be undone.
              </Trans>
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsDeleteDialogOpen(false)}
            >
              <Trans>Cancel</Trans>
            </Button>

            <Button type="button" variant="destructive" onClick={handleDeleteConfirm}>
              <Trans>Delete</Trans>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
