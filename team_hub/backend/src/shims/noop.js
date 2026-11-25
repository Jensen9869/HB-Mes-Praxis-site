// Shim for better-sqlite3 on Cloudflare Workers.
// This module is aliased in wrangler.toml so esbuild resolves it instead of the real package.
// The code path that uses better-sqlite3 never executes when D1 is configured.
// Must export a constructor since drizzle-orm does `new Database(...)`.
function noopConstructor() {
  return {
    pragma: function() { return this; },
    prepare: function() { return { run: noop, get: noop, all: function() { return []; }, bind: function() { return this; } }; },
    exec: function() { return this; },
    close: function() {},
    transaction: function(fn) { return fn(); },
  };
}
function noop() {}
module.exports = noopConstructor;
module.exports.default = noopConstructor;
module.exports.Database = noopConstructor;
