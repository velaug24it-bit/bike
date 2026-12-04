const mongoose = require('mongoose');

let memoryServer = null;

/**
 * Connect to MongoDB Atlas (or an explicit in-memory server for local testing when USE_IN_MEMORY_DB=true).
 */
async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = process.env.MONGODB_URI;

  if (process.env.USE_IN_MEMORY_DB === 'true' || !uri || uri.includes('<username>')) {
    if (process.env.NODE_ENV === 'production' && uri && !uri.includes('<username>')) {
      // Production should always use the real MONGODB_URI
    } else {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      console.warn('[DB] Running with local in-memory MongoDB instance (USE_IN_MEMORY_DB=true or placeholder URI).');
    }
  }

  const conn = await mongoose.connect(uri, {
    autoIndex: true,
  });

  console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
  return conn.connection;
}

async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}

module.exports = { connectDB, disconnectDB };

