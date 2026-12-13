import { config } from '../config.js';

/**
 * As the name suggest, Converts.
 *
 * It's a no-brainer. The only plot twist: Discord renders standard emoji as
 * actual Unicode characters, not `:regional_indicator_a:` tokens. Those tokens
 * show up as plain text in bot messages. So `unicode` is the default style;
 * `shortcode` is still available if you're feeling nostalgic.
 */
const REGIONAL_INDICATOR_A = 0x1f1e6; // 🇦
const KEYCAP_SUFFIX = '\uFE0F\u20E3'; // turns "1" into 1️⃣

function letterToEmoji(char, emoji) {
  if (emoji.style === 'shortcode') {
    return emoji.letterFormat.replace('{char}', char);
  }

  // a -> U+1F1E6 (🇦), b -> 🇧, ... z -> 🇿. Spaces keep them from becoming flags.
  return String.fromCodePoint(REGIONAL_INDICATOR_A + (char.charCodeAt(0) - 97));
}

function digitToEmoji(char, emoji) {
  if (emoji.style === 'shortcode') {
    return emoji.digitFormat.replace('{word}', emoji.digitWords[Number(char)]);
  }

  // 0 -> 0️⃣, 1 -> 1️⃣, ... Unicode keycaps, because Discord won't render ":zero:".
  return `${char}${KEYCAP_SUFFIX}`;
}

export function createEmojiConverter(emoji = config.emoji) {
  return function toEmojiText(text) {
    return text
      .toLowerCase()
      .split('')
      .map((char) => {
        // Letters a-z.
        if (char >= 'a' && char <= 'z') return letterToEmoji(char, emoji);

        // Digits 0-9. Unicode keycaps are friendlier than spelling "zero".
        if (char >= '0' && char <= '9') return digitToEmoji(char, emoji);

        // Spaces. Everything else (punctuation, emoji, etc) passes through untouched.
        if (char === ' ') return emoji.space;
        return char;
      })
      .join(emoji.joiner);
  };
}

export const toEmojiText = createEmojiConverter();
