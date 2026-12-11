import mongoose from "mongoose";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAuthToken } from "../utils/jwt.js";

export const authenticate = asyncHandler(async (request, _response, next) => {
  const authorization = request.get("authorization");
  const match = authorization?.match(/^Bearer\s+([^\s]+)$/i);

  if (!match) {
    throw new AppError(401, "A valid bearer token is required.", "AUTHENTICATION_REQUIRED");
  }

  let payload;
  try {
    payload = verifyAuthToken(match[1]);
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError(401, "The access token is invalid or expired.", "INVALID_TOKEN");
  }

  if (typeof payload !== "object" || !mongoose.isValidObjectId(payload.sub)) {
    throw new AppError(401, "The access token is invalid.", "INVALID_TOKEN");
  }

  const user = await User.findById(payload.sub).select("name email role phone status");
  if (!user || user.status !== "active") {
    throw new AppError(401, "The account is unavailable.", "INVALID_TOKEN");
  }

  request.user = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
  };
  next();
});

