import { randomBytes } from "node:crypto";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { generateAuthToken } from "../utils/jwt.js";
import { comparePassword, hashPassword } from "../utils/password.js";
import { toPublicUser } from "../utils/publicUser.js";

const dummyPasswordHash = hashPassword(randomBytes(32).toString("base64"));

export const register = asyncHandler(async (request, response) => {
  const { name, email, password, phone } = request.validated.body;

  if (await User.exists({ email })) {
    throw new AppError(409, "An account with this email already exists.", "EMAIL_IN_USE");
  }

  const user = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    phone,
    role: "customer",
  });

  response.status(201).json({
    success: true,
    data: {
      user: toPublicUser(user),
      token: generateAuthToken(user),
    },
  });
});

export const login = asyncHandler(async (request, response) => {
  const { email, password } = request.validated.body;
  const user = await User.findOne({ email }).select("+passwordHash");
  const passwordHash = user ? user.passwordHash : await dummyPasswordHash;
  const passwordMatches = await comparePassword(password, passwordHash);

  if (
    !user ||
    user.status !== "active" ||
    !passwordMatches
  ) {
    throw new AppError(401, "Email or password is incorrect.", "INVALID_CREDENTIALS");
  }

  response.json({
    success: true,
    data: {
      user: toPublicUser(user),
      token: generateAuthToken(user),
    },
  });
});

