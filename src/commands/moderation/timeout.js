import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";
import { canModerateTarget, getModerationContext, parseDuration } from "../../utils/moderation.js";

export default {
  data: new SlashCommandBuilder()
    .setName("timeout")
    .setDescription("Temporarily prevent a member from interacting.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to timeout").setRequired(true))
    .addStringOption((option) => option.setName("duration").setDescription("Duration such as 10m, 2h, or 1d").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for the timeout").setMaxLength(500)),
  async execute({ message, interaction, args }) {
    const { actor, actorUser, target, botMember } = await getModerationContext({ message, interaction, args });
    const hasPermission = message ? message.member.permissions.has(PermissionFlagsBits.ModerateMembers) : interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers);
    const durationInput = message ? args[1] : interaction.options.getString("duration");
    const duration = parseDuration(durationInput);
    const reason = message ? args.slice(2).join(" ").trim() || "No reason provided" : interaction.options.getString("reason") ?? "No reason provided";

    if (!hasPermission) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Permission denied", description: "You need the **Moderate Members** permission.", color: EmbedColors.danger }) });
    if (!target) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Member not found", description: "Mention a server member or provide their user ID.", color: EmbedColors.danger }) });
    if (!duration) return sendEmbed({ message, interaction, embed: createEmbed({ title: "Invalid duration", description: "Use 30s, 10m, 2h, or 1d. The maximum is 28 days.", color: EmbedColors.danger }) });
    if (!canModerateTarget({ actor, target, botMember }) || !target.moderatable) {
      return sendEmbed({ message, interaction, embed: createEmbed({ title: "Unable to timeout member", description: "The target must be below both your highest role and my highest role. You cannot timeout yourself, the server owner, or the bot.", color: EmbedColors.danger }) });
    }
    await target.timeout(duration, reason + " | Moderator: " + actorUser.tag);
    return sendEmbed({ message, interaction, embed: createEmbed({
      title: "Member timed out",
      description: "**" + target.user.tag + "** has been timed out for **" + durationInput + "**.",
      color: EmbedColors.success,
      fields: [{ name: "Reason", value: reason }]
    }) });
  }
};
