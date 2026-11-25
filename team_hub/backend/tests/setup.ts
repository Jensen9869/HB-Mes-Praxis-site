/**
 * Runs before any test file loads. Forces the backend into test mode so the
 * database config resolves to bm_teamhub_tests.
 */
process.env.NODE_ENV = 'test';