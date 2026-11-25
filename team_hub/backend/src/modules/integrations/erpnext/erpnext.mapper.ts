import type { PersonSyncPayload } from '../integrations.types.js';

/**
 * Maps an ERPNext record to the normalized person sync shape.
 * ERPNext exposes employees via /api/resource/Employee. Concrete mapping is
 * implemented when the target instance's doctype fields are confirmed.
 */
export function mapErpNextToPerson(
  employee: Record<string, unknown>,
): PersonSyncPayload {
  return {
    firstName: String(employee.first_name ?? ''),
    lastName: String(employee.last_name ?? ''),
    email: employee.personal_email ? String(employee.personal_email) : undefined,
    role: employee.designation ? String(employee.designation) : undefined,
    team: employee.department ? String(employee.department) : undefined,
    category: employee.status ? String(employee.status) : undefined,
    photoUrl: employee.image ? String(employee.image) : undefined,
  };
}