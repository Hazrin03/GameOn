import { initDatabase } from '../db/connection';

async function run() {
  console.log('🚀 Running local database initialization...');
  try {
    await initDatabase();
    console.log('✅ Local database initialized successfully');
  } catch (err) {
    console.error('❌ Local initialization failed:', err);
  } finally {
    process.exit();
  }
}

run();