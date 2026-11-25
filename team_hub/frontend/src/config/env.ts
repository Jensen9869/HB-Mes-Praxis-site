/**
 * BM TeamHub Centralized Environment Configuration
 *
 * Switching between Mock Adapter and Real Production Backend:
 * - Default: VITE_USE_MOCK_API="false" (uses real backend)
 * - For local mock testing only: Set VITE_USE_MOCK_API="true"
 * - Production: Set VITE_API_BASE_URL="https://api.yourdomain.com/api/v1"
 */

// Safely access environment variables across both browser (Vite) and Node.js (testing/server)
const metaEnv: Record<string, unknown> =
  typeof import.meta !== 'undefined' && (import.meta as { env?: Record<string, unknown> }).env
    ? (import.meta as { env: Record<string, unknown> }).env
    : (typeof process !== 'undefined' && process.env ? (process.env as Record<string, unknown>) : {});

const getEnvBool = (val: unknown, defaultVal: boolean): boolean => {
  if (val === undefined || val === null || val === '') return defaultVal;
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val !== 0;
  if (typeof val === 'string') {
    const s = val.toLowerCase().trim();
    return s === 'true' || s === '1' || s === 'yes';
  }
  return defaultVal;
};

const isMock = getEnvBool(metaEnv.VITE_USE_MOCK_API, false);

export const env = {
  // Base URL for HTTP backend API requests
  API_BASE_URL: (typeof metaEnv.VITE_API_BASE_URL === 'string' ? metaEnv.VITE_API_BASE_URL : '') || '/api/v1',

  // Master switch for Mock Adapter vs Real HTTP Backend
  USE_MOCK_API: isMock,

  // Latency simulation for realistic async UI state transitions in development
  ENABLE_LATENCY_SIMULATION: getEnvBool(metaEnv.VITE_ENABLE_LATENCY_SIMULATION, false),

  // Production and build mode indicators
  IS_PROD: getEnvBool(metaEnv.PROD, false),
  IS_DEV: getEnvBool(metaEnv.DEV, true),

  // Application branding metadata
  APP_NAME: 'BM TeamHub',
};
