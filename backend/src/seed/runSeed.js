require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const { seedCatalog } = require('./seedData');

async function main() {
  const force = process.argv.includes('--force');
  try {
    await connectDB();
    const result = await seedCatalog({ force });
    console.log('[Seed] Complete:', result);
    await disconnectDB();
    process.exit(0);
  } catch (err) {
    console.error('[Seed] Failed:', err);
    await disconnectDB();
    process.exit(1);
  }
}

main();

