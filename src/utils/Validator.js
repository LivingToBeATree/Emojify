import { verifyKey } from 'discord-interactions';
import { config } from '../config.js';
import { AppError, ErrorCategory } from '../exceptions/AppError.js';

/**
 * This proves the request actually came from Discord.
 *
 * If the signature is wrong, throw an AUTH error
 * and let the handler return a proper 401.
 */
export async function validateDiscordRequest(request, publicKey) {
  if (request.method !== 'POST') {
    throw new AppError(config.messages.methodNotAllowed, ErrorCategory.METHOD);
  }

  const signature = request.headers.get('x-signature-ed25519');
  const timestamp = request.headers.get('x-signature-timestamp');
  // Read the body once.
  const body = await request.text();

  const isValid =
    signature && timestamp && (await verifyKey(body, signature, timestamp, publicKey));

  if (!isValid) {
    throw new AppError(config.messages.invalidSignature, ErrorCategory.AUTH);
  }

  // If Discord sent us malformed JSON, this throws an unhandled error.
  return JSON.parse(body);
}

/**
 * This makes sure the emoji is good to go.
 *
 * Empty input gets a validation error. Too much text gets a validation error.
 * You-problem, basically.
 */
export function validateEmojifyInput(rawText, convertedText) {
  if (!rawText || !rawText.trim() || !convertedText) {
    throw new AppError(config.messages.invalidInput, ErrorCategory.VALIDATION);
  }

  if (convertedText.length > config.limits.maxOutputLength) {
    throw new AppError(config.messages.tooLong, ErrorCategory.VALIDATION);
  }
}
