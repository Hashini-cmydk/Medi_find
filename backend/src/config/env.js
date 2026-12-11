import { AppError } from "../utils/AppError.js";

const JWT_SECRET_PLACEHOLDER =
  "replace-with-a-random-secret-of-at-least-32-characters";

export function loadConfig() {
  const port = Number(process.env.PORT || 5000);
  const mongoUri = process.env.MONGODB_URI?.trim();
  const jwtSecret = process.env.JWT_SECRET;
  const jwtExpiresIn = process.env.JWT_EXPIRES_IN || "1d";
  const clientOrigins = (process.env.CLIENT_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new AppError(500, "PORT must be an integer between 1 and 65535.", "INVALID_CONFIGURATION");
  }

  if (!mongoUri) {
    throw new AppError(500, "MONGODB_URI is required.", "INVALID_CONFIGURATION");
  }

  if (
    !jwtSecret ||
    Buffer.byteLength(jwtSecret, "utf8") < 32 ||
    jwtSecret === JWT_SECRET_PLACEHOLDER
  ) {
    throw new AppError(
      500,
      "Set JWT_SECRET to a private random value of at least 32 bytes.",
      "INVALID_CONFIGURATION",
    );
  }

  if (!/^[1-9]\d*(s|m|h|d|w|y)$/.test(jwtExpiresIn)) {
    throw new AppError(
      500,
      "JWT_EXPIRES_IN must be a positive number followed by s, m, h, d, w, or y.",
      "INVALID_CONFIGURATION",
    );
  }

  if (clientOrigins.length === 0) {
    throw new AppError(500, "CLIENT_URL must contain at least one origin.", "INVALID_CONFIGURATION");
  }

  for (const origin of clientOrigins) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.origin !== origin || !["http:", "https:"].includes(parsedOrigin.protocol)) {
        throw new Error("Origin must not contain a path or credentials.");
      }
    } catch {
      throw new AppError(500, "CLIENT_URL contains an invalid origin.", "INVALID_CONFIGURATION");
    }
  }

  return {
    port,
    mongoUri,
    jwtSecret,
    jwtExpiresIn,
    clientOrigins,
    nodeEnv: process.env.NODE_ENV || "development",
  };
}

