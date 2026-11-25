// Shim for iconv-lite/lib/streams on Cloudflare Workers.
// esbuild tree-shakes this module to an empty body, causing
// require_streams()(iconv) to fail because {} is not a function.
// This shim provides a safe no-op: it sets supportsStreams = false
// so raw-body/iconv-lite falls back to non-stream processing.
module.exports = function (iconv) {
  iconv.supportsStreams = false;
};
