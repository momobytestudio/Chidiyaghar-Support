import { LavalinkManager } from "lavalink-client";
import { createEmbed, EmbedColors } from "../utils/embeds.js";

export function configureMusic(client) {
  const { lavalinkHost, lavalinkPort, lavalinkPassword, lavalinkSecure } = client.config;
  if (!lavalinkHost || !lavalinkPassword) {
    console.log("[Music] Disabled: configure LAVALINK_HOST and LAVALINK_PASSWORD to enable music.");
    return false;
  }

  const manager = new LavalinkManager({
    nodes: [{
      id: "primary",
      host: lavalinkHost,
      port: lavalinkPort,
      authorization: lavalinkPassword,
      secure: lavalinkSecure
    }],
    sendToShard: async (guildId, payload) => {
      const guild = client.guilds.cache.get(guildId);
      if (!guild) return;
      const shard = client.ws.shards.get(guild.shardId);
      if (!shard) {
        console.warn("[Music] Could not find the Discord shard for guild:", guildId);
        return;
      }
      await shard.send(payload);
    },
    client: {
      id: client.config.clientId,
      username: client.user?.username ?? "Chidiyaghar Support"
    },
    autoSkip: true,
    playerOptions: {
      defaultSearchPlatform: "ytsearch",
      clientBasedPositionUpdateInterval: 250,
      volumeDecrementer: 1,
      onDisconnect: { autoReconnect: true, destroyPlayer: false },
      onEmptyQueue: { destroyAfterMs: 30_000 }
    },
    queueOptions: { maxPreviousTracks: 10 }
  });

  client.lavalink = manager;
  client.on("raw", (packet) => manager.sendRawData(packet));

  manager.on("trackStart", (player, track) => {
    const channel = client.channels.cache.get(player.textChannelId);
    if (!channel?.isTextBased()) return;
    const embed = createEmbed({
      title: "Now playing",
      description: track.info.uri
        ? "[" + (track.info.title || "Unknown track") + "](" + track.info.uri + ")"
        : (track.info.title || "Unknown track"),
      fields: [
        { name: "Artist", value: track.info.author || "Unknown", inline: true },
        { name: "Duration", value: track.info.isStream ? "Live stream" : formatDuration(track.info.duration), inline: true }
      ],
      color: EmbedColors.primary,
      thumbnail: track.info.artworkUrl || undefined
    });
    channel.send({ embeds: [embed] }).catch((error) => console.error("[Music] Could not send now-playing embed:", error));
  });

  manager.on("queueEnd", (player) => {
    const channel = client.channels.cache.get(player.textChannelId);
    if (!channel?.isTextBased()) return;
    channel.send({
      embeds: [createEmbed({
        title: "Queue finished",
        description: "There are no more tracks in the queue. I'll leave the voice channel shortly.",
        color: EmbedColors.neutral
      })]
    }).catch((error) => console.error("[Music] Could not send queue-end embed:", error));
  });

  manager.on("trackError", (_player, track, payload) => {
    console.error("[Music] Track error:", track?.info?.title, payload?.exception?.message ?? payload);
  });
  manager.on("trackStuck", (_player, track, payload) => {
    console.warn("[Music] Track stuck:", track?.info?.title, payload);
  });
  manager.nodeManager.on("error", (node, error) => {
    console.error("[Music] Lavalink node error:", node?.id, error);
  });

  return true;
}

export async function initializeMusic(client) {
  if (!client.lavalink) return;
  await client.lavalink.init({ id: client.user.id, username: client.user.username });
  console.log("[Music] Lavalink manager initialized.");
}

export function formatDuration(milliseconds = 0) {
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) return "Unknown";
  const totalSeconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? hours + ":" + String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0")
    : minutes + ":" + String(seconds).padStart(2, "0");
}
