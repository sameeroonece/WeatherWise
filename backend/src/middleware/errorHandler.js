/**
 * Custom application error carrying HTTP status code and machine-readable error code.
 */
class AppError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

/**
 * Fallback 404 handler for unknown API routes.
 */
function notFoundHandler(req, res, next) {
  next(
    new AppError(
      404,
      'ROUTE_NOT_FOUND',
      `Endpoint ${req.method} ${req.originalUrl} does not exist.`
    )
  );
}

/**
 * Centralized Express error handler returning structured JSON responses.
 */
function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const code = err.code || 'INTERNAL_SERVER_ERROR';
  const message =
    err.message || 'An unexpected server error occurred. Please try again later.';

  if (process.env.NODE_ENV !== 'test') {
    console.error(`[Error] ${statusCode} ${code}: ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    error: {
      code,
      message,
      ...(err.details ? { details: err.details } : {}),
    },
  });
}

module.exports = {
  AppError,
  notFoundHandler,
  errorHandler,
};
