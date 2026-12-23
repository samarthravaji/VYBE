const mongoose = require("mongoose");
const env = require("./env");

/**
 * Connects to MongoDB using Mongoose with clean lifecycle logging.
 * @param {string} [uri] Optional override URI (useful for tests or scripts).
 * @returns {Promise<typeof mongoose>}
 */
async function connectDB(uri = env.mongodbUri) {
  if (!uri) {
    throw new Error("MONGODB_URI is not defined. Check your .env file.");
  }

  if (/:<[^>]+>@/.test(uri)) {
    throw new Error(
      "MONGODB_URI has angle brackets (<...>) in the password slot. Replace the entire <...> placeholder in .env with your actual MongoDB Atlas password (no < > brackets)."
    );
  }

  mongoose.set("strictQuery", true);
  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });

  return conn;
}

/**
 * Closes the active Mongoose connection cleanly.
 * @returns {Promise<void>}
 */
async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

module.exports = { connectDB, disconnectDB };
