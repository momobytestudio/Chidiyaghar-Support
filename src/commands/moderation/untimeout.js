import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";
import { canModerateTarget, getModerationContext } from "../../utils/moderation.js";

export default {
  data: new SlashCommandBuilder()
    .setName("untimeout")
    .setDescription("Remove a member's active timeout.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to untimeout").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for removing the timeout").setMaxLength(500)),
  async execute({ message, interaction, args }) {
    const { actor, actorUser, target, botMember } = await getModerationContext({ message, interaction, args });
    const hasPermission = message ? message.member.permissions.has(PermissionFlagsBits.ModerateMembers) : interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers);
    const reason = message ? args.slice(1).join(" ").trim() || "No reason provided" : interaction.options.getString("reason") ?? "No reason provided";

    if (!hasPermission) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Permission denied", description: "You need the **Moderate Members** permission.", color: EmbedColors.danger }) });
    if (!target) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Member not found", description: "Mention a server member or provide their user ID.", color: EmbedColors.danger }) });
    if (!canModerateTarget({ actor, target, botMember }) || !target.moderatable) {
      return sendEmbed({ message, interaction, embed: createEmbed({ title: "Unable to remove timeout", description: "The target must be below both your highest role and my highest role. You cannot moderate yourself, the server owner, or the bot.", color: EmbedColors.danger }) });
    }
    if (!target.communicationDisabledUntilTimestamp) {
      return sendEmbed({ message, interaction, embed: createEmbed({ title: "No active timeout", description: "**" + target.user.tag + "** is not currently timed out.", color: EmbedColors.warning }) });
    }
    await target.timeout(null, reason + " | Moderator: " + actorUser.tag);
    return sendEmbed({ message, interaction, embed: createEmbed({
      title: "Timeout removed",
      description: "The timeout for **" + target.user.tag + "** has been removed.",
      color: EmbedColors.success,
      fields: [{ name: "Reason", value: reason }]
    }) });
  }
};
