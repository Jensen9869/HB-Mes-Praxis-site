import type { PersonSyncPayload } from '../integrations.types.js';

/**
 * Maps a CRM record to the normalized person sync shape.
 * Concrete mapping is implemented when the CRM's actual field names are
 * known. This documents the intended contract.
 */
export function mapCrmToPerson(crmRecord: Record<string, unknown>): PersonSyncPayload {
  return {
    firstName: String(crmRecord.first_name ?? crmRecord.firstName ?? ''),
    lastName: String(crmRecord.last_name ?? crmRecord.lastName ?? ''),
    email: crmRecord.email ? String(crmRecord.email) : undefined,
    role: crmRecord.job_title ? String(crmRecord.job_title) : undefined,
    team: crmRecord.team ? String(crmRecord.team) : undefined,
    category: crmRecord.category ? String(crmRecord.category) : undefined,
    bio: crmRecord.bio ? String(crmRecord.bio) : undefined,
    linkedinUrl: crmRecord.linkedin_url ? String(crmRecord.linkedin_url) : undefined,
    photoUrl: crmRecord.photo_url ? String(crmRecord.photo_url) : undefined,
  };
}