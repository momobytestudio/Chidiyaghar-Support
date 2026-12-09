import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { GuildSettings } from "../../database/models/GuildSettings.js";
import { databaseReady } from "../../database/index.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("autorole")
    .setDescription("Configure the role automatically given to new members.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addSubcommand((sub) => sub.setName("set").setDescription("Set the new-member autorole")
      .addRoleOption((option) => option.setName("role").setDescription("Role to assign to new members").setRequired(true)))
    .addSubcommand((sub) => sub.setName("clear").setDescription("Disable autorole"))
    .addSubcommand((sub) => sub.setName("show").setDescription("Show the current autorole")),
  async execute({ client, message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const hasPermission = message
      ? message.member.permissions.has(PermissionFlagsBits.ManageGuild)
      : interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);
    const reply = (embed) => sendEmbed({ message, interaction, embed });
    if (!hasPermission) return reply(createEmbed({ title: "Permission denied", description: "You need the Manage Server permission.", color: EmbedColors.danger }));
    if (!databaseReady || !GuildSettings) return reply(createEmbed({ title: "Database unavailable", description: "Autorole requires PostgreSQL. Configure DATABASE_URL and restart the bot.", color: EmbedColors.danger }));

    const action = message ? (args[0] ?? "show").toLowerCase() : interaction.options.getSubcommand();
    if (action === "set") {
      const role = message
        ? await guild.roles.fetch(args[1]?.replace(/[<@&>]/g, "")).catch(() => null)
        : interaction.options.getRole("role");
      if (!role) return reply(createEmbed({ title: "Role not found", description: "Mention a valid role or provide its role ID.", color: EmbedColors.warning }));
      const botMember = guild.members.me;
      if (!botMember?.permissions.has(PermissionFlagsBits.ManageRoles)) {
        return reply(createEmbed({ title: "Missing bot permission", description: "I need the **Manage Roles** permission to assign an autorole.", color: EmbedColors.danger }));
      }
      if (role.id === guild.id || role.managed || role.position >= botMember.roles.highest.position) {
        return reply(createEmbed({ title: "Role cannot be assigned", description: "Choose a normal role below the bot's highest role.", color: EmbedColors.danger }));
      }
      await GuildSettings.upsert({ guildId: guild.id, autoroleRoleId: role.id });
      return reply(createEmbed({ title: "Autorole enabled", description: "New members will receive <@" + "&" + role.id + "> when they join.", color: EmbedColors.success }));
    }

    if (action === "clear" || action === "disable" || action === "off") {
      await GuildSettings.upsert({ guildId: guild.id, autoroleRoleId: null });
      return reply(createEmbed({ title: "Autorole disabled", description: "New members will no longer receive an automatic role.", color: EmbedColors.success }));
    }

    if (action === "show") {
      const settings = await GuildSettings.findByPk(guild.id);
      const role = settings?.autoroleRoleId ? await guild.roles.fetch(settings.autoroleRoleId).catch(() => null) : null;
      return reply(createEmbed({
        title: "Autorole settings",
        description: role ? "Current autorole: <@" + "&" + role.id + ">" : "No autorole is currently configured.",
        color: EmbedColors.primary
      }));
    }

    return reply(createEmbed({ title: "Autorole usage", description: "Prefix: " + client.config.prefix + "autorole set @role | " + client.config.prefix + "autorole show | " + client.config.prefix + "autorole clear. Slash: /autorole set, /autorole show, /autorole clear.", color: EmbedColors.warning }));
  }
};
