import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ban")
    .setDescription("Ban a member from this server.")
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to ban").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for the ban").setMaxLength(500)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message ? message.member.permissions.has(PermissionFlagsBits.BanMembers) : interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers);
    const target = message
      ? await guild.members.fetch(args[0]?.replace(/[<@!>]/g, "")).catch(() => null)
      : await guild.members.fetch(interaction.options.getUser("user").id).catch(() => null);
    const reason = message ? args.slice(1).join(" ").trim() : interaction.options.getString("reason") ?? "No reason provided";
    const reply = async (content) => message ? message.reply(content) : interaction.reply({ content, ephemeral: true });

    if (!hasPermission) return reply("You need the **Ban Members** permission.");
    if (!target) return reply("I couldn't find that member. Use their user ID or mention them.");
    if (!target.bannable) return reply("I can't ban that member. Check my role position and permissions.");
    await target.ban({ reason: `${reason} | Moderator: ${message?.author.tag ?? interaction.user.tag}` });
    return reply(`Banned **${target.user.tag}**. Reason: ${reason}`);
  }
};
