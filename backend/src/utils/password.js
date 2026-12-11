import bcrypt from "bcryptjs";

const SALT_ROUNDS = 12;

export function validatePasswordLength(password) {
  return (
    typeof password === "string" &&
    Buffer.byteLength(password, "utf8") <= 72
  );
}

export function hashPassword(password) {
  if (!validatePasswordLength(password)) {
    throw new Error("Password must not exceed 72 UTF-8 bytes.");
  }

  return bcrypt.hash(password, SALT_ROUNDS);
}

export function comparePassword(password, passwordHash) {
  return bcrypt.compare(password, passwordHash);
}

