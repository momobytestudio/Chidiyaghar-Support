import { Events, PermissionFlagsBits } from "discord.js";
import { GuildSettings } from "../database/models/GuildSettings.js";
import { databaseReady } from "../database/index.js";

export function attachAutorole(client) {
  client.on(Events.GuildMemberAdd, async (member) => {
    if (!databaseReady || !GuildSettings) return;
    try {
      const settings = await GuildSettings.findByPk(member.guild.id);
      if (!settings?.autoroleRoleId) return;
      const role = await member.guild.roles.fetch(settings.autoroleRoleId).catch(() => null);
      const botMember = member.guild.members.me;
      if (!role || !botMember || !botMember.permissions.has(PermissionFlagsBits.ManageRoles) || role.position >= botMember.roles.highest.position) {
        console.warn("[Autorole] Configured role is missing or above the bot's role.");
        return;
      }
      await member.roles.add(role, "Configured autorole");
    } catch (error) {
      console.error("[Autorole] Failed to assign role:", error);
    }
  });
}
