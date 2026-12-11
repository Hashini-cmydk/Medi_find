import { z } from "zod";

const emailSchema = z
  .string()
  .trim()
  .email()
  .max(254)
  .transform((email) => email.toLowerCase());

const passwordSchema = z
  .string()
  .min(8)
  .refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Password must not exceed 72 UTF-8 bytes.",
  );

const nameSchema = z.string().trim().min(2).max(100);

const phoneSchema = z
  .string()
  .trim()
  .min(7)
  .max(25)
  .regex(/^\+?[0-9][0-9\s().-]*$/)
  .transform((phone) => phone.replace(/[\s().-]/g, ""))
  .refine((phone) => /^\+?[1-9]\d{6,14}$/.test(phone), "Enter a valid phone number.");

export const registerSchema = z
  .object({
    name: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    phone: phoneSchema.optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1).refine(
      (password) => Buffer.byteLength(password, "utf8") <= 72,
      "Password must not exceed 72 UTF-8 bytes.",
    ),
  })
  .strict();

export { emailSchema, nameSchema, passwordSchema, phoneSchema };

