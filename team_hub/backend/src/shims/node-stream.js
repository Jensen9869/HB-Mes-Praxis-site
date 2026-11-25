// Shim for node:stream on Cloudflare Workers
// Re-exports from the built-in stream module available via nodejs_compat.
export * from 'node:stream';
export { default } from 'node:stream';
