import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Warn } from "../../database/models/Warn.js";
import { databaseReady } from "../../database/index.js";

export default {
  data: new SlashCommandBuilder()
    .setName("warn")
    .setDescription("Issue a warning to a server member.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member to warn").setRequired(true))
    .addStringOption((option) => option.setName("reason").setDescription("Reason for the warning").setRequired(true).setMaxLength(500)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message ? message.member.permissions.has(PermissionFlagsBits.BanMembers) : interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers);
    const reply = async (content) => message ? message.reply(content) : interaction.reply({ content, ephemeral: true });
    if (!hasPermission) return reply("You need the **Moderate Members** permission.");
    if (!databaseReady) return reply("Warnings need a database. Set DATABASE_URL and restart the bot first.");

    const userId = message ? args[0]?.replace(/[<@!>]/g, "") : interaction.options.getUser("user").id;
    const reason = message ? args.slice(1).join(" ").trim() : interaction.options.getString("reason");
    if (!userId || !reason) return reply(`Usage: ${message ? clientPrefix(message)}warn @member reason`);
    const user = await guild.client.users.fetch(userId).catch(() => null);
    if (!user) return reply("I couldn't find that Discord user.");

    const record = await Warn.create({
      guildId: guild.id,
      userId,
      moderatorId: message?.author.id ?? interaction.user.id,
      reason
    });
    const total = await Warn.count({ where: { guildId: guild.id, userId } });
    return reply(`Warning #${record.id} issued to **${user.tag}**. They now have **${total}** warning(s). Reason: ${reason}`);
  }
};

function clientPrefix(message) {
  return message.client.config.prefix;
}
