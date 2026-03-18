import { router } from '../trpc';
import { createContactRoute } from './create-contact';
import { deleteContactRoute } from './delete-contact';
import { getContactRoute } from './get-contact';
import { getContactsRoute } from './get-contacts';
import { updateContactRoute } from './update-contact';

export const contactRouter = router({
  get: getContactRoute,
  getMany: getContactsRoute,
  create: createContactRoute,
  update: updateContactRoute,
  delete: deleteContactRoute,
});
