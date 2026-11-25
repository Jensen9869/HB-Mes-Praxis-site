// Shim for body-parser on Cloudflare Workers.
// Express eagerly requires body-parser at module load time (express.json = bodyParser.json).
// The real body-parser depends on iconv-lite which breaks in esbuild bundles.
// This shim exports no-op middleware that calls next() — safe since the worker bridge
// pre-parses request bodies and skipBodyParser prevents Express from using these.
module.exports = function passthrough() {
  return function (_req, _res, next) { next(); };
};
module.exports.json = function passthrough() {
  return function (_req, _res, next) { next(); };
};
module.exports.urlencoded = function passthrough() {
  return function (_req, _res, next) { next(); };
};
module.exports.raw = function passthrough() {
  return function (_req, _res, next) { next(); };
};
module.exports.text = function passthrough() {
  return function (_req, _res, next) { next(); };
};
