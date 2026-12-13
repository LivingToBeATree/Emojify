/**
 * config.js, the single source of truth for every values in the app.
 *
 * Priority order: .env first, then a sane default. The
 * defaults exist so unit tests can run without a .env file and so a missing
 * variable doesn't crashes the Worker. See .env.example for sauce.
 */

// `process` can be absent in some runtimes, so we knock politely.
const runtimeEnv = () => (typeof process !== 'undefined' && process.env ? process.env : {});

const read = (source, key, fallback) => source[key] ?? fallback;

// integers
const asInt = (value, fallback) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? fallback : parsed;
};

// arrays
const asIntList = (value, fallback) => {
  if (!value) return fallback;
  const parsed = value.split(',').map((part) => asInt(part.trim(), null));
  return parsed.includes(null) ? fallback : parsed;
};

// booleans
const asBool = (value, fallback) => {
  if (value === undefined) return fallback;
  return value === 'true' || value === '1';
};

// "zero,one,two" -> ['zero', 'one', 'two'].
const asWords = (value, fallback) =>
  value ? value.split(',').map((word) => word.trim()) : fallback;

export function createConfig(source = runtimeEnv()) {
  const get = (key, fallback) => read(source, key, fallback);

  return {
    // HTTP plumbing. Touch these only if you enjoy debugging.
    http: {
      badRequest: asInt(get('HTTP_STATUS_BAD_REQUEST'), 400),
      unauthorized: asInt(get('HTTP_STATUS_UNAUTHORIZED'), 401),
      methodNotAllowed: asInt(get('HTTP_STATUS_METHOD_NOT_ALLOWED'), 405),
      internalServerError: asInt(get('HTTP_STATUS_INTERNAL_SERVER_ERROR'), 500),
    },

    discord: {
      // The base URL for Discord's REST API.
      apiBase: get('DISCORD_API_BASE', 'https://discord.com/api/v10'),
      // idk why it's 64
      ephemeralFlag: asInt(get('EPHEMERAL_FLAG'), 64),
    },

    // the slash command.
    command: {
      name: get('COMMAND_NAME', 'emojify'),
      description: get('COMMAND_DESCRIPTION', 'Convert text into regional indicator emojis'),
      // 0 = guild install, 1 = user install.
      integrationTypes: asIntList(get('COMMAND_INTEGRATION_TYPES'), [1]),
      // 0 = guild, 1 = bot DM, 2 = private channel.
      contexts: asIntList(get('COMMAND_CONTEXTS'), [0, 1, 2]),
      option: {
        name: get('COMMAND_OPTION_NAME', 'text'),
        description: get('COMMAND_OPTION_DESCRIPTION', 'The text to convert'),
        // 3 = STRING. Yes, Discord counts types in integers. Weird flex.
        type: asInt(get('COMMAND_OPTION_TYPE'), 3),
        required: asBool(get('COMMAND_OPTION_REQUIRED'), true),
      },
    },

    // Converter stuff.
    emoji: {
      style: get('EMOJI_STYLE', 'unicode'),
      letterFormat: get('EMOJI_LETTER_FORMAT', ':regional_indicator_{char}:'),
      digitFormat: get('EMOJI_DIGIT_FORMAT', ':{word}:'),
      digitWords: asWords(get('EMOJI_DIGIT_WORDS'), [
        'zero',
        'one',
        'two',
        'three',
        'four',
        'five',
        'six',
        'seven',
        'eight',
        'nine',
      ]),
      joiner: get('EMOJI_JOINER', ' '),
      space: get('EMOJI_SPACE', '   '),
    },

    limits: {
      // Discord's message cap.
      maxOutputLength: asInt(get('MAX_OUTPUT_LENGTH'), 2000),
    },

    // Human-readable errors. Keep them friendly, Discord users are people too.
    messages: {
      invalidInput: get('MSG_INVALID_INPUT', 'Please provide valid text to convert.'),
      tooLong: get(
        'MSG_TOO_LONG',
        "Converted text exceeds Discord's 2,000-character limit. Try shorter text.",
      ),
      invalidSignature: get('MSG_INVALID_SIGNATURE', 'Invalid request signature'),
      methodNotAllowed: get('MSG_METHOD_NOT_ALLOWED', 'Method Not Allowed'),
      unknownCommand: get('MSG_UNKNOWN_COMMAND', 'Unknown command'),
      unsupportedInteraction: get('MSG_UNSUPPORTED_INTERACTION', 'Unsupported interaction type'),
      internal: get('MSG_INTERNAL', 'Something went wrong while processing your command.'),
    },
  };
}

export const config = createConfig();
