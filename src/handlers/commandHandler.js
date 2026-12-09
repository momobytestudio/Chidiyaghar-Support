import { Events } from "discord.js";
import { errorEmbed } from "../utils/embeds.js";

export function attachCommandHandlers(client) {
  client.on(Events.MessageCreate, async (message) => {
    if (!message.inGuild() || message.author.bot) return;
    const prefix = client.config.prefix;
    if (!message.content.startsWith(prefix)) return;

    const input = message.content.slice(prefix.length).trim();
    if (!input) return;
    const [name, ...args] = input.match(/"[^"]+"|'[^']+'|\\S+/g) ?? [];
    const commandName = name?.toLowerCase();
    const resolvedName = client.aliases.get(commandName) ?? commandName;
    const command = client.commands.get(resolvedName);
    if (!command) return;

    try {
      await command.execute({ client, message, args: args.map((arg) => arg.replace(/^["']|["']$/g, "")), prefix });
    } catch (error) {
      console.error(`[Command: ${resolvedName}]`, error);
      await message.reply({ embeds: [errorEmbed("The command could not be completed. Please try again.")] }).catch(() => {});
    }
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;

    try {
      await command.execute({ client, interaction, args: [] });
    } catch (error) {
      console.error(`[Slash command: ${interaction.commandName}]`, error);
      const payload = { embeds: [errorEmbed("The command could not be completed. Please try again.")], ephemeral: true };
      if (interaction.replied || interaction.deferred) {
        await interaction.followUp(payload).catch(() => {});
      } else {
        await interaction.reply(payload).catch(() => {});
      }
    }
  });
}
