// Don't even bother looking here
import test from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../src/config.js';
import { createEmojiConverter, toEmojiText } from '../src/utils/converter.js';

test('converts letters to regional indicator emojis', () => {
  assert.equal(toEmojiText('ab'), '🇦 🇧');
});

test('converts digits to keycap emojis', () => {
  assert.equal(toEmojiText('09'), '0️⃣ 9️⃣');
});

test('lowercases input and preserves spaces', () => {
  assert.equal(toEmojiText('A B'), '🇦' + ' '.repeat(5) + '🇧');
});

test('returns an empty string for empty input', () => {
  assert.equal(toEmojiText(''), '');
});

test('shortcode style still works if you ask for it', () => {
  const shortcode = createEmojiConverter({ ...config.emoji, style: 'shortcode' });
  assert.equal(shortcode('ab'), ':regional_indicator_a: :regional_indicator_b:');
});
