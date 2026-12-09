import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Warn } from "../../database/models/Warn.js";
import { databaseReady } from "../../database/index.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("clearwarnings")
    .setDescription("Clear all warnings for a member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member whose warnings to clear").setRequired(true)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message
      ? message.member.permissions.has(PermissionFlagsBits.ModerateMembers)
      : interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers);
    if (!hasPermission) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Permission denied", description: "You need the **Moderate Members** permission.", color: EmbedColors.danger }) });
    if (!databaseReady) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Database unavailable", description: "Warnings require a working PostgreSQL connection.", color: EmbedColors.danger }) });

    const userId = message ? args[0]?.replace(/[<@!>]/g, "") : interaction.options.getUser("user").id;
    if (!userId) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Missing member", description: "Usage: ,clearwarnings @member", color: EmbedColors.warning }) });
    const deleted = await Warn.destroy({ where: { guildId: guild.id, userId } });
    return sendEmbed({
      message,
      interaction,
      embed: createEmbed({
        title: "Warnings cleared",
        description: `Removed **${deleted}** warning(s) from <@${userId}>.`,
        color: EmbedColors.success
      })
    });
  }
};
