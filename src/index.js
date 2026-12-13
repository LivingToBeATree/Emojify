import { InteractionType, InteractionResponseType } from 'discord-interactions';
import { config } from './config.js';
import { AppError, ErrorCategory } from './exceptions/AppError.js';
import { handleError } from './exceptions/ErrorHandler.js';
import { validateDiscordRequest } from './utils/Validator.js';
import { command as emojifyCommand } from './commands/Emojify.js';

// Tiny router.
const commands = new Map([[emojifyCommand.data.name, emojifyCommand]]);

/**
 * Cloudflare Worker entry point.
 *
 * Flow: verify -> route -> execute -> catch.
 */
export default {
  async fetch(request, env) {
    try {
      // Verify first.
      const interaction = await validateDiscordRequest(request, env.DISCORD_PUBLIC_KEY);

      // Respond to Discord's PING verification request.
      if (interaction.type === InteractionType.PING) {
        return Response.json({ type: InteractionResponseType.PONG });
      }

      // Slash commands.
      if (interaction.type === InteractionType.APPLICATION_COMMAND) {
        const command = commands.get(interaction.data.name);
        if (!command) {
          throw new AppError(config.messages.unknownCommand, ErrorCategory.COMMAND);
        }
        return await command.execute(interaction);
      }

      // If it's not a ping or a command, I don't know what it is either.
      throw new AppError(config.messages.unsupportedInteraction, ErrorCategory.INTERACTION);
    } catch (err) {
      // Error catcher. The handler decides log level and response.
      return handleError(err);
    }
  },
};
