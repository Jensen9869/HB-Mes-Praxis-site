import { createStubClient } from '../integrations.service.js';
import type { IntegrationClient } from '../integrations.types.js';

export function createHrClient(): IntegrationClient {
  return createStubClient('hr');
}