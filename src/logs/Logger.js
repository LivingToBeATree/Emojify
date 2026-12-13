/**
 * A tiny structured logger.
 *
 * Cloudflare Worker logs are easier to read when they're JSON, and easier to
 * query when every line has a level and an event name. I don't wanna get a headache
 * when I'm debugging, so yeah
 */
function write(level, event, data) {
  const payload = { level, event, ...data };

  if (level === 'error') {
    console.error(JSON.stringify(payload));
  } else if (level === 'warn') {
    console.warn(JSON.stringify(payload));
  } else {
    console.log(JSON.stringify(payload));
  }
}

export const logger = {
  info(event, data = {}) {
    write('info', event, data);
  },
  warn(event, data = {}) {
    write('warn', event, data);
  },
  error(event, error) {
    // Errors don't stringify well, so we hand-pick the useful bits.
    write('error', event, {
      message: error?.message ?? String(error),
      stack: error?.stack,
    });
  },
};
