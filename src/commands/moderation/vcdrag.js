import { ChannelType, PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

function parseChannelId(value) {
  return value?.match(/^<#(\d+)>$/)?.[1] ?? value;
}

export default {
  data: new SlashCommandBuilder()
    .setName("vcdrag")
    .setDescription("Move a member into your voice channel or another voice channel.")
    .setDefaultMemberPermissions(PermissionFlagsBits.MoveMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to move").setRequired(true))
    .addChannelOption((option) => option.setName("channel").setDescription("Destination voice channel (defaults to your current channel)")
      .addChannelTypes(ChannelType.GuildVoice, ChannelType.GuildStageVoice)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const actorUser = message?.author ?? interaction.user;
    const actor = message?.member ?? await guild.members.fetch(actorUser.id).catch(() => null);
    const hasPermission = actor && (message
      ? actor.permissions.has(PermissionFlagsBits.MoveMembers)
      : interaction.memberPermissions?.has(PermissionFlagsBits.MoveMembers));

    if (!hasPermission) {
      return sendEmbed({ message, interaction, embed: createEmbed({
        title: "Permission denied",
        description: "You need the **Move Members** permission to use this command.",
        color: EmbedColors.danger
      }) });
    }

    const targetId = message ? args[0]?.replace(/[<@!>]/g, "") : interaction.options.getUser("user")?.id;
    const target = targetId ? await guild.members.fetch(targetId).catch(() => null) : null;
    if (!target) {
      return sendEmbed({ message, interaction, embed: createEmbed({
        title: "Member not found",
        description: "Mention a server member or provide their user ID.",
        color: EmbedColors.danger
      }) });
    }

    const sourceChannel = target.voice.channel;
    if (!sourceChannel) {
      return sendEmbed({ message, interaction, embed: createEmbed({
        title: "Member is not in voice",
        description: "**" + target.user.tag + "** must be connected to a voice channel first.",
        color: EmbedColors.warning
      }) });
    }

    let destination = null;
    if (message) {
      const channelId = parseChannelId(args[1]);
      destination = channelId ? await guild.channels.fetch(channelId).catch(() => null) : actor.voice?.channel;
    } else {
      destination = interaction.options.getChannel("channel") ?? actor.voice?.channel;
    }

    if (!destination || ![ChannelType.GuildVoice, ChannelType.GuildStageVoice].includes(destination.type)) {
      return sendEmbed({ message, interaction, embed: createEmbed({
        title: "Destination required",
        description: "Join a voice channel first, or specify a valid voice channel as the destination.",
        color: EmbedColors.warning
      }) });
    }
    if (destination.id === sourceChannel.id) {
      return sendEmbed({ message, interaction, embed: createEmbed({
        title: "Already in that channel",
        description: "**" + target.user.tag + "** is already connected to " + destination.toString() + ".",
        color: EmbedColors.warning
      }) });
    }

    const botMember = guild.members.me ?? await guild.members.fetchMe().catch(() => null);
    const required = PermissionFlagsBits.MoveMembers;
    const actorCanMove = actor.permissionsIn(sourceChannel).has(required) && actor.permissionsIn(destination).has(required);
    const botCanMove = botMember
      && botMember.permissionsIn(sourceChannel).has(required)
      && botMember.permissionsIn(destination).has(required)
      && botMember.permissionsIn(destination).has(PermissionFlagsBits.Connect);

    if (!actorCanMove || !botCanMove) {
      return sendEmbed({ message, interaction, embed: createEmbed({
        title: "Missing voice permissions",
        description: "You and the bot need **Move Members** access in both voice channels. The bot also needs **Connect** permission in the destination channel.",
        color: EmbedColors.danger
      }) });
    }

    await target.voice.setChannel(destination, "Moved by " + actorUser.tag);
    return sendEmbed({ message, interaction, embed: createEmbed({
      title: "Member moved",
      description: "**" + target.user.tag + "** was moved from " + sourceChannel.toString() + " to " + destination.toString() + ".",
      color: EmbedColors.success
    }) });
  }
};
