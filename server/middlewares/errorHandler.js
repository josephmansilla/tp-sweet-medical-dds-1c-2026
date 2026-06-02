import {AppError} from "../errors/appError.js"

export function errorHandler(err, req, res, next) {
  console.error("========== ERROR ==========");
  console.error(err);
  console.error(err?.stack);
  console.error("===========================");

  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.status,
      message: err.message,
      timestamp: err.timestamp,
    });
  }

  return res.status(500).json({
    status: "error",
    message: err.message,
    timestamp: new Date().toISOString(),
  });
}
