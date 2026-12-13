import { InteractionResponseType } from 'discord-interactions';
import { config } from '../config.js';
import { AppError } from './AppError.js';
import { logger } from '../logs/Logger.js';

/**
 * Error Handler.
 *
 * Known errors get a categorized log and a polite exit. Unknown errors get
 * logged with a full stack trace and a generic message.
 */
export function handleError(err) {
  const isKnown = err instanceof AppError;

  if (isKnown) {
    logger.warn('AppError', {
      code: err.code,
      statusCode: err.statusCode,
      message: err.message,
    });
  } else {
    logger.error('UnhandledError', err);
  }

  // Friendly, interaction-safe errors get an ephemeral reply so you sees
  // what went wrong without the whole channel rubbernecking.
  if (isKnown && err.isEphemeral) {
    return Response.json({
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: {
        content: err.message,
        flags: config.discord.ephemeralFlag,
      },
    });
  }

  // Signature and method errors is given an HTTP status.
  if (isKnown) {
    return new Response(err.message, { status: err.statusCode });
  }

  // Unknown errors
  return Response.json({
    type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
    data: {
      content: config.messages.internal,
      flags: config.discord.ephemeralFlag,
    },
  });
}
