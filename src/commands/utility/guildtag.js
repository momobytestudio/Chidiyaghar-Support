import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { GuildSettings } from "../../database/models/GuildSettings.js";
import { databaseReady } from "../../database/index.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

export default {
  data: new SlashCommandBuilder()
    .setName("guildtag")
    .setDescription("View Guild Tag information and configure tag roles.")
    .addSubcommand((sub) => sub.setName("info").setDescription("Show this server's available Guild Tag information"))
    .addSubcommandGroup((group) => group.setName("role").setDescription("Configure the role for members using this server's tag")
      .addSubcommand((sub) => sub.setName("set").setDescription("Set the Guild Tag role")
        .addRoleOption((option) => option.setName("role").setDescription("Role to give tag users").setRequired(true)))
      .addSubcommand((sub) => sub.setName("clear").setDescription("Disable Guild Tag role automation"))
      .addSubcommand((sub) => sub.setName("show").setDescription("Show the configured Guild Tag role"))),
  async execute({ client, message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const reply = (embed) => sendEmbed({ message, interaction, embed });
    const action = message ? (args[0] ?? "info").toLowerCase() : interaction.options.getSubcommand();
    const group = message ? args[0]?.toLowerCase() === "role" : interaction.options.getSubcommandGroup(false);
    const subAction = message ? (group ? (args[1] ?? "show").toLowerCase() : action) : action;

    if (group || ["set", "clear", "show"].includes(subAction)) {
      const hasPermission = message
        ? message.member.permissions.has(PermissionFlagsBits.ManageGuild)
        : interaction.memberPermissions?.has(PermissionFlagsBits.ManageGuild);
      if (!hasPermission) {
        return reply(createEmbed({ title: "Permission denied", description: "You need the Manage Server permission to configure Guild Tag roles.", color: EmbedColors.danger }));
      }
      if (!databaseReady || !GuildSettings) {
        return reply(createEmbed({ title: "Database unavailable", description: "Guild Tag role automation requires PostgreSQL. Configure DATABASE_URL and restart the bot.", color: EmbedColors.danger }));
      }

      if (subAction === "set") {
        const role = message
          ? await guild.roles.fetch(args[2]?.replace(/[<@&>]/g, "")).catch(() => null)
          : interaction.options.getRole("role");
        if (!role) return reply(createEmbed({ title: "Role not found", description: "Mention a valid role or provide its role ID.", color: EmbedColors.warning }));
        const botMember = guild.members.me;
        if (!botMember?.permissions.has(PermissionFlagsBits.ManageRoles)) {
          return reply(createEmbed({ title: "Missing bot permission", description: "I need the Manage Roles permission to assign this role.", color: EmbedColors.danger }));
        }
        if (role.id === guild.id || role.managed || role.position >= botMember.roles.highest.position) {
          return reply(createEmbed({ title: "Role cannot be assigned", description: "Choose a normal role below the bot's highest role.", color: EmbedColors.danger }));
        }
        await GuildSettings.upsert({ guildId: guild.id, guildTagRoleId: role.id });
        return reply(createEmbed({ title: "Guild Tag role enabled", description: "Members using this server's official Guild Tag will receive <@&" + role.id + ">.", color: EmbedColors.success }));
      }

      if (subAction === "clear") {
        await GuildSettings.upsert({ guildId: guild.id, guildTagRoleId: null });
        return reply(createEmbed({ title: "Guild Tag role disabled", description: "Guild Tag role automation has been turned off.", color: EmbedColors.success }));
      }

      if (subAction === "show") {
        const settings = await GuildSettings.findByPk(guild.id);
        const role = settings?.guildTagRoleId ? await guild.roles.fetch(settings.guildTagRoleId).catch(() => null) : null;
        return reply(createEmbed({ title: "Guild Tag role", description: role ? "Configured role: <@&" + role.id + ">" : "No Guild Tag role is configured.", color: EmbedColors.primary }));
      }
    }

    if (subAction !== "info") {
      return reply(createEmbed({ title: "Guild Tag usage", description: "Use " + client.config.prefix + "guildtag info, " + client.config.prefix + "guildtag role set @role, " + client.config.prefix + "guildtag role show, or " + client.config.prefix + "guildtag role clear. Slash commands: /guildtag info and /guildtag role.", color: EmbedColors.warning }));
    }

    const profile = client.guildTagProfiles?.get(guild.id);
    const tagText = profile?.tag ? "`" + profile.tag + "`" : "Not exposed in this session's server profile data";
    const settings = databaseReady && GuildSettings ? await GuildSettings.findByPk(guild.id).catch(() => null) : null;
    const role = settings?.guildTagRoleId ? await guild.roles.fetch(settings.guildTagRoleId).catch(() => null) : null;
    return reply(createEmbed({
      title: "Guild Tag information",
      description: [
        "**Server:** " + guild.name,
        "**Tag:** " + tagText,
        "**Automation role:** " + (role ? "<@&" + role.id + ">" : "Not configured"),
        "",
        "Discord controls official tag availability and editing. This bot can detect members using the tag when discord includes that information in gateway updates."
      ].join("\n"),
      color: EmbedColors.primary
    }));
  }
};
