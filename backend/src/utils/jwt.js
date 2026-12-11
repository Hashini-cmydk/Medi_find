import jwt from "jsonwebtoken";
import { AppError } from "./AppError.js";

const JWT_ISSUER = "medifind-api";
const JWT_AUDIENCE = "medifind-client";

export function generateAuthToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new AppError(
      500,
      "JWT authentication is not configured correctly.",
      "INVALID_CONFIGURATION",
    );
  }

  return jwt.sign({ role: user.role }, secret, {
    algorithm: "HS256",
    audience: JWT_AUDIENCE,
    expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    issuer: JWT_ISSUER,
    subject: user._id.toString(),
  });
}

export function verifyAuthToken(token) {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new AppError(
      500,
      "JWT authentication is not configured correctly.",
      "INVALID_CONFIGURATION",
    );
  }

  return jwt.verify(token, secret, {
    algorithms: ["HS256"],
    audience: JWT_AUDIENCE,
    issuer: JWT_ISSUER,
  });
}

