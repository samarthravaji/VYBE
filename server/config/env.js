const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

/**
 * Validated runtime configuration loaded from environment variables.
 */
const env = {
  port: parseInt(process.env.PORT || "5005", 10),
  nodeEnv: process.env.NODE_ENV || "development",
  mongodbUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/vybe_coep",
  jwtSecret: process.env.JWT_SECRET || "vybe_coep_dev_secret_change_in_production_2026",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  corsOrigin: process.env.CORS_ORIGIN || "*",
  coreSeedPasscode: process.env.CORE_SEED_PASSCODE || "vybe@26",
};

module.exports = env;
