import { SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, editEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check whether the bot is responding."),
  aliases: ["latency"],
  async execute({ client, message, interaction }) {
    const startedAt = Date.now();
    const loading = createEmbed({
      title: "Checking connection...",
      description: "Measuring bot response time.",
      color: EmbedColors.neutral
    });
    const sent = message
      ? await message.reply({ embeds: [loading] })
      : await interaction.reply({ embeds: [loading], fetchReply: true });

    const latency = Date.now() - startedAt;
    const result = createEmbed({
      title: "Pong!",
      color: EmbedColors.success,
      fields: [
        { name: "WebSocket", value: `${client.ws.ping} ms`, inline: true },
        { name: "Response", value: `${latency} ms`, inline: true }
      ]
    });
    if (message) await editEmbed({ message: sent, embed: result });
    else await editEmbed({ interaction, embed: result });
  }
};
