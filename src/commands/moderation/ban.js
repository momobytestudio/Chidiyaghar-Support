import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from this server.")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to ban").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for the ban").setMaxLength(500)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message
      ? message.member.permissions.has(PermissionFlagsBits.BanMembers)
      : interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers);
    const target = message
      ? await guild.members.fetch(args[0]?.replace(/[<@!>]/g, "")).catch(() => null)
      : await guild.members.fetch(interaction.options.getUser("user").id).catch(() => null);
    const reason = message ? args.slice(1).join(" ").trim() || "No reason provided" : interaction.options.getString("reason") ?? "No reason provided";

    if (!hasPermission) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Permission denied", description: "You need the **Ban Members** permission.", color: EmbedColors.danger }) });
    if (!target) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Member not found", description: "I couldn't find that member. Mention them or provide their user ID.", color: EmbedColors.danger }) });
    if (!target.bannable) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Unable to ban member", description: "Check my **Ban Members** permission and make sure my highest role is above the target member.", color: EmbedColors.danger }) });

    await target.ban({ reason: `${reason} | Moderator: ${message?.author.tag ?? interaction.user.tag}` });
    return sendEmbed({
      message,
      interaction,
      embed: createEmbed({
        title: "Member banned",
        description: `**${target.user.tag}** has been banned from this server.`,
        color: EmbedColors.success,
        fields: [{ name: "Reason", value: reason }]
      })
    });
  }
};
