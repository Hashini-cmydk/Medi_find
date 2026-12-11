import { AppError } from "../utils/AppError.js";

export function authorizeRoles(...allowedRoles) {
  if (allowedRoles.length === 0) {
    throw new Error("authorizeRoles requires at least one role.");
  }

  return function authorize(request, _response, next) {
    if (!request.user) {
      return next(
        new AppError(401, "Authentication is required.", "AUTHENTICATION_REQUIRED"),
      );
    }

    if (!allowedRoles.includes(request.user.role)) {
      return next(
        new AppError(403, "You do not have permission to access this resource.", "FORBIDDEN"),
      );
    }

    next();
  };
}

