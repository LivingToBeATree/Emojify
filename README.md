# Emojify

A personal Discord User App that converts text into regional indicator emojis. It runs as a
Cloudflare Worker and handles Discord HTTP interactions.

# DISCLAIMER

If you integrate the app to your own discord as a plugin, then you're using my bot.
So don't be surprise if what pops up are "Tree's Son", cuz it is my son.
Don't use my son in a derogatory way.

![pic](docs/my_son_pic.png)

# Demo

![Demo](docs/demo.gif)

##### this still uses the old name and pfp. I'm too lazy to edit it out

## Requirements

- Node.js >= 20
- A Discord application (bot token, client ID, and public key)
- A Cloudflare account (for deployment)

## Setup

1. Install dependencies:

   ```sh
   npm install
   ```

2. Copy `.env.example` to `.env` and fill in the credentials. Every tunable
   value — command metadata, emoji formats, status codes, limits, and messages —
   also lives there. Defaults are defined in `src/config.js`, so a missing
   variable won't break the app.

   ```env
   TOKEN=your_bot_token
   CLIENT_ID=your_application_client_id
   DISCORD_PUBLIC_KEY=your_application_public_key
   ```

3. Register the `/emojify` command:

   ```sh
   npm run deploy:commands
   ```

4. For local Worker development, copy `.dev.vars.example` to `.dev.vars` and set the public key:

   ```env
   DISCORD_PUBLIC_KEY=your_application_public_key
   ```

5. Run locally:

   ```sh
   npm run dev
   ```

## Project structure

```text
src/
  config.js              # values, read from .env with defaults
  index.js               # Worker entry point: verify -> route -> execute
  deploy-command.js      # registers the slash command with Discord
  commands/Emojify.js    # the /emojify command
  exceptions/            # AppError categories + error handler
  logs/Logger.js         # tiny structured JSON logger
  utils/converter.js     # text -> regional indicator emojis
  utils/Validator.js     # request signature + input validation
test/
  emojify.test.js        # converter tests
```

## Error categories

Each error has a code, an HTTP status, and a response style:

| Category      | Code                  | Status | Reply       |
| ------------- | --------------------- | ------ | ----------- |
| `VALIDATION`  | `EMOJIFY_VALIDATION`  | 400    | Ephemeral   |
| `AUTH`        | `EMOJIFY_AUTH`        | 401    | HTTP status |
| `METHOD`      | `EMOJIFY_METHOD`      | 405    | HTTP status |
| `COMMAND`     | `EMOJIFY_COMMAND`     | 400    | Ephemeral   |
| `INTERACTION` | `EMOJIFY_INTERACTION` | 400    | Ephemeral   |
| `INTERNAL`    | `EMOJIFY_INTERNAL`    | 500    | Ephemeral   |

Status codes are configurable via `.env` as well.

## Scripts

| Script                    | Description                                  |
| ------------------------- | -------------------------------------------- |
| `npm run dev`             | Start the worker locally with Wrangler       |
| `npm run deploy`          | Deploy the worker to Cloudflare              |
| `npm run deploy:commands` | Register the `/emojify` slash command        |
| `npm run lint`            | Lint the project with ESLint                 |
| `npm run format`          | Format the project with Prettier             |
| `npm run format:check`    | Check formatting without writing changes     |
| `npm test`                | Run the test suite with the Node test runner |

## Deployment

Set the public key as a Worker secret before deploying:

```sh
npx wrangler secret put DISCORD_PUBLIC_KEY
npm run deploy
```

Point the Discord application's Interactions Endpoint URL at the deployed Worker URL.

Non-secret values keep their defaults unless you also set them as Worker
variables. To override one in production, use `npx wrangler var put <NAME>` or
add a `[vars]` block to `wrangler.toml`.

## License

[LICENSE](LICENSE)
