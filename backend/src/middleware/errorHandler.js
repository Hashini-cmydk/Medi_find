import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

function mongooseValidationDetails(error) {
  return Object.values(error.errors).map((issue) => ({
    path: issue.path,
    message: issue.message,
  }));
}

export function errorHandler(error, _request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  if (error instanceof AppError) {
    return response.status(error.statusCode).json({
      success: false,
      error: {
        code: error.code,
        message: error.message,
        ...(error.details ? { details: error.details } : {}),
      },
    });
  }

  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern ?? {})[0] ?? "value";
    return response.status(409).json({
      success: false,
      error: {
        code: "DUPLICATE_VALUE",
        message: `A record with this ${field} already exists.`,
      },
    });
  }

  if (error instanceof mongoose.Error.ValidationError) {
    return response.status(400).json({
      success: false,
      error: {
        code: "MODEL_VALIDATION_ERROR",
        message: "The submitted data is invalid.",
        details: mongooseValidationDetails(error),
      },
    });
  }

  if (error instanceof mongoose.Error.CastError) {
    return response.status(400).json({
      success: false,
      error: {
        code: "INVALID_VALUE",
        message: "A submitted identifier or value is invalid.",
      },
    });
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return response.status(400).json({
      success: false,
      error: {
        code: "INVALID_JSON",
        message: "The request body must contain valid JSON.",
      },
    });
  }

  console.error("Unhandled API error:", error);
  return response.status(500).json({
    success: false,
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred.",
    },
  });
}

