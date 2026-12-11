import "dotenv/config";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import adminRoutes from "./src/routes/adminRoutes.js";
import authRoutes from "./src/routes/authRoutes.js";
import medicineRoutes from "./src/routes/medicineRoutes.js";
import pharmacyRoutes from "./src/routes/pharmacyRoutes.js";
import { loadConfig } from "./src/config/env.js";
import { connectDB } from "./src/config/db.js";
import { errorHandler } from "./src/middleware/errorHandler.js";
import { notFound } from "./src/middleware/notFound.js";

const config = loadConfig();
const app = express();

app.use(helmet());
app.use(cors({ origin: config.clientOrigins }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false, limit: "1mb" }));
app.use(morgan(config.nodeEnv === "production" ? "combined" : "dev"));

app.get("/api/health", (_request, response) => {
  response.json({
    success: true,
    data: {
      status: "ok",
      service: "MediFind API",
      database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    },
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/pharmacies", pharmacyRoutes);
app.use("/api/admin", adminRoutes);
app.use(notFound);
app.use(errorHandler);

let httpServer;

async function startServer() {
  await connectDB(config.mongoUri);
  httpServer = await new Promise((resolve, reject) => {
    const server = app.listen(config.port, () => {
      server.removeListener("error", reject);
      resolve(server);
    });
    server.once("error", reject);
  });

  console.log(`MediFind API listening on http://localhost:${config.port}`);
}

async function shutdown(signal) {
  console.log(`Received ${signal}; shutting down MediFind API.`);

  if (httpServer) {
    await new Promise((resolve, reject) => {
      httpServer.close((error) => (error ? reject(error) : resolve()));
    });
  }

  await mongoose.disconnect();
}

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.once(signal, () => {
    shutdown(signal).catch((error) => {
      console.error("MediFind API shutdown failed:", error.message);
      process.exitCode = 1;
    });
  });
}

startServer().catch((error) => {
  console.error("Failed to start MediFind API:", error.message);
  process.exitCode = 1;
});

export { app };

