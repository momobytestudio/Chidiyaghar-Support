import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { Warn } from "../../database/models/Warn.js";
import { databaseReady } from "../../database/index.js";

export default {
  data: new SlashCommandBuilder()
    .setName("warnings")
    .setDescription("View a member's warnings.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption((option) => option.setName("user").setDescription("Member whose warnings to view").setRequired(true)),
  async execute({ message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message ? message.member.permissions.has(PermissionFlagsBits.BanMembers) : interaction.memberPermissions?.has(PermissionFlagsBits.BanMembers);
    const reply = (content) => message ? message.reply(content) : interaction.reply({ content, ephemeral: true });
    if (!hasPermission) return reply("You need the **Moderate Members** permission.");
    if (!databaseReady) return reply("Warnings need a database. Set DATABASE_URL and restart the bot first.");

    const userId = message ? args[0]?.replace(/[<@!>]/g, "") : interaction.options.getUser("user").id;
    if (!userId) return reply("Usage: ,warnings @member");
    const records = await Warn.findAll({ where: { guildId: guild.id, userId }, order: [["createdAt", "DESC"]], limit: 10 });
    if (!records.length) return reply("That member has no recorded warnings.");
    const lines = records.map((warning) => `#${warning.id} — ${warning.reason} (Moderator: <@${warning.moderatorId}>)`);
    return reply(`**Latest warnings for <@${userId}>**\n${lines.join("\n")}`);
  }
};
