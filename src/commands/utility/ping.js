import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check whether the bot is responding."),
  aliases: ["latency"],
  async execute({ client, message, interaction }) {
    const sent = message
      ? await message.reply("Checking...")
      : await interaction.reply({ content: "Checking...", fetchReply: true });
    const latency = sent.createdTimestamp - (message ?? interaction).createdTimestamp;
    const content = `Pong! WebSocket: ${client.ws.ping}ms | Message: ${latency}ms`;
    if (message) await sent.edit(content);
    else await interaction.editReply(content);
  }
};
