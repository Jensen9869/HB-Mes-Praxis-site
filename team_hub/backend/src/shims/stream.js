// CJS-compatible shim for the "stream" bare specifier on Cloudflare Workers.
// Consumers (iconv-lite, send, express, nodemailer) use require('stream').
const nodeStream = require('node:stream');
module.exports = nodeStream;
module.exports.default = nodeStream;
