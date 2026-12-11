import { Router } from "express";
import {
  getPharmacyDetails,
  getMyPharmacy,
  listPharmacies,
  registerPharmacy,
} from "../controllers/pharmacyController.js";
import {
  addMyMedicine,
  deleteMyMedicine,
  getMyDashboard,
  listMyMedicines,
  updateMyMedicine,
  updateMyStock,
} from "../controllers/pharmacyInventoryController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import { pharmacyRegistrationRateLimiter } from "../middleware/rateLimiters.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  medicineIdParamsSchema,
  pharmacyDetailsQuerySchema,
  pharmacyIdParamsSchema,
  pharmacyListQuerySchema,
  pharmacyMedicineCreateSchema,
  pharmacyMedicineUpdateSchema,
  pharmacyRegistrationSchema,
  pharmacyStockUpdateSchema,
} from "../validators/pharmacySchemas.js";

const pharmacyRoutes = Router();

pharmacyRoutes.get("/", validateRequest(pharmacyListQuerySchema, "query"), listPharmacies);
pharmacyRoutes.post(
  "/register",
  pharmacyRegistrationRateLimiter,
  validateRequest(pharmacyRegistrationSchema),
  registerPharmacy,
);
pharmacyRoutes.get(
  "/me",
  authenticate,
  authorizeRoles("pharmacy"),
  getMyPharmacy,
);
pharmacyRoutes.get(
  "/me/dashboard",
  authenticate,
  authorizeRoles("pharmacy"),
  getMyDashboard,
);
pharmacyRoutes.get(
  "/me/medicines",
  authenticate,
  authorizeRoles("pharmacy"),
  listMyMedicines,
);
pharmacyRoutes.post(
  "/me/medicines",
  authenticate,
  authorizeRoles("pharmacy"),
  validateRequest(pharmacyMedicineCreateSchema),
  addMyMedicine,
);
pharmacyRoutes.patch(
  "/me/medicines/:medicineId",
  authenticate,
  authorizeRoles("pharmacy"),
  validateRequest(medicineIdParamsSchema, "params"),
  validateRequest(pharmacyMedicineUpdateSchema),
  updateMyMedicine,
);
pharmacyRoutes.patch(
  "/me/medicines/:medicineId/stock",
  authenticate,
  authorizeRoles("pharmacy"),
  validateRequest(medicineIdParamsSchema, "params"),
  validateRequest(pharmacyStockUpdateSchema),
  updateMyStock,
);
pharmacyRoutes.delete(
  "/me/medicines/:medicineId",
  authenticate,
  authorizeRoles("pharmacy"),
  validateRequest(medicineIdParamsSchema, "params"),
  deleteMyMedicine,
);
pharmacyRoutes.get(
  "/:pharmacyId",
  validateRequest(pharmacyIdParamsSchema, "params"),
  validateRequest(pharmacyDetailsQuerySchema, "query"),
  getPharmacyDetails,
);

export default pharmacyRoutes;

