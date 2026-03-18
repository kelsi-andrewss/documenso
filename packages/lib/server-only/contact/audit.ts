import { logger } from '../../utils/logger';

const CONTACT_AUDIT_ACTIONS = ['CONTACT_CREATED', 'CONTACT_UPDATED', 'CONTACT_DELETED'] as const;

type ContactAuditAction = (typeof CONTACT_AUDIT_ACTIONS)[number];

type LogContactAuditEventOptions = {
  action: ContactAuditAction;
  contactId: number;
  actorId: number;
  organisationId: string;
  metadata?: Record<string, unknown>;
};

const SENSITIVE_FIELDS = ['phone', 'phoneNumber', 'phone_number'] as const;

const sanitizeMetadata = (
  metadata: Record<string, unknown>,
): Record<string, unknown> => {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(metadata)) {
    if (!(SENSITIVE_FIELDS as readonly string[]).includes(key.toLowerCase())) {
      sanitized[key] = value;
    }
  }

  return sanitized;
};

export const logContactAuditEvent = async ({
  action,
  contactId,
  actorId,
  organisationId,
  metadata,
}: LogContactAuditEventOptions): Promise<void> => {
  const sanitizedMetadata = metadata ? sanitizeMetadata(metadata) : undefined;

  logger.info(
    {
      type: 'contact_audit',
      action,
      contactId,
      actorId,
      organisationId,
      ...(sanitizedMetadata && { metadata: sanitizedMetadata }),
    },
    `Contact audit: ${action}`,
  );
};
