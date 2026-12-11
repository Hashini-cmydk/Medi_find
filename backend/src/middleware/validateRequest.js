import { AppError } from "../utils/AppError.js";

export function validateRequest(schema, source = "body") {
  return function validate(request, _response, next) {
    const result = schema.safeParse(request[source]);

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      }));
      return next(
        new AppError(400, "Request validation failed.", "VALIDATION_ERROR", details),
      );
    }

    request.validated ??= {};
    request.validated[source] = result.data;
    next();
  };
}

