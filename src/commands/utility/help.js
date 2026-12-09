import { SlashCommandBuilder } from "discord.js";
import { createEmbed, sendEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show the available bot commands."),
  aliases: ["commands"],
  async execute({ client, message, interaction, prefix }) {
    const commands = [...client.commands.values()]
      .map((command) => ({ name: command.data.name, description: command.data.description }))
      .sort((a, b) => a.name.localeCompare(b.name));
    const embed = createEmbed({
      title: "Chidiyaghar Support — Help",
      description: commands.map((command) => `**${command.name}**\n${command.description}`).join("\n\n") || "No commands are loaded yet.",
      fields: [
        { name: "Prefix", value: `\`${prefix ?? client.config.prefix}\``, inline: true },
        { name: "Command types", value: "Prefix + Slash", inline: true }
      ]
    });
    return sendEmbed({ message, interaction, embed });
  }
};
