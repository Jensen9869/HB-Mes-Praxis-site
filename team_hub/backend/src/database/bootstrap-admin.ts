import { eq } from 'drizzle-orm';
import type { DbClient } from './client.js';
import { adminUsers } from './schema/index.js';
import { getEnv } from '../config/env.js';
import { hashPassword } from '../shared/utils/password.js';
import { getLogger } from '../shared/utils/logger.js';

const logger = getLogger();

/**
 * Ensures the environment-configured primary administrator (ADMIN_EMAIL /
 * ADMIN_PASSWORD) exists in the admin_users table.
 *
 * This keeps the historical single-admin flow working while the system is
 * migrated to DB-backed administrator accounts. The bootstrap admin is
 * created with a hashed password and is NOT flagged to change password, so
 * existing logins keep working.
 */
export async function ensureBootstrapAdmin(db: DbClient): Promise<void> {
  try {
    const env = getEnv();
    const email = env.ADMIN_EMAIL.toLowerCase();
    const existing = await db
      .select({ id: adminUsers.id })
      .from(adminUsers)
      .where(eq(adminUsers.email, email))
      .limit(1);

    if (existing[0]) {
      return;
    }

    const passwordHash = await hashPassword(env.ADMIN_PASSWORD);
    await db.insert(adminUsers).values({
      firstName: 'BM',
      lastName: 'Administrator',
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
      mustChangePassword: false,
    });
    logger.info({ email }, 'Bootstrapped primary administrator account');
  } catch (error) {
    // Seeding must never prevent the API from starting.
    logger.error({ err: error }, 'Failed to bootstrap primary administrator');
  }
}