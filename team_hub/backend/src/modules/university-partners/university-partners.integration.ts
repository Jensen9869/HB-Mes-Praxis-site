/**
 * University Partners — Integration Boundary
 *
 * This file defines the typed interface for future CRM / external system
 * integration. It compiles but does not execute. The actual integration
 * pipeline will be implemented when the CRM connector is ready.
 *
 * Phase 1 status: Interface defined, not wired.
 */

import type { DbClient } from '../../database/client.js';

export interface UniversityPartnerExternalRecord {
  sourceSystem: string;
  externalId: string;
  name: string;
  countryIso2?: string;
  countryIso3?: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
  studentCount?: number;
  partnershipStatus?: string;
  partnershipStartDate?: string;
  partnershipEndDate?: string;
}

export interface IntegrationResult {
  created: number;
  updated: number;
  skipped: number;
  errors: Array<{ externalId: string; error: string }>;
}

/**
 * Placeholder for the future integration service. When implemented, this
 * will accept an array of external records and upsert them into the
 * university_partners table using the (source_system, external_id) pair
 * for deduplication.
 *
 * @see backend architecture spec section 14 — repository.findByExternalId()
 */
export async function upsertFromExternal(
  _db: DbClient,
  _records: UniversityPartnerExternalRecord[],
): Promise<IntegrationResult> {
  // Not yet implemented — Phase 1 delivers admin CRUD as the
  // authoritative input mechanism.
  return { created: 0, updated: 0, skipped: 0, errors: [] };
}
