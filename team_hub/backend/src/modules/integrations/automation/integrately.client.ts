import { createStubClient } from '../integrations.service.js';
import type { IntegrationClient } from '../integrations.types.js';

export function createIntegratelyClient(): IntegrationClient {
  return createStubClient('integrately');
}