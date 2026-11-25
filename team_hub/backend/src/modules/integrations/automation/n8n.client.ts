import { createStubClient } from '../integrations.service.js';
import type { IntegrationClient } from '../integrations.types.js';

export function createN8nClient(): IntegrationClient {
  return createStubClient('n8n');
}