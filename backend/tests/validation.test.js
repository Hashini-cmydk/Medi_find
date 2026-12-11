import assert from "node:assert/strict";
import test from "node:test";
import mongoose from "mongoose";
import { Pharmacy } from "../src/models/Pharmacy.js";
import { Stock } from "../src/models/Stock.js";
import { User } from "../src/models/User.js";
import { registerSchema } from "../src/validators/authSchemas.js";
import {
  adminRegistrationSchema,
  adminUserListQuerySchema,
  pharmacyApprovalSchema,
  userStatusSchema,
} from "../src/validators/adminSchemas.js";
import {
  pharmacyDetailsQuerySchema,
  pharmacyListQuerySchema,
  pharmacyMedicineCreateSchema,
  pharmacyMedicineUpdateSchema,
  pharmacyRegistrationSchema,
  pharmacyStockUpdateSchema,
} from "../src/validators/pharmacySchemas.js";
import { medicineSearchQuerySchema } from "../src/validators/medicineSchemas.js";

test("customer registration normalizes email and phone values", () => {
  const result = registerSchema.parse({
    name: "  Mira Patel ",
    email: "  MIRA@example.com ",
    password: "AsecurePassword1",
    phone: "+91 (98765) 43210",
  });

  assert.equal(result.name, "Mira Patel");
  assert.equal(result.email, "mira@example.com");
  assert.equal(result.phone, "+919876543210");
});

test("customer registration rejects role assignment and unknown fields", () => {
  const result = registerSchema.safeParse({
    name: "Mira Patel",
    email: "mira@example.com",
    password: "AsecurePassword1",
    role: "admin",
  });

  assert.equal(result.success, false);
});

test("admin registration requires a strong password and normalizes identity fields", () => {
  const result = adminRegistrationSchema.parse({
    name: "  MediFind Admin ",
    email: "  ADMIN@example.com ",
    password: "AsecureAdminPass1!",
    phone: "+91 (98765) 43210",
  });

  assert.equal(result.name, "MediFind Admin");
  assert.equal(result.email, "admin@example.com");
  assert.equal(result.phone, "+919876543210");
  assert.equal(
    adminRegistrationSchema.safeParse({
      name: "MediFind Admin",
      email: "admin@example.com",
      password: "weak-pass",
      role: "customer",
    }).success,
    false,
  );
});

test("pharmacy registration validates address, coordinates, and optional consent", () => {
  const result = pharmacyRegistrationSchema.parse({
    ownerName: "Pharmacy Owner",
    email: "owner@example.com",
    password: "AsecurePassword1",
    phone: "+919876543210",
    pharmacyName: "Community Pharmacy",
    licenseNumber: "lic-12345",
    address: {
      street: "10 Main Street",
      city: "Pune",
      state: "Maharashtra",
      postalCode: "411001",
      country: "India",
    },
    location: { lat: 18.52, lng: 73.85 },
    termsAccepted: true,
  });

  assert.equal(result.licenseNumber, "LIC-12345");
  assert.equal(result.location.lat, 18.52);
  assert.equal(
    pharmacyRegistrationSchema.safeParse({
      ...result,
      termsAccepted: false,
    }).success,
    false,
  );
  assert.equal(
    pharmacyRegistrationSchema.safeParse({
      ...result,
      location: { lat: 95, lng: 73.85 },
    }).success,
    false,
  );
});

test("nearby pharmacy queries require both valid coordinates", () => {
  assert.equal(pharmacyListQuerySchema.safeParse({ lat: "18.52" }).success, false);

  const result = pharmacyListQuerySchema.parse({
    lat: "18.52",
    lng: "73.85",
    radiusKm: "4",
  });

  assert.equal(result.lat, 18.52);
  assert.equal(result.lng, 73.85);
  assert.equal(result.radiusKm, 4);
});

test("pharmacy detail queries validate optional coordinates for distance", () => {
  assert.deepEqual(
    pharmacyDetailsQuerySchema.parse({ latitude: "18.52", longitude: "73.85" }),
    { latitude: 18.52, longitude: 73.85 },
  );
  assert.equal(pharmacyDetailsQuerySchema.safeParse({ latitude: "18.52" }).success, false);
  assert.equal(
    pharmacyDetailsQuerySchema.safeParse({ latitude: "91", longitude: "73.85" }).success,
    false,
  );
});

test("advanced medicine search validates names, category, price, availability, and coordinates", () => {
  const result = medicineSearchQuerySchema.parse({
    name: "  Paracetamol ",
    category: "Pain relief",
    minPrice: "5",
    maxPrice: "25",
    availability: "available",
    latitude: "18.52",
    longitude: "73.85",
  });

  assert.equal(result.name, "Paracetamol");
  assert.equal(result.minPrice, 5);
  assert.equal(result.maxPrice, 25);
  assert.equal(result.latitude, 18.52);
  assert.equal(medicineSearchQuerySchema.safeParse({ category: "Pain relief" }).success, true);
  assert.equal(medicineSearchQuerySchema.safeParse({}).success, false);
  assert.equal(
    medicineSearchQuerySchema.safeParse({
      name: "Paracetamol",
      minPrice: "30",
      maxPrice: "10",
    }).success,
    false,
  );
  assert.equal(
    medicineSearchQuerySchema.safeParse({
      name: "Paracetamol",
      availability: "unavailable",
      minPrice: "1",
    }).success,
    false,
  );
});

test("rejected pharmacy applications require a reason", () => {
  assert.equal(
    pharmacyApprovalSchema.safeParse({ status: "rejected" }).success,
    false,
  );
  assert.equal(
    pharmacyApprovalSchema.safeParse({
      status: "rejected",
      rejectionReason: "License document could not be verified.",
    }).success,
    true,
  );
});

test("admin user management only accepts customer and pharmacy accounts", () => {
  assert.equal(adminUserListQuerySchema.parse({}).role, "all");
  assert.equal(
    adminUserListQuerySchema.safeParse({ role: "admin" }).success,
    false,
  );
  assert.equal(userStatusSchema.safeParse({ status: "disabled" }).success, true);
  assert.equal(userStatusSchema.safeParse({ status: "deleted" }).success, false);
});

test("pharmacy medicine listings validate catalog fields and allow zero stock", () => {
  const result = pharmacyMedicineCreateSchema.safeParse({
    name: "Acetaminophen",
    genericName: "Acetaminophen",
    brand: "Example",
    strength: "500 mg",
    dosageForm: "Tablet",
    category: "Pain relief",
    description: "Pain relief medicine",
    prescriptionRequired: false,
    unitPrice: 12.5,
    quantity: 0,
  });

  assert.equal(result.success, true);
  assert.equal(result.data.dosageForm, "tablet");
  assert.equal(
    pharmacyMedicineCreateSchema.safeParse({
      name: "Acetaminophen",
      genericName: "Acetaminophen",
      brand: "",
      strength: "500 mg",
      dosageForm: "tablet",
      category: "Pain relief",
      description: "",
      prescriptionRequired: false,
      unitPrice: 12.5,
      quantity: 1.5,
    }).success,
    false,
  );
});

test("pharmacy inventory updates reject empty and unknown-field requests", () => {
  assert.equal(pharmacyMedicineUpdateSchema.safeParse({}).success, false);
  assert.equal(pharmacyStockUpdateSchema.safeParse({}).success, false);
  assert.equal(
    pharmacyStockUpdateSchema.safeParse({ quantity: 3, pharmacyId: "untrusted" }).success,
    false,
  );
});

test("user passwords are excluded from default database selections", () => {
  assert.equal(User.schema.path("passwordHash").options.select, false);
});

test("pharmacy coordinates and stock quantities enforce their model constraints", async () => {
  const ownerId = new mongoose.Types.ObjectId();
  const pharmacy = new Pharmacy({
    owner: ownerId,
    name: "Example Pharmacy",
    licenseNumber: "EXAMPLE-001",
    phone: "+919876543210",
    address: {
      street: "10 Main Street",
      city: "Pune",
      state: "Maharashtra",
      postalCode: "411001",
      country: "India",
    },
    location: { type: "Point", coordinates: [200, 95] },
  });
  const stock = new Stock({
    pharmacy: new mongoose.Types.ObjectId(),
    medicine: new mongoose.Types.ObjectId(),
    quantity: 1.5,
    unitPrice: 10,
    updatedBy: ownerId,
  });

  const [pharmacyError, stockError] = await Promise.all([
    pharmacy.validate().catch((error) => error),
    stock.validate().catch((error) => error),
  ]);

  assert.ok(pharmacyError.errors["location.coordinates"]);
  assert.ok(stockError.errors.quantity);
});

