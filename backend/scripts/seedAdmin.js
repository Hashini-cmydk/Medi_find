import "dotenv/config";
import mongoose from "mongoose";
import { loadConfig } from "../src/config/env.js";
import { connectDB } from "../src/config/db.js";
import { User } from "../src/models/User.js";
import { hashPassword, validatePasswordLength } from "../src/utils/password.js";
import { emailSchema } from "../src/validators/authSchemas.js";

async function seedAdmin() {
  const config = loadConfig();
  const name = process.env.ADMIN_NAME?.trim();
  const rawEmail = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!name || !rawEmail || !password) {
    throw new Error("ADMIN_NAME, ADMIN_EMAIL, and ADMIN_PASSWORD must be set.");
  }

  const emailResult = emailSchema.safeParse(rawEmail);
  if (!emailResult.success) {
    throw new Error("ADMIN_EMAIL must be a valid email address.");
  }
  const email = emailResult.data;

  if (name.length < 2 || name.length > 100) {
    throw new Error("ADMIN_NAME must be between 2 and 100 characters.");
  }

  if (password.length < 12 || !validatePasswordLength(password)) {
    throw new Error("ADMIN_PASSWORD must be at least 12 characters and at most 72 UTF-8 bytes.");
  }

  await connectDB(config.mongoUri);
  const existingUser = await User.findOne({ email });

  if (existingUser) {
    if (existingUser.role !== "admin") {
      throw new Error("ADMIN_EMAIL is already assigned to a non-admin account.");
    }

    console.log("The requested administrator account already exists.");
    return;
  }

  const admin = await User.create({
    name,
    email,
    passwordHash: await hashPassword(password),
    role: "admin",
  });

  console.log(`Created administrator account ${admin.email}.`);
}

seedAdmin()
  .catch((error) => {
    console.error("Could not seed administrator:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });

