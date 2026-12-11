import { Router } from "express";
import { login, register } from "../controllers/authController.js";
import { authenticate } from "../middleware/authenticate.js";
import { authRateLimiter } from "../middleware/rateLimiters.js";
import { validateRequest } from "../middleware/validateRequest.js";
import { loginSchema, registerSchema } from "../validators/authSchemas.js";

const authRoutes = Router();

authRoutes.post(
  "/register",
  authRateLimiter,
  validateRequest(registerSchema),
  register,
);
authRoutes.post(
  "/login",
  authRateLimiter,
  validateRequest(loginSchema),
  login,
);
authRoutes.get("/me", authenticate, (request, response) => {
  response.json({ success: true, data: { user: request.user } });
});

export default authRoutes;

