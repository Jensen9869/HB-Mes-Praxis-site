import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

const databaseUrl =
  process.env.DATABASE_URL?.replace('file:', '') ??
  `./data/${process.env.NODE_ENV === 'test' ? 'teamhub-tests.db' : 'teamhub.db'}`;

export default defineConfig({
  schema: './src/database/schema/index.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: databaseUrl,
  },
  strict: true,
  verbose: true,
});
