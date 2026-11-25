import cron from 'node-cron';
import type { DbClient } from '../database/client.js';
import { getEnv } from '../config/env.js';
import { getLogger } from '../shared/utils/logger.js';
import { createPeopleRepository } from '../modules/people/people.repository.js';
import type { PeopleService } from '../modules/people/people.service.js';

const logger = getLogger();

export interface AlumniJobResult {
  evaluated: number;
  transitioned: number;
}

/**
 * Automatic member-lifecycle sweep (spec section 28).
 *
 * Finds engagements whose expected end date has passed with no recorded
 * completion (a completion date is continuation evidence from the explicit
 * continues_with_bm path or an admin) and transitions them to Alumni via
 * the idempotent lifecycle service. Safe to run repeatedly: already
 * transitioned people are never candidates again.
 */
export async function runAlumniTransition(
  db: DbClient,
  peopleService: PeopleService,
  now: string = new Date().toISOString(),
): Promise<AlumniJobResult> {
  const repo = createPeopleRepository(db);
  const candidates = await repo.findAlumniTransitionCandidates(now);
  let transitioned = 0;
  for (const person of candidates) {
    await peopleService.completeEngagement(
      person.id,
      { continues_with_bm: false },
      'scheduler:alumni-transition',
    );
    transitioned += 1;
  }
  logger.info(
    { evaluated: candidates.length, transitioned },
    'Alumni transition job completed',
  );
  return { evaluated: candidates.length, transitioned };
}

/**
 * Registers the scheduled job when ALUMNI_JOB_ENABLED=true. Never runs in
 * test mode and is a no-op by default so local development stays quiet.
 */
export function startAlumniJob(db: DbClient, peopleService: PeopleService): void {
  const env = getEnv();
  if (!env.ALUMNI_JOB_ENABLED) {
    logger.info('Alumni transition job disabled (ALUMNI_JOB_ENABLED=false)');
    return;
  }
  if (!cron.validate(env.ALUMNI_JOB_SCHEDULE)) {
    throw new Error(
      `Invalid ALUMNI_JOB_SCHEDULE "${env.ALUMNI_JOB_SCHEDULE}" - expected a cron expression.`,
    );
  }
  cron.schedule(env.ALUMNI_JOB_SCHEDULE, () => {
    runAlumniTransition(db, peopleService).catch((error) => {
      // A failed sweep must never crash the server; it retries next tick.
      logger.error({ err: error }, 'Alumni transition job failed');
    });
  });
  logger.info(
    { schedule: env.ALUMNI_JOB_SCHEDULE },
    'Alumni transition job scheduled',
  );
}
