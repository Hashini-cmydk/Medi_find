import { z } from "zod";
import { emailSchema, nameSchema, phoneSchema } from "./authSchemas.js";

const adminPasswordSchema = z
  .string()
  .min(12, "Administrator passwords must be at least 12 characters.")
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password must not exceed 72 UTF-8 bytes.",
  );

export const adminRegistrationSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    phone: phoneSchema.optional(),
    password: adminPasswordSchema,
  })
  .strict();

export const pharmacyApprovalSchema = z
  .object({
    status: z.enum(["approved", "rejected"]),
    rejectionReason: z.string().trim().max(500).optional(),
  })
  .strict()
  .superRefine((input, context) => {
    if (input.status === "rejected" && !input.rejectionReason) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "A rejection reason is required.",
        path: ["rejectionReason"],
      });
    }
  });

export const paginationQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).max(100000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const adminPharmacyListQuerySchema = z
  .object({
    status: z.enum(["all", "pending", "approved", "rejected"]).default("all"),
    q: z.string().trim().min(1).max(100).optional(),
    page: z.coerce.number().int().min(1).max(100000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const adminUserListQuerySchema = z
  .object({
    role: z.enum(["all", "customer", "pharmacy"]).default("all"),
    status: z.enum(["all", "active", "disabled"]).default("all"),
    q: z.string().trim().min(1).max(100).optional(),
    page: z.coerce.number().int().min(1).max(100000).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  })
  .strict();

export const userIdParamsSchema = z
  .object({
    userId: z.string().regex(/^[a-f\d]{24}$/i),
  })
  .strict();

export const userStatusSchema = z
  .object({
    status: z.enum(["active", "disabled"]),
  })
  .strict();

