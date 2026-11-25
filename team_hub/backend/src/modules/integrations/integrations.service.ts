import { AppError, ErrorCodes } from '../../shared/errors/index.js';
import type { IntegrationClient, PersonSyncPayload } from '../integrations/integrations.types.js';

/**
 * Stub adapter for an external system. Concrete implementations throw
 * INTEGRATION_NOT_CONFIGURED until the provider's API details and
 * credentials are supplied (see the production specification, section 17).
 */
export function createStubClient(name: string): IntegrationClient {
  return {
    name,
    async pushPerson(input: PersonSyncPayload) {
      throw new AppError(
        `Integration "${name}" is not configured. Provide its API endpoint and credentials to enable it.`,
        500,
        ErrorCodes.INTEGRATION_NOT_CONFIGURED,
        { details: input },
      );
    },
    isConfigured() {
      return false;
    },
  };
}