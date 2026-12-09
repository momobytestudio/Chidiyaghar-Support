import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show the available bot commands."),
  aliases: ["commands"],
  async execute({ client, message, interaction, prefix }) {
    const lines = [...client.commands.values()]
      .map((command) => `**${command.data.name}** — ${command.data.description}`)
      .sort((a, b) => a.localeCompare(b));
    const content = `**Chidiyaghar Support — Commands**\n${lines.join("\n")}\n\nPrefix: \`${prefix ?? client.config.prefix}\` | Slash commands are also supported.`;
    if (message) await message.reply(content);
    else await interaction.reply({ content, ephemeral: true });
  }
};
