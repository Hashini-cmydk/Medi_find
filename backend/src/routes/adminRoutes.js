import { Router } from "express";
import {
  createAdminAccount,
  getDashboard,
  getPharmacyDetails,
  getUserDetails,
  listPharmacies,
  listPendingPharmacies,
  listUsers,
  reviewPharmacy,
  updateUserStatus,
} from "../controllers/adminController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authorizeRoles } from "../middleware/authorizeRoles.js";
import { validateRequest } from "../middleware/validateRequest.js";
import {
  adminRegistrationSchema,
  adminPharmacyListQuerySchema,
  adminUserListQuerySchema,
  paginationQuerySchema,
  pharmacyApprovalSchema,
  userIdParamsSchema,
  userStatusSchema,
} from "../validators/adminSchemas.js";
import { pharmacyIdParamsSchema } from "../validators/pharmacySchemas.js";

const adminRoutes = Router();

adminRoutes.post(
  "/admins",
  (request, response, next) => {
    if (!request.get("authorization")) return next();
    return authenticate(request, response, next);
  },
  validateRequest(adminRegistrationSchema),
  createAdminAccount,
);

adminRoutes.use(authenticate, authorizeRoles("admin"));
adminRoutes.get("/dashboard", getDashboard);
adminRoutes.get(
  "/pharmacies",
  validateRequest(adminPharmacyListQuerySchema, "query"),
  listPharmacies,
);
adminRoutes.get(
  "/pharmacies/pending",
  validateRequest(paginationQuerySchema, "query"),
  listPendingPharmacies,
);
adminRoutes.patch(
  "/pharmacies/:pharmacyId/approval",
  validateRequest(pharmacyIdParamsSchema, "params"),
  validateRequest(pharmacyApprovalSchema),
  reviewPharmacy,
);
adminRoutes.get(
  "/pharmacies/:pharmacyId",
  validateRequest(pharmacyIdParamsSchema, "params"),
  getPharmacyDetails,
);
adminRoutes.get(
  "/users",
  validateRequest(adminUserListQuerySchema, "query"),
  listUsers,
);
adminRoutes.get(
  "/users/:userId",
  validateRequest(userIdParamsSchema, "params"),
  getUserDetails,
);
adminRoutes.patch(
  "/users/:userId/status",
  validateRequest(userIdParamsSchema, "params"),
  validateRequest(userStatusSchema),
  updateUserStatus,
);

export default adminRoutes;

