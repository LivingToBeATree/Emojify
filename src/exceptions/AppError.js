import { config } from '../config.js';

/**
 * Error categories, one error code and one HTTP (flavor) status.
 *
 * The `code` is for logs and future me / you if you decide to clone this repo.
 * The `status` is for HTTP. The `ephemeral` flag decides whether the user gets a private Discord whisper or
 * a cold HTTP response. Signature failures don't deserve a chat bubble.
 */
export const ErrorCategory = {
  VALIDATION: {
    code: 'EMOJIFY_VALIDATION',
    status: config.http.badRequest,
    ephemeral: true,
  },
  AUTH: {
    code: 'EMOJIFY_AUTH',
    status: config.http.unauthorized,
    ephemeral: false,
  },
  METHOD: {
    code: 'EMOJIFY_METHOD',
    status: config.http.methodNotAllowed,
    ephemeral: false,
  },
  COMMAND: {
    code: 'EMOJIFY_COMMAND',
    status: config.http.badRequest,
    ephemeral: true,
  },
  INTERACTION: {
    code: 'EMOJIFY_INTERACTION',
    status: config.http.badRequest,
    ephemeral: true,
  },
  INTERNAL: {
    code: 'EMOJIFY_INTERNAL',
    status: config.http.internalServerError,
    ephemeral: true,
  },
};

/**
 * this carries a category so the error handler doesn't have to guess.
 */
export class AppError extends Error {
  constructor(message, category = ErrorCategory.VALIDATION, isEphemeral = category.ephemeral) {
    super(message);
    this.name = 'AppError';
    this.category = category;
    this.code = category.code;
    this.statusCode = category.status;
    this.isEphemeral = isEphemeral;
  }
}
