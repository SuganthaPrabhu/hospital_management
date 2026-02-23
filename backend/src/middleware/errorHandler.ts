import { Request, Response, NextFunction } from "express";
import { ZodError } from "zod";

interface ApiError extends Error {
  statusCode?: number;
  details?: unknown;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(
  err: ApiError | ZodError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: {
        message: "Validation failed",
        details: err.flatten().fieldErrors,
      },
    });
  }

  const status = (err as ApiError).statusCode || 500;
  const message = err.message || "Internal server error";

  res.status(status).json({
    error: {
      message,
      details: (err as ApiError).details ?? null,
    },
  });
}

