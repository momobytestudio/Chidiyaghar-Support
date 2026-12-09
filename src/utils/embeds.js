import { EmbedBuilder } from "discord.js";

export const EmbedColors = Object.freeze({
  primary: 0x5865F2,
  success: 0x57F287,
  warning: 0xFEE75C,
  danger: 0xED4245,
  neutral: 0x2B2D31
});

export function createEmbed({ title, description, color = EmbedColors.primary, fields = [], thumbnail, image, footer = true } = {}) {
  const embed = new EmbedBuilder()
    .setColor(color)
    .setTimestamp();

  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (fields.length) embed.addFields(fields);
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (image) embed.setImage(image);
  if (footer) embed.setFooter({ text: "Chidiyaghar Support" });
  return embed;
}

export async function sendEmbed({ message, interaction, embed, ephemeral = true }) {
  if (message) return message.reply({ embeds: [embed] });
  if (!interaction) throw new Error("sendEmbed requires a message or interaction.");
  const payload = { embeds: [embed], ephemeral };
  if (interaction.replied || interaction.deferred) {
    return interaction.followUp(payload);
  }
  return interaction.reply(payload);
}

export async function editEmbed({ message, interaction, embed }) {
  if (message) return message.edit({ embeds: [embed], content: "" });
  if (!interaction) throw new Error("editEmbed requires a message or interaction.");
  return interaction.editReply({ embeds: [embed], content: "" });
}

export function errorEmbed(description, title = "Something went wrong") {
  return createEmbed({ title, description, color: EmbedColors.danger });
}

export function successEmbed(description, title = "Success") {
  return createEmbed({ title, description, color: EmbedColors.success });
}
