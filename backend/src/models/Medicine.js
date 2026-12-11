import mongoose from "mongoose";

const medicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    genericName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 160,
    },
    brand: {
      type: String,
      trim: true,
      default: "",
      maxlength: 120,
    },
    strength: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    dosageForm: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      maxlength: 60,
    },
    category: {
      type: String,
      trim: true,
      maxlength: 100,
      default: null,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    aliases: {
      type: [{ type: String, trim: true, maxlength: 160 }],
      default: [],
    },
    prescriptionRequired: {
      type: Boolean,
      default: false,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

medicineSchema.index(
  { name: 1, strength: 1, dosageForm: 1, brand: 1 },
  { unique: true },
);
medicineSchema.index({
  name: "text",
  genericName: "text",
  brand: "text",
  aliases: "text",
});

export const Medicine = mongoose.model("Medicine", medicineSchema);

