import mongoose from 'mongoose';

/**
 * Wrap async route handlers and forward errors to Express error middleware.
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function createHttpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof mongoose.Error.ValidationError) {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(', ') || 'Validation failed' });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({ message: `Invalid ${err.path || 'ID'} format` });
  }

  if (err?.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    return res.status(409).json({
      message: fields.length
        ? `Duplicate value for ${fields.join(', ')}`
        : 'Duplicate record already exists',
    });
  }

  const status = err.status || 500;
  return res.status(status).json({
    message: err.message || 'Internal server error',
  });
}
