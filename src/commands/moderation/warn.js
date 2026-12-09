import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Warn } from "../../database/models/Warn.js";
import { databaseReady } from "../../database/index.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Issue a warning to a server member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to warn").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for the warning").setRequired(true).setMaxLength(500)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message
      ? message.member.permissions.has(PermissionFlagsBits.ModerateMembers)
      : interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers);
    if (!hasPermission) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Permission denied", description: "You need the **Moderate Members** permission.", color: EmbedColors.danger }) });
    if (!databaseReady) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Database unavailable", description: "Warnings require PostgreSQL. Set `DATABASE_URL` and restart the bot.", color: EmbedColors.danger }) });

    const userId = message ? args[0]?.replace(/[<@!>]/g, "") : interaction.options.getUser("user").id;
    const reason = message ? args.slice(1).join(" ").trim() : interaction.options.getString("reason");
    if (!userId || !reason) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Missing information", description: `Usage: ${message ? `${message.client.config.prefix}warn @member reason` : "/warn user reason"}`, color: EmbedColors.warning }) });
    const user = await guild.client.users.fetch(userId).catch(() => null);
    if (!user) return sendEmbed({ message, interaction, embed: createEmbed({ title: "User not found", description: "I couldn't find that Discord user.", color: EmbedColors.danger }) });

    const record = await Warn.create({
      guildId: guild.id,
      userId,
      moderatorId: message?.author.id ?? interaction.user.id,
      reason
    });
    const total = await Warn.count({ where: { guildId: guild.id, userId } });
    return sendEmbed({
      message,
      interaction,
      embed: createEmbed({
        title: "Warning issued",
        description: `**${user.tag}** has received warning **#${record.id}**.`,
        color: EmbedColors.success,
        fields: [
          { name: "Reason", value: reason },
          { name: "Total warnings", value: String(total), inline: true }
        ]
      })
    });
  }
};
