import 'dotenv/config';
import mysql from 'mysql2/promise';

/**
 * Final verification spec sections 3-4: full structural parity between
 * bm_teamhub (real) and bm_teamhub_tests (test). Inspection only - no
 * data is read, written, or modified in either database beyond
 * information_schema / journal metadata.
 */

const base = {
  host: process.env.DB_HOST ?? '127.0.0.1',
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
};

const realName = process.env.DB_NAME ?? 'bm_teamhub';
const testName = process.env.DB_TEST_NAME ?? 'bm_teamhub_tests';

async function snapshot(dbName) {
  const conn = await mysql.createConnection({ ...base, database: dbName });

  const [tables] = await conn.query(
    `SELECT TABLE_NAME FROM information_schema.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME`,
    [dbName],
  );
  const tableNames = tables.map((t) => t.TABLE_NAME).filter((n) => !n.startsWith('__'));

  const columns = {};
  for (const table of tableNames) {
    const [rows] = await conn.query(
      `SELECT COLUMN_NAME, COLUMN_TYPE, IS_NULLABLE, COLUMN_DEFAULT, EXTRA
       FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
       ORDER BY ORDINAL_POSITION`,
      [dbName, table],
    );
    columns[table] = rows;
  }

  const indexes = {};
  for (const table of tableNames) {
    const [rows] = await conn.query(
      `SELECT INDEX_NAME, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS cols,
              MAX(NON_UNIQUE) AS non_unique
       FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ?
       GROUP BY INDEX_NAME ORDER BY INDEX_NAME`,
      [dbName, table],
    );
    indexes[table] = rows;
  }

  const fks = {};
  for (const table of tableNames) {
    const [rows] = await conn.query(
      `SELECT CONSTRAINT_NAME FROM information_schema.TABLE_CONSTRAINTS
       WHERE CONSTRAINT_SCHEMA = ? AND TABLE_NAME = ? AND CONSTRAINT_TYPE = 'FOREIGN KEY'
       ORDER BY CONSTRAINT_NAME`,
      [dbName, table],
    );
    fks[table] = rows;
  }

  let migrations = null;
  try {
    const [rows] = await conn.query(
      'SELECT hash FROM __drizzle_migrations ORDER BY id',
    );
    migrations = rows.map((r) => r.hash);
  } catch {
    migrations = null;
  }

  await conn.end();
  return { dbName, tableNames: tableNames.sort(), columns, indexes, fks, migrations };
}

const real = await snapshot(realName);
const test = await snapshot(testName);

let pass = true;

// Tables
const realTables = JSON.stringify(real.tableNames);
const testTables = JSON.stringify(test.tableNames);
console.log(`Tables: ${real.tableNames.length} vs ${test.tableNames.length}`);
if (realTables !== testTables) {
  pass = false;
  console.error('TABLE MISMATCH:\n real:', realTables, '\n test:', testTables);
}

// Columns / indexes / FKs per table
for (const table of real.tableNames) {
  for (const [label, key] of [
    ['columns', 'columns'],
    ['indexes', 'indexes'],
    ['foreignKeys', 'fks'],
  ]) {
    const r = JSON.stringify(real[key][table] ?? null);
    const s = JSON.stringify(test[key][table] ?? null);
    if (r !== s) {
      pass = false;
      console.error(`${label.toUpperCase()} MISMATCH on ${table}:\n real: ${r}\n test: ${s}`);
    }
  }
}
if (pass) console.log('Columns/indexes/FKs identical across all tables.');

// Migration history (hash sequence must match; counts equal)
if (!real.migrations || !test.migrations) {
  pass = false;
  console.error('MIGRATION JOURNAL missing in one database');
} else if (JSON.stringify(real.migrations) !== JSON.stringify(test.migrations)) {
  pass = false;
  console.error(
    `MIGRATION MISMATCH: real has ${real.migrations.length} entries, test has ${test.migrations.length}`,
  );
} else {
  console.log(
    `Migration journals identical: ${real.migrations.length} migrations applied in both.`,
  );
}

console.log(pass ? '\nSCHEMA PARITY: PASS' : '\nSCHEMA PARITY: FAIL');
process.exit(pass ? 0 : 1);
