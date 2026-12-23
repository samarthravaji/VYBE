const env = require("./config/env");
const { connectDB } = require("./config/db");
const { createApp } = require("./app");
const { seedDatabase } = require("./seed");

async function startServer() {
  try {
    await connectDB(env.mongodbUri);
    console.log(`Connected to MongoDB (${env.mongodbUri})`);

    // Ensure baseline club data and core accounts exist in MongoDB
    await seedDatabase();

    const app = createApp();
    app.listen(env.port, () => {
      console.log(`VYBE COEP server listening at http://localhost:${env.port}`);
      console.log(`- Club website:   http://localhost:${env.port}/`);
      console.log(`- Member portal:  http://localhost:${env.port}/portal/`);
      console.log(`- Health check:   http://localhost:${env.port}/api/health`);
    });
  } catch (err) {
    console.error("Failed to start VYBE backend:", err.message);
    process.exit(1);
  }
}

startServer();
