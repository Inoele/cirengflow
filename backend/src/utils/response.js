/**
 * Sends a standardized success response envelope.
 */
export const sendSuccess = (res, statusCode, message, data = null, meta = null) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
    meta,
  });
};

/**
 * Sends a standardized error response envelope.
 */
export const sendError = (
  res,
  statusCode,
  message,
  code = 'INTERNAL_ERROR',
  errors = null,
  data = null
) => {
  const meta = { code };
  if (Array.isArray(errors) && errors.length > 0) {
    meta.errors = errors;
  }

  return res.status(statusCode).json({
    success: false,
    message,
    data,
    meta,
  });
};
