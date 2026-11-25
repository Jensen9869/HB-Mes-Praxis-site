/**
 * Adapter contract for external integrations.
 * Concrete providers (CRM, HR, ERPNext, automation platforms) implement this
 * interface. Nothing is wired until a provider is confirmed and credentials
 * are available - the architecture stays ready to plug them in.
 */
export interface IntegrationClient<TInput = unknown, TOutput = unknown> {
  readonly name: string;
  /** Pushes a normalized person record to the external system. */
  pushPerson(input: TInput): Promise<TOutput>;
  /** Pulls a person record from the external system (implemented per provider). */
  pullPerson?(externalId: string): Promise<TOutput>;
  /** Reports whether the integration is configured (credentials present). */
  isConfigured(): boolean;
}

export interface PersonSyncPayload {
  firstName: string;
  lastName: string;
  email?: string;
  role?: string;
  team?: string;
  group?: string;
  category?: string;
  bio?: string;
  linkedinUrl?: string;
  photoUrl?: string;
}

export type AutomationPlatform = 'n8n' | 'zapier' | 'pabbly' | 'integrately';