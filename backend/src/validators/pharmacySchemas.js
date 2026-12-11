import { z } from "zod";
import {
  emailSchema,
  nameSchema,
  passwordSchema,
  phoneSchema,
} from "./authSchemas.js";

const addressSchema = z
  .object({
    street: z.string().trim().min(3).max(160),
    city: z.string().trim().min(2).max(100),
    state: z.string().trim().min(2).max(100),
    postalCode: z.string().trim().min(3).max(20),
    country: z.string().trim().min(2).max(80),
  })
  .strict();

const locationSchema = z
  .object({
    lat: z.number().finite().min(-90).max(90),
    lng: z.number().finite().min(-180).max(180),
  })
  .strict();

const queryCoordinate = z.preprocess(
  (value) => (value === "" ? Number.NaN : value),
  z.coerce.number().finite(),
);

export const pharmacyRegistrationSchema = z
  .object({
    ownerName: nameSchema,
    email: emailSchema,
    password: passwordSchema,
    phone: phoneSchema,
    pharmacyName: z.string().trim().min(2).max(160),
    licenseNumber: z.string().trim().min(3).max(80).transform((value) => value.toUpperCase()),
    address: addressSchema,
    location: locationSchema,
    termsAccepted: z.literal(true).optional(),
  })
  .strict();

export const pharmacyListQuerySchema = z
  .object({
    q: z.string().trim().min(1).max(80).optional(),
    city: z.string().trim().min(1).max(100).optional(),
    lat: queryCoordinate.optional(),
    lng: queryCoordinate.optional(),
    radiusKm: z.coerce.number().finite().positive().max(100).default(10),
    page: z.coerce.number().int().min(1).max(100000).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(20),
  })
  .strict()
  .superRefine((query, context) => {
    if ((query.lat === undefined) !== (query.lng === undefined)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "lat and lng must be provided together.",
        path: ["lat"],
      });
    }
  });

export const pharmacyIdParamsSchema = z
  .object({
    pharmacyId: z.string().regex(/^[a-f\d]{24}$/i),
  })
  .strict();

export const pharmacyDetailsQuerySchema = z
  .object({
    latitude: queryCoordinate.optional(),
    longitude: queryCoordinate.optional(),
  })
  .strict()
  .superRefine((query, context) => {
    if ((query.latitude === undefined) !== (query.longitude === undefined)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "latitude and longitude must be provided together.",
        path: ["latitude"],
      });
    }
    if (query.latitude !== undefined && (query.latitude < -90 || query.latitude > 90)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Latitude must be between -90 and 90.",
        path: ["latitude"],
      });
    }
    if (
      query.longitude !== undefined &&
      (query.longitude < -180 || query.longitude > 180)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Longitude must be between -180 and 180.",
        path: ["longitude"],
      });
    }
  });

const pharmacyMedicineFieldSchemas = {
  name: z.string().trim().min(2).max(160),
  genericName: z.string().trim().min(2).max(160),
  brand: z.string().trim().max(120),
  strength: z.string().trim().min(1).max(80),
  dosageForm: z.string().trim().min(2).max(60).transform((value) => value.toLowerCase()),
  category: z.string().trim().min(2).max(100),
  description: z.string().trim().max(2000),
  prescriptionRequired: z.boolean(),
};

const pharmacyMedicineFieldsSchema = z
  .object({
    ...pharmacyMedicineFieldSchemas,
    brand: pharmacyMedicineFieldSchemas.brand.default(""),
    description: pharmacyMedicineFieldSchemas.description.default(""),
    prescriptionRequired: pharmacyMedicineFieldSchemas.prescriptionRequired.default(false),
  })
  .strict();

const stockFieldsSchema = z
  .object({
    unitPrice: z.number().finite().min(0).max(10000000),
    quantity: z.number().int().min(0).max(1000000000),
  })
  .strict();

export const pharmacyMedicineCreateSchema = pharmacyMedicineFieldsSchema
  .extend(stockFieldsSchema.shape)
  .strict();

export const pharmacyMedicineUpdateSchema = z
  .object({
    name: pharmacyMedicineFieldSchemas.name.optional(),
    genericName: pharmacyMedicineFieldSchemas.genericName.optional(),
    brand: pharmacyMedicineFieldSchemas.brand.optional(),
    strength: pharmacyMedicineFieldSchemas.strength.optional(),
    dosageForm: pharmacyMedicineFieldSchemas.dosageForm.optional(),
    category: pharmacyMedicineFieldSchemas.category.optional(),
    description: pharmacyMedicineFieldSchemas.description.optional(),
    prescriptionRequired: pharmacyMedicineFieldSchemas.prescriptionRequired.optional(),
    unitPrice: stockFieldsSchema.shape.unitPrice.optional(),
    quantity: stockFieldsSchema.shape.quantity.optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one medicine or stock field must be provided.",
  });

export const pharmacyStockUpdateSchema = stockFieldsSchema
  .partial()
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one stock field must be provided.",
  });

export const medicineIdParamsSchema = z
  .object({
    medicineId: z.string().regex(/^[a-f\d]{24}$/i),
  })
  .strict();

