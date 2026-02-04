import { drizzle } from 'drizzle-orm/neon-http';
import { migrate } from 'drizzle-orm/neon-http/migrator';
import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not set');
}

async function runMigrations() {
  console.log('Running migrations...');

  const sql = neon(process.env.DATABASE_URL!) as any;
  const database = drizzle(sql);

  await migrate(database, {
    migrationsFolder: path.resolve(__dirname, '../migrations')
  });

  console.log('Migrations completed successfully');
  process.exit(0);
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
