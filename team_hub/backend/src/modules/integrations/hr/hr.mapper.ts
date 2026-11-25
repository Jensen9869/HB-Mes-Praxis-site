import type { PersonSyncPayload } from '../integrations.types.js';

/**
 * Maps an HR record to the normalized person sync shape.
 * Concrete mapping is implemented when the HR system's field names are
 * known (contact: EDGAR, HR). This documents the intended contract.
 */
export function mapHrToPerson(hrRecord: Record<string, unknown>): PersonSyncPayload {
  return {
    firstName: String(hrRecord.first_name ?? hrRecord.name ?? ''),
    lastName: String(hrRecord.last_name ?? ''),
    email: hrRecord.email ? String(hrRecord.email) : undefined,
    role: hrRecord.position ? String(hrRecord.position) : undefined,
    team: hrRecord.department ? String(hrRecord.department) : undefined,
    category: hrRecord.employment_status ? String(hrRecord.employment_status) : undefined,
    bio: hrRecord.bio ? String(hrRecord.bio) : undefined,
    linkedinUrl: hrRecord.linkedin_url ? String(hrRecord.linkedin_url) : undefined,
    photoUrl: hrRecord.photo_url ? String(hrRecord.photo_url) : undefined,
  };
}