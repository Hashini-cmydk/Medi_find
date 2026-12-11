import { z } from "zod";
import { pharmacyIdParamsSchema } from "./pharmacySchemas.js";

const queryCoordinate = z.preprocess(
  (value) => (value === "" ? Number.NaN : value),
  z.coerce.number().finite(),
);
const queryPrice = z.preprocess(
  (value) => (value === "" ? Number.NaN : value),
  z.coerce.number().finite().min(0).max(10000000),
);

export const medicineSearchQuerySchema = z
  .object({
    q: z.string().trim().min(2).max(80).optional(),
    name: z.string().trim().min(2).max(80).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    minPrice: queryPrice.optional(),
    maxPrice: queryPrice.optional(),
    availability: z.enum(["all", "available", "unavailable"]).default("all"),
    city: z.string().trim().min(1).max(100).optional(),
    lat: queryCoordinate.optional(),
    lng: queryCoordinate.optional(),
    latitude: queryCoordinate.optional(),
    longitude: queryCoordinate.optional(),
    radiusKm: z.coerce.number().finite().positive().max(100).default(10),
    page: z.coerce.number().int().min(1).max(100000).default(1),
    limit: z.coerce.number().int().min(1).max(20).default(10),
  })
  .strict()
  .superRefine((query, context) => {
    if (!query.q && !query.name && !query.category) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide a medicine name or category.",
        path: ["name"],
      });
    }

    const hasLegacyLatitude = query.lat !== undefined;
    const hasLegacyLongitude = query.lng !== undefined;
    const hasLatitude = query.latitude !== undefined;
    const hasLongitude = query.longitude !== undefined;
    if (hasLegacyLatitude !== hasLegacyLongitude) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "lat and lng must be provided together.",
        path: ["lat"],
      });
    }
    if (hasLatitude !== hasLongitude) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "latitude and longitude must be provided together.",
        path: ["latitude"],
      });
    }
    if ((hasLegacyLatitude || hasLegacyLongitude) && (hasLatitude || hasLongitude)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Provide coordinates using either lat/lng or latitude/longitude.",
        path: ["latitude"],
      });
    }
    const latitude = query.latitude ?? query.lat;
    const longitude = query.longitude ?? query.lng;
    if (latitude !== undefined && (latitude < -90 || latitude > 90)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Latitude must be between -90 and 90.",
        path: [query.latitude !== undefined ? "latitude" : "lat"],
      });
    }
    if (longitude !== undefined && (longitude < -180 || longitude > 180)) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Longitude must be between -180 and 180.",
        path: [query.longitude !== undefined ? "longitude" : "lng"],
      });
    }
    if (
      query.minPrice !== undefined &&
      query.maxPrice !== undefined &&
      query.minPrice > query.maxPrice
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "minPrice cannot be greater than maxPrice.",
        path: ["minPrice"],
      });
    }
    if (
      query.availability === "unavailable" &&
      (query.minPrice !== undefined || query.maxPrice !== undefined)
    ) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Price filters can only be used with available medicines.",
        path: ["availability"],
      });
    }
  });

export { pharmacyIdParamsSchema };

