import { GatewayDispatchEvents, PermissionFlagsBits } from "discord.js";
import { GuildSettings } from "../database/models/GuildSettings.js";
import { databaseReady } from "../database/index.js";

async function syncGuildTagRole(client, payload) {
  if (!databaseReady || !GuildSettings) return;

  const guildId = payload.guild_id;
  const userId = payload.user?.id;
  if (!guildId || !userId || !payload.user || !Object.hasOwn(payload.user, "primary_guild")) return;
  const primaryGuild = payload.user.primary_guild;

  try {
    const settings = await GuildSettings.findByPk(guildId);
    if (!settings?.guildTagRoleId) return;

    const guild = client.guilds.cache.get(guildId);
    if (!guild) return;

    const role = await guild.roles.fetch(settings.guildTagRoleId).catch(() => null);
    const botMember = guild.members.me;
    if (!role || !botMember ||
      !botMember.permissions.has(PermissionFlagsBits.ManageRoles) ||
      role.position >= botMember.roles.highest.position) {
      console.warn("[Guild Tag] Configured role is missing or cannot be managed.");
      return;
    }

    const member = await guild.members.fetch(userId).catch(() => null);
    if (!member || member.user.bot) return;

    const isUsingThisGuildTag =
      primaryGuild?.identity_guild_id === guildId &&
      primaryGuild?.identity_enabled === true;

    if (isUsingThisGuildTag && !member.roles.cache.has(role.id)) {
      await member.roles.add(role, "Member enabled this server's Guild Tag");
    } else if (!isUsingThisGuildTag && member.roles.cache.has(role.id)) {
      await member.roles.remove(role, "Member stopped using this server's Guild Tag");
    }
  } catch (error) {
    console.error("[Guild Tag] Failed to synchronize member role:", error);
  }
}

export function attachGuildTag(client) {
  // discord.js exposes unprocessed Gateway dispatches through Client#raw.
  // The raw payload is needed because the high-level GuildMember object may
  // not preserve every user field used by Guild Tag detection.
  client.on("raw", (packet) => {
    if (
      packet?.t === GatewayDispatchEvents.GuildMemberUpdate ||
      packet?.t === GatewayDispatchEvents.GuildMemberAdd
    ) {
      void syncGuildTagRole(client, packet.d ?? {});
    }
  });
}
