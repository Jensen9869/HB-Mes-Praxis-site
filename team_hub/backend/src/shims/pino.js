// Shim for pino on Cloudflare Workers.
// Pino depends on sonic-boom which needs node:fs, and its internal
// symbol-based prototyping breaks in esbuild CJS bundles.
// This exports a no-op logger factory with stdTimeFunctions for compatibility.
function noop() {}
function createNoopLogger() {
  return { info: noop, warn: noop, error: noop, debug: noop, trace: noop, fatal: noop, child: function() { return createNoopLogger(); } };
}
var pinoFn = createNoopLogger;
pinoFn.stdTimeFunctions = {
  isoTime: function() { return '"time":"' + new Date().toISOString() + '"'; }
};
module.exports = pinoFn;
module.exports.default = pinoFn;
module.exports.pino = pinoFn;
