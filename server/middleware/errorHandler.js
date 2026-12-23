/**
 * Wraps an async Express route handler so rejected promises reach errorHandler.
 * @param {Function} fn
 * @returns {Function}
 */
function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * 404 handler for unmatched API routes.
 */
function notFoundHandler(req, res) {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
}

/**
 * Centralized Express error handler translating Mongoose/JWT/HTTP errors to clean JSON.
 */
function errorHandler(err, req, res, _next) {
  if (err && err.name === "ValidationError") {
    const messages = Object.values(err.errors || {}).map((e) => e.message);
    return res.status(400).json({ error: messages[0] || "Validation failed.", details: messages });
  }

  if (err && err.code === 11000) {
    const duplicateField = Object.keys(err.keyPattern || {})[0] || "field";
    return res.status(409).json({
      error: `A record with this ${duplicateField} already exists.`,
    });
  }

  if (err && err.name === "CastError") {
    return res.status(400).json({ error: `Invalid identifier format for ${err.path}.` });
  }

  const status = err.statusCode || err.status || 500;
  const message = status >= 500 && process.env.NODE_ENV === "production"
    ? "Internal server error."
    : (err && err.message) || "Internal server error.";

  return res.status(status).json({ error: message });
}

module.exports = {
  asyncHandler,
  notFoundHandler,
  errorHandler,
};
