// CJS shim for the "stream" bare specifier on Cloudflare Workers.
// .cjs extension ensures esbuild treats this as CommonJS.
// Consumers (iconv-lite, send, express, nodemailer) use require('stream').
var ns = require('node:stream');
module.exports = ns;
module.exports.Stream = ns.Stream;
module.exports.Readable = ns.Readable;
module.exports.Writable = ns.Writable;
module.exports.Transform = ns.Transform;
module.exports.PassThrough = ns.PassThrough;
module.exports.Duplex = ns.Duplex;
module.exports.pipeline = ns.pipeline;
module.exports.finished = ns.finished;
