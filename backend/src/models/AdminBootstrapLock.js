import mongoose from "mongoose";

const adminBootstrapLockSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { versionKey: false },
);

adminBootstrapLockSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminBootstrapLock = mongoose.model(
  "AdminBootstrapLock",
  adminBootstrapLockSchema,
);
