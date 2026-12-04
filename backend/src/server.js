require('dotenv').config();
const { connectDB } = require('./config/db');
const { seedCatalog } = require('./seed/seedData');
const { createApp } = require('./app');

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await connectDB();
    await seedCatalog({ force: false });

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`[Server] New India Motors API listening on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('[Server] Startup failed:', error);
    process.exit(1);
  }
}

startServer();

