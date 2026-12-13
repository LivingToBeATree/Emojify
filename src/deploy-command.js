// dotenv must load before config.js reads process.env. Import order matters here.
import 'dotenv/config';
import { config } from './config.js';
import { command as emojifyCommand } from './commands/Emojify.js';

const TOKEN = process.env.TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;

if (!TOKEN || !CLIENT_ID) {
  // If this fires, dotenv is looking at the project root and your crib sheet
  // is missing. Copy .env.example to .env and try again.
  console.error('Missing TOKEN or CLIENT_ID environment variables. See .env.example.');
  process.exit(1);
}

// This tell Discord about our command
const url = `${config.discord.apiBase}/applications/${CLIENT_ID}/commands`;

const res = await fetch(url, {
  method: 'POST',
  headers: {
    Authorization: `Bot ${TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify(emojifyCommand.data),
});

console.log(res.ok ? `Successfully registered /${config.command.name}!` : await res.text());

if (!res.ok) process.exit(1);
