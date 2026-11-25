import { createApp } from './app.js';
import { getEnv } from './config/env.js';
import { getBootstrapWarnings } from './config/bootstrap-check.js';
import { createDbClient, type DbHandle } from './database/client.js';
import { getLogger } from './shared/utils/logger.js';
import { createAuditLogger } from './shared/utils/audit.js';
import { createPeopleService } from './modules/people/people.service.js';
import {
  createPersonEventEmitter,
  startOutboundRetryLoop,
} from './modules/webhooks/outbound.service.js';
import { startAlumniJob } from './jobs/alumni-transition.job.js';

const logger = getLogger();

async function main(): Promise<void> {
  const env = getEnv();
  for (const warning of getBootstrapWarnings(env)) {
    logger.warn({ warning }, 'Bootstrap secret uses a development default');
  }
  const handle: DbHandle = createDbClient();
  const app = createApp(handle.db);
  startOutboundRetryLoop(handle.db);
  startAlumniJob(
    handle.db,
    createPeopleService(handle.db, createAuditLogger(handle.db), createPersonEventEmitter(handle.db)),
  );

  const server = app.listen(env.PORT, () => {
    logger.info(
      { port: env.PORT, env: env.NODE_ENV, db: env.NODE_ENV === 'test' ? env.DB_TEST_NAME : env.DB_NAME },
      'BM TeamHub API started',
    );
  });

  server.on('error', (error) => {
    logger.fatal({ err: error }, 'Server failed to start');
    process.exit(1);
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down BM TeamHub API');
    server.close(async () => {
      handle.sqlite.close();
      process.exit(0);
    });
    // Safety: force-exit if close hangs.
    setTimeout(() => process.exit(0), 5000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  logger.fatal({ err: error }, 'BM TeamHub API failed to start');
  process.exit(1);
});