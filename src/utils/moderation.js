import { PermissionFlagsBits } from "discord.js";

export async function getModerationContext({ message, interaction, args, optionName = "user" }) {
  const guild = message?.guild ?? interaction?.guild;
  const actorUser = message?.author ?? interaction?.user;
  const actor = message?.member ?? await guild.members.fetch(actorUser.id).catch(() => null);
  const targetId = message ? args[0]?.replace(/[<@!>]/g, "") : interaction.options.getUser(optionName)?.id;
  const target = targetId ? await guild.members.fetch(targetId).catch(() => null) : null;
  const botMember = guild.members.me ?? await guild.members.fetchMe().catch(() => null);
  return { guild, actor, actorUser, target, botMember };
}

export function canModerateTarget({ actor, target, botMember }) {
  if (!actor || !target || !botMember) return false;
  if (target.id === actor.id || target.id === botMember.id || target.id === target.guild.ownerId) return false;
  const actorIsAdmin = actor.permissions.has(PermissionFlagsBits.Administrator);
  if (!actorIsAdmin && actor.roles.highest.comparePositionTo(target.roles.highest) <= 0) return false;
  return botMember.roles.highest.comparePositionTo(target.roles.highest) > 0;
}

export function parseDuration(input) {
  const match = /^(\d+)(s|m|h|d)$/i.exec(String(input ?? "").trim());
  if (!match) return null;
  const amount = Number(match[1]);
  const unit = match[2].toLowerCase();
  const multiplier = { s: 1000, m: 60000, h: 3600000, d: 86400000 }[unit];
  const duration = amount * multiplier;
  return Number.isSafeInteger(duration) && duration > 0 && duration <= 28 * 86400000 ? duration : null;
}
