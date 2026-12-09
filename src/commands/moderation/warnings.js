import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Warn } from "../../database/models/Warn.js";
import { databaseReady } from "../../database/index.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View a member's warnings.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member whose warnings to view").setRequired(true)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message
      ? message.member.permissions.has(PermissionFlagsBits.ModerateMembers)
      : interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers);
    if (!hasPermission) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Permission denied", description: "You need the **Moderate Members** permission.", color: EmbedColors.danger }) });
    if (!databaseReady) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Database unavailable", description: "Warnings require a working PostgreSQL connection.", color: EmbedColors.danger }) });

    const userId = message ? args[0]?.replace(/[<@!>]/g, "") : interaction.options.getUser("user").id;
    if (!userId) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Missing member", description: "Usage: ,warnings @member", color: EmbedColors.warning }) });
    const records = await Warn.findAll({ where: { guildId: guild.id, userId }, order: [["createdAt", "DESC"]], limit: 10 });
    if (!records.length) return sendEmbed({ message, interaction, embed: createEmbed({ title: "No warnings found", description: `<@${userId}> has no recorded warnings.`, color: EmbedColors.neutral }) });

    const lines = records.map((warning) => `**#${warning.id}** — ${warning.reason}\nModerator: <@${warning.moderatorId}>`);
    return sendEmbed({
      message,
      interaction,
      embed: createEmbed({
        title: "Member warnings",
        description: `Latest warnings for <@${userId}>:\n\n${lines.join("\n\n")}`,
        color: EmbedColors.primary,
        fields: [{ name: "Records shown", value: String(records.length), inline: true }]
      })
    });
  }
};
