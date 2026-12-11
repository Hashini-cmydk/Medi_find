import { AppError } from "../utils/AppError.js";

export function notFound(request, _response, next) {
  next(
    new AppError(
      404,
      `Route ${request.method} ${request.originalUrl} was not found.`,
      "ROUTE_NOT_FOUND",
    ),
  );
}

