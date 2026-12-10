const { failure } = require('../utils/api-response');
const { randomUUID } = require('node:crypto');

function notFoundMiddleware(req, res) {
  return failure(res, {
    statusCode: 404,
    message: 'Route not found',
    errors: [{ path: req.originalUrl, message: 'The requested endpoint does not exist.' }]
  });
}

function errorMiddleware(error, req, res, next) {
  if (res.headersSent) return next(error);

  const statusCode = error.statusCode || 500;
  const isServerError = statusCode >= 500;
  const reference = isServerError ? randomUUID() : undefined;
  const message = isServerError && process.env.NODE_ENV === 'production'
    ? 'Ocurrió un error interno. Comparte el código de referencia con soporte para revisar la causa.'
    : error.message || 'Internal server error';

  if (isServerError) console.error(`Error de servidor [${reference}] ${req.method} ${req.originalUrl}`, error);

  return failure(res, {
    statusCode,
    message,
    errors: isServerError && process.env.NODE_ENV === 'production' ? [] : error.errors || [],
    code: isServerError ? reference : error.code
  });
}

module.exports = { notFoundMiddleware, errorMiddleware };
