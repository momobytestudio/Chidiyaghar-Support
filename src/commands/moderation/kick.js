import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";
import { canModerateTarget, getModerationContext } from "../../utils/moderation.js";

export default {
  data: new SlashCommandBuilder()
    .setName("kick")
    .setDescription("Kick a member from this server.")
    .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to kick").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for the kick").setMaxLength(500)),
  async execute({ message, interaction, args }) {
    const { actor, actorUser, target, botMember } = await getModerationContext({ message, interaction, args });
    const hasPermission = message ? message.member.permissions.has(PermissionFlagsBits.KickMembers) : interaction.memberPermissions?.has(PermissionFlagsBits.KickMembers);
    const reason = message ? args.slice(1).join(" ").trim() || "No reason provided" : interaction.options.getString("reason") ?? "No reason provided";

    if (!hasPermission) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Permission denied", description: "You need the **Kick Members** permission.", color: EmbedColors.danger }) });
    if (!target) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Member not found", description: "Mention a server member or provide their user ID.", color: EmbedColors.danger }) });
    if (!canModerateTarget({ actor, target, botMember }) || !target.kickable) {
      return sendEmbed({ message, interaction, embed: createEmbed({ title: "Unable to kick member", description: "The target must be below both your highest role and my highest role. You cannot kick yourself, the server owner, or the bot.", color: EmbedColors.danger }) });
    }
    await target.kick(reason + " | Moderator: " + actorUser.tag);
    return sendEmbed({ message, interaction, embed: createEmbed({
      title: "Member kicked",
      description: "**" + target.user.tag + "** has been kicked from this server.",
      color: EmbedColors.success,
      fields: [{ name: "Reason", value: reason }]
    }) });
  }
};
