/**
 * Cloudflare Workers entry point for BM TeamHub.
 *
 * Bridges Express to the Workers fetch API and handles Cron Triggers
 * for the alumni-transition job and outbound-webhook retry sweep.
 */
import { Readable, Writable } from 'node:stream';
import { Buffer } from 'node:buffer';
import type { Express } from 'express';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface Env {
  DB: D1Database;
  MEDIA_BUCKET: R2Bucket;
  [key: string]: string | D1Database | R2Bucket;
}

/* ------------------------------------------------------------------ */
/*  Express ↔ Workers bridge                                           */
/* ------------------------------------------------------------------ */

/** Seed process.env from wrangler's env binding so getEnv() works. */
function seedEnv(env: Env): void {
  for (const [key, value] of Object.entries(env)) {
    if (typeof value === 'string' && value !== '') {
      process.env[key] = value;
    }
  }
}

/**
 * Converts a Web API Request → Express → Web API Response.
 *
 * Creates mock IncomingMessage / ServerResponse objects backed by
 * node:stream Readable / Writable so Express middleware that touches
 * req.socket, res.write, etc. keeps working.
 */
async function bridgeRequest(request: Request, env: Env): Promise<Response> {
  seedEnv(env);

  try {
    const [{ createApp }, { createDbClient }] = await Promise.all([
      import('./app.js'),
      import('./database/client.js'),
    ]);

    const handle = createDbClient({ d1: env.DB });
const { ensureBootstrapAdmin } = await import('./database/bootstrap-admin.js');

await ensureBootstrapAdmin(handle.db);

   const app: Express = createApp(handle.db, {
  skipBodyParser: true,
  skipLocalStatic: true,
skipBootstrapAdmin: true,
  mediaBucket: env.MEDIA_BUCKET,
});

  const url = new URL(request.url);

  // Collect request body (skip for GET / HEAD)
  let bodyBuffer: ArrayBuffer | undefined;
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    bodyBuffer = await request.arrayBuffer();
  }

  // Build headers object
  const reqHeaders: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    reqHeaders[key] = value;
  });

  return new Promise<Response>((resolve) => {
    // ---- mock IncomingMessage -------------------------------------------
    const readable = new Readable({ read() {} });
    const req = readable as any;

    req.url = url.pathname + url.search;
    req.method = request.method;
    req.headers = reqHeaders;
    req.httpVersion = '1.1';
    req.httpVersionMajor = 1;
    req.httpVersionMinor = 1;
    req.complete = false;
    req.socket = { remoteAddress: '127.0.0.1', encrypted: url.protocol === 'https:' };
    req.connection = req.socket;

    // Feed body into the readable stream
    if (bodyBuffer && bodyBuffer.byteLength > 0) {
      readable.push(Buffer.from(bodyBuffer));
    }
    readable.push(null);
    req.complete = true;

    // Pre-parse body so body-parser middleware is skipped entirely.
    // This avoids iconv-lite/stream dependency issues in the esbuild bundle.
    // NOTE: Use TextDecoder, not Buffer.toString — the node:buffer polyfill in
    // Workers strips double-quote characters from the ArrayBuffer.
    if (bodyBuffer && bodyBuffer.byteLength > 0) {
      const ct = (reqHeaders['content-type'] || '').toLowerCase();
      if (ct.includes('application/json')) {
        try {
          const text = new TextDecoder('utf-8').decode(bodyBuffer);
          req.body = JSON.parse(text);
          (req as any).rawBody = Buffer.from(bodyBuffer);
        } catch {
          req.body = {};
        }
      } else if (ct.includes('application/x-www-form-urlencoded')) {
        const text = new TextDecoder('utf-8').decode(bodyBuffer);
        const params = new URLSearchParams(text);
        req.body = Object.fromEntries(params.entries());

} else if (ct.includes('multipart/form-data')) {
  // Leave multipart data in the readable stream.
  // Multer will parse the file and form fields.
  req.body = undefined;
} else {
  req.body = Buffer.from(bodyBuffer);
}

if (!ct.includes('multipart/form-data')) {
  req._body = true;
}
    }

    // ---- mock ServerResponse --------------------------------------------
    let statusCode = 200;
    const resHeaders: Record<string, string> = {};
    const chunks: Buffer[] = [];

    const writable = new Writable({
      write(chunk: any, _enc: BufferEncoding, cb) {
        chunks.push(Buffer.from(chunk));
        cb();
      },
    });
    const res = writable as any;

    Object.defineProperty(res, 'statusCode', {
      get() { return statusCode; },
      set(v: number) { statusCode = v; },
      enumerable: true,
    });

    res.setHeader = (name: string, value: string) => { resHeaders[name.toLowerCase()] = value; };
    res.getHeader = (name: string) => resHeaders[name.toLowerCase()];
    res.removeHeader = (name: string) => { delete resHeaders[name.toLowerCase()]; };
    res.writeHead = (status: number, headers?: Record<string, string>) => {
      statusCode = status;
      if (headers) {
        for (const [k, v] of Object.entries(headers)) {
          resHeaders[k.toLowerCase()] = v;
        }
      }
    };
    res.write = (chunk: any) => { chunks.push(Buffer.from(chunk)); return true; };
    res.end = (data?: any) => {
      if (data) chunks.push(Buffer.from(data));
      const body = Buffer.concat(chunks);
      resolve(
        new Response(body, {
          status: statusCode,
          headers: resHeaders,
        }),
      );
    };
    res.flushHeaders = () => {};
    res.getHeaderNames = () => Object.keys(resHeaders);

    // ---- pipe through Express -------------------------------------------
    // Express exposes handle() at runtime but the type definitions don't declare it.
    (app as any).handle(req, res, () => {
      if (!res.writableEnded) {
        res.statusCode = 404;
        res.end('Not Found');
      }
    });
  });
} catch (err) {
  console.error('[worker] bridgeRequest failed:', err);

  return new Response(
    JSON.stringify({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An internal server error occurred.',
      },
    }),
    {
      status: 500,
      headers: {
        'Content-Type': 'application/json',
      },
    }
  );
}
}
/* ------------------------------------------------------------------ */
/*  Cron trigger handler                                               */
/* ------------------------------------------------------------------ */

async function handleCron(event: ScheduledEvent, env: Env): Promise<void> {
  seedEnv(env);

  const { createDbClient } = await import('./database/client.js');
  const handle = createDbClient({ d1: env.DB });

  if (event.cron === '0 3 * * *') {
    const [{ createPeopleService }, { createAuditLogger }, { createPersonEventEmitter }, { runAlumniTransition }] =
      await Promise.all([
        import('./modules/people/people.service.js'),
        import('./shared/utils/audit.js'),
        import('./modules/webhooks/outbound.service.js'),
        import('./jobs/alumni-transition.job.js'),
      ]);

    const peopleService = createPeopleService(
      handle.db,
      createAuditLogger(handle.db),
      createPersonEventEmitter(handle.db),
    );
    const result = await runAlumniTransition(handle.db, peopleService);
    console.log('[cron] Alumni transition:', result);
  }

  if (event.cron === '*/1 * * * *') {
    const { createOutboundWebhookService } = await import('./modules/webhooks/outbound.service.js');
    const service = createOutboundWebhookService(handle.db);
    await service.processDueDeliveries();
    console.log('[cron] Outbound webhook retry sweep completed');
  }
}

/* ------------------------------------------------------------------ */
/*  Worker entry point                                                 */
/* ------------------------------------------------------------------ */

export default {
  async fetch(
  request: Request,
  env: Env,
  _ctx: ExecutionContext,
): Promise<Response> {
  const url = new URL(request.url);
  const prefix = '/api/v1/media/files/';

  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    url.pathname.startsWith(prefix)
  ) {
    const key = url.pathname.slice(prefix.length);

    // Only allow filenames generated by our upload service.
    if (!/^\d+-[0-9a-f-]{36}\.(jpg|jpeg|png|webp|gif|avif)$/i.test(key)) {
      return new Response('Invalid image key', { status: 400 });
    }

    if (!env.MEDIA_BUCKET) {
      return new Response('Image storage unavailable', { status: 503 });
    }

    const object = await env.MEDIA_BUCKET.get(key);

    if (!object) {
      return new Response('Image not found', { status: 404 });
    }

    const headers = new Headers();
    object.writeHttpMetadata(headers);
    headers.set('Content-Type', object.httpMetadata?.contentType || 'application/octet-stream');
    headers.set('Cache-Control', 'public, max-age=86400');
    headers.set('Cross-Origin-Resource-Policy', 'cross-origin');
    headers.set('X-Content-Type-Options', 'nosniff');

    return new Response(
      request.method === 'HEAD' ? null : object.body,
      { status: 200, headers },
    );
  }

  return bridgeRequest(request, env);
},
  async scheduled(
    event: ScheduledEvent,
    env: Env,
    _ctx: ExecutionContext,
  ): Promise<void> {
    await handleCron(event, env);
  },
};