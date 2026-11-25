// Shim for pino-http on Cloudflare Workers.
// Returns a no-op Express middleware (just calls next()).
function noopMiddleware(req, res, next) { next(); }
module.exports = noopMiddleware;
module.exports.default = noopMiddleware;
module.exports.pinoHttp = noopMiddleware;
