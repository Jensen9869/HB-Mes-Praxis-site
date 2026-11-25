import { afterEach, describe, expect, it, vi } from 'vitest';

/**
 * Scheduler gating (production spec section 28): the alumni job only
 * registers with node-cron when ALUMNI_JOB_ENABLED=true and the schedule is
 * a valid cron expression. Disabled by default so local dev and tests stay
 * quiet.
 */

vi.mock('node-cron', () => ({
  default: {
    validate: vi.fn(() => true),
    schedule: vi.fn(),
  },
}));

const mockGetEnv = vi.fn();

vi.mock('../../../src/config/env.js', () => ({
  getEnv: (...args: unknown[]) => mockGetEnv(...args),
}));

vi.mock('../../../src/shared/utils/logger.js', () => ({
  getLogger: () => ({
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
    debug: vi.fn(),
  }),
}));

afterEach(() => {
  vi.clearAllMocks();
});

describe('startAlumniJob scheduling gate', () => {
  it('does nothing when ALUMNI_JOB_ENABLED is false (the default)', async () => {
    mockGetEnv.mockReturnValue({ ALUMNI_JOB_ENABLED: false });
    const cron = (await import('node-cron')).default;
    const { startAlumniJob } = await import(
      '../../../src/jobs/alumni-transition.job.js'
    );
    const db = {} as never;
    const service = {} as never;
    expect(() => startAlumniJob(db, service)).not.toThrow();
    expect(cron.schedule).not.toHaveBeenCalled();
  });

  it('registers the cron schedule when enabled with a valid expression', async () => {
    mockGetEnv.mockReturnValue({
      ALUMNI_JOB_ENABLED: true,
      ALUMNI_JOB_SCHEDULE: '0 3 * * *',
    });
    const cron = (await import('node-cron')).default;
    const schedule = cron.schedule as ReturnType<typeof vi.fn>;
    const { startAlumniJob } = await import(
      '../../../src/jobs/alumni-transition.job.js'
    );
    startAlumniJob({} as never, {} as never);
    expect(schedule).toHaveBeenCalledTimes(1);
    expect(schedule.mock.calls[0]![0]).toBe('0 3 * * *');
  });

  it('rejects an invalid cron expression instead of silently mis-scheduling', async () => {
    mockGetEnv.mockReturnValue({
      ALUMNI_JOB_ENABLED: true,
      ALUMNI_JOB_SCHEDULE: 'not-a-cron',
    });
    const cron = (await import('node-cron')).default;
    const validate = cron.validate as ReturnType<typeof vi.fn>;
    validate.mockReturnValue(false);
    const { startAlumniJob } = await import(
      '../../../src/jobs/alumni-transition.job.js'
    );
    expect(() => startAlumniJob({} as never, {} as never)).toThrow(
      /Invalid ALUMNI_JOB_SCHEDULE/,
    );
  });
});
