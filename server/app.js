const path = require("path");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const mongoose = require("mongoose");
const env = require("./config/env");
const authRoutes = require("./routes/authRoutes");
const clubRoutes = require("./routes/clubRoutes");
const memberRoutes = require("./routes/memberRoutes");
const { notFoundHandler, errorHandler } = require("./middleware/errorHandler");

/**
 * Creates and configures the Express application without binding a network port.
 * Exported separately so integration tests can invoke it directly.
 */
function createApp() {
  const app = express();

  app.use(
    helmet({
      contentSecurityPolicy: false,
    })
  );

  const corsOptions =
    env.corsOrigin === "*"
      ? { origin: true, credentials: true }
      : {
          origin: env.corsOrigin.split(",").map((s) => s.trim()),
          credentials: true,
        };
  app.use(cors(corsOptions));
  app.use(express.json({ limit: "256kb" }));

  // Healthcheck endpoint reporting MongoDB connection state
  app.get("/api/health", (_req, res) => {
    const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];
    const readyState = mongoose.connection.readyState;
    res.json({
      status: "ok",
      service: "vybe-coep-backend",
      database: dbStates[readyState] || "unknown",
      timestamp: new Date().toISOString(),
    });
  });

  // REST API routes
  app.use("/api/auth", authRoutes);
  app.use("/api/club", clubRoutes);
  app.use("/api/members", memberRoutes);

  // Unknown /api/* routes return JSON 404 before static fallbacks
  app.use("/api", notFoundHandler);

  // Serve both static frontends from the same origin
  const rootDir = path.resolve(__dirname, "..");
  app.use("/portal", express.static(path.join(rootDir, "vybe-member-login")));
  app.use("/", express.static(path.join(rootDir, "vybe-coep")));

  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
