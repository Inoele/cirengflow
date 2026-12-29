/**
 * Application error carrying HTTP status, machine-readable code,
 * optional field-level validation details, and optional payload data.
 */
export class AppError extends Error {
  constructor(statusCode, message, code = 'INTERNAL_ERROR', errors = null, data = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.errors = errors;
    this.data = data;
  }
}
