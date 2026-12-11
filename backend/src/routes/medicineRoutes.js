import { Router } from "express";
import { searchMedicines } from "../controllers/medicineController.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { medicineSearchQuerySchema } from "../validators/medicineSchemas.js";

const medicineRoutes = Router();

medicineRoutes.get(
  "/search",
  validateRequest(medicineSearchQuerySchema, "query"),
  searchMedicines,
);

export default medicineRoutes;

