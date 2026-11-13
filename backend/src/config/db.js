const mongoose = require("mongoose");

let memoryServer = null;

const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (mongoUri) {
    try {
      console.log(`[Database] Connecting to MongoDB at ${mongoUri.replace(/:([^:@]{1,})@/, ":****@")}...`);
      await mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 4000,
      });
      console.log("[Database] Connected successfully to external MongoDB.");
      return;
    } catch (err) {
      console.warn(`[Database] Could not connect to external MongoDB: ${err.message}.`);
      console.warn("[Database] Falling back to in-memory MongoDB for independent development/testing...");
    }
  }

  try {
    const { MongoMemoryServer } = require("mongodb-memory-server");
    memoryServer = await MongoMemoryServer.create();
    const uri = memoryServer.getUri();
    await mongoose.connect(uri);
    console.log(`[Database] Connected to in-memory MongoDB instance: ${uri}`);
  } catch (err) {
    console.error("[Database] Critical: Failed to start MongoDB in-memory server:", err);
    throw err;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
  }
};

module.exports = { connectDB, disconnectDB };
