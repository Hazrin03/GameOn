import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const testConnection = async (host: string, port: number) => {
  console.log(`Testing connection to ${host}:${port}...`);
  const pool = new Pool({
    host,
    port,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ssl: { rejectUnauthorized: false }
  });

  try {
    const result = await pool.query('SELECT NOW()');
    console.log(`✅ Success for ${host}:${port}:`, result.rows[0]);
    return true;
  } catch (err) {
    console.error(`❌ Failed for ${host}:${port}:`, (err as Error).message);
    return false;
  } finally {
    await pool.end();
  }
};

async function run() {
  const projectRef = 'ubvaqzzeaukorakzexuo';
  const domain = `db.${projectRef}.supabase.co`;
  const ip = '52.77.146.31';

  await testConnection(ip, 6543);
  await testConnection(domain, 6543);
  await testConnection(domain, 5432);
}

run();
