import { InteractionResponseType } from 'discord-interactions';
import { config } from '../config.js';
import { toEmojiText } from '../utils/converter.js';
import { validateEmojifyInput } from '../utils/Validator.js';
import { logger } from '../logs/Logger.js';

/**
 * The /emojify command.
 *
 * Metadata comes from config so the slash command can be rebranded without
 * editing code.
 */
export const command = {
  data: {
    name: config.command.name,
    description: config.command.description,
    // 0 = GUILD_INSTALL, 1 = USER_INSTALL. Defaults to user install because
    // this is a personal app (kinda)
    integration_types: config.command.integrationTypes,
    // 0 = Guild, 1 = BotDM, 2 = PrivateChannel.
    contexts: config.command.contexts,
    options: [
      {
        name: config.command.option.name,
        description: config.command.option.description,
        type: config.command.option.type, // 3 = STRING
        required: config.command.option.required,
      },
    ],
  },

  async execute(interaction) {
    // Find the text option.
    const rawText =
      interaction.data.options?.find((opt) => opt.name === config.command.option.name)?.value || '';
    const converted = toEmojiText(rawText);

    // If this throws, the error handler turns it into an ephemeral reply.
    validateEmojifyInput(rawText, converted);

    // Log who used it.
    const user = interaction.user || interaction.member?.user;
    logger.info('CommandExecuted', {
      command: config.command.name,
      userId: user?.id,
      context: interaction.guild_id ? 'guild' : 'dm',
    });

    return Response.json({
      type: InteractionResponseType.CHANNEL_MESSAGE_WITH_SOURCE,
      data: { content: converted },
    });
  },
};
