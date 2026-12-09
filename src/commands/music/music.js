import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";
import { formatDuration } from "../../music/manager.js";

function getInput({ message, interaction, args }) {
  if (message) {
    return {
      action: (args[0] || "help").toLowerCase(),
      query: args.slice(1).join(" ").trim(),
      volume: Number(args[1])
    };
  }
  return {
    action: interaction.options.getSubcommand(),
    query: interaction.options.getString("query") || "",
    volume: interaction.options.getInteger("amount")
  };
}

function trackTitle(track) {
  const title = track?.info?.title || "Unknown track";
  const uri = track?.info?.uri;
  return uri ? "[" + title.replace(/[\[\]]/g, "") + "](" + uri + ")" : title;
}

function userVoiceChannel({ message, interaction }) {
  return message ? message.member?.voice?.channel : interaction.member?.voice?.channel;
}

export default {
  data: new SlashCommandBuilder()
    .setName("music")
    .setDescription("Play music and manage the server's music queue.")
    .addSubcommand((sub) => sub.setName("play").setDescription("Play a song or add it to the queue")
      .addStringOption((option) => option.setName("query").setDescription("Song name or supported URL").setRequired(true).setMaxLength(500)))
    .addSubcommand((sub) => sub.setName("pause").setDescription("Pause the current track"))
    .addSubcommand((sub) => sub.setName("resume").setDescription("Resume playback"))
    .addSubcommand((sub) => sub.setName("skip").setDescription("Skip the current track"))
    .addSubcommand((sub) => sub.setName("stop").setDescription("Stop playback, clear the queue, and leave"))
    .addSubcommand((sub) => sub.setName("queue").setDescription("Show the current music queue"))
    .addSubcommand((sub) => sub.setName("volume").setDescription("Set playback volume")
      .addIntegerOption((option) => option.setName("amount").setDescription("Volume from 1 to 100").setRequired(true).setMinValue(1).setMaxValue(100))),
  async execute({ client, message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const reply = (embed) => message
      ? sendEmbed({ message, embed })
      : interaction.deferred
        ? interaction.editReply({ embeds: [embed] })
        : sendEmbed({ interaction, embed });
    const { action, query, volume } = getInput({ message, interaction, args });
    const prefix = client.config.prefix;

    if (!guild) {
      return reply(createEmbed({ title: "Server only", description: "Music commands can only be used inside a server.", color: EmbedColors.warning }));
    }
    if (!client.lavalink) {
      return reply(createEmbed({
        title: "Music is not configured",
        description: "This bot needs a separate Lavalink v4 audio server. Set LAVALINK_HOST, LAVALINK_PORT, LAVALINK_PASSWORD, and LAVALINK_SECURE in the bot's environment, then restart it.",
        color: EmbedColors.warning
      }));
    }
    if (!client.lavalink.useable) {
      return reply(createEmbed({ title: "Audio server unavailable", description: "The Lavalink node is not connected yet. Please try again in a moment.", color: EmbedColors.warning }));
    }

    const invokingMember = message?.member ?? await guild.members.fetch(interaction.user.id).catch(() => null);
    const memberChannel = invokingMember?.voice?.channel ?? userVoiceChannel({ message, interaction });
    if (["play", "pause", "resume", "skip", "stop", "volume"].includes(action) && !memberChannel) {
      return reply(createEmbed({ title: "Join a voice channel", description: "Join a voice channel before using this music command.", color: EmbedColors.warning }));
    }

    let player = client.lavalink.getPlayer(guild.id);
    if (player && memberChannel && player.voiceChannelId && player.voiceChannelId !== memberChannel.id) {
      return reply(createEmbed({ title: "Different voice channel", description: "Join the voice channel where I'm currently playing music.", color: EmbedColors.warning }));
    }

    if (action === "play") {
      if (!query) {
        return reply(createEmbed({ title: "Missing song", description: "Usage: " + prefix + "music play <song name or URL>.", color: EmbedColors.warning }));
      }
      const botMember = guild.members.me ?? await guild.members.fetchMe().catch(() => null);
      const permissions = botMember && memberChannel.permissionsFor(botMember);
      if (!permissions?.has([PermissionFlagsBits.Connect, PermissionFlagsBits.Speak])) {
        return reply(createEmbed({ title: "Missing voice permissions", description: "I need Connect and Speak permissions in your voice channel.", color: EmbedColors.danger }));
      }
      if (interaction && !interaction.deferred && !interaction.replied) await interaction.deferReply({ ephemeral: true });
      if (!player) {
        player = client.lavalink.createPlayer({
          guildId: guild.id,
          voiceChannelId: memberChannel.id,
          textChannelId: message?.channelId ?? interaction.channelId,
          selfDeaf: true,
          volume: 80
        });
      } else {
        player.voiceChannelId = memberChannel.id;
        player.textChannelId = message?.channelId ?? interaction.channelId;
      }
      let result;
      let tracks;
      let isPlaylist;
      try {
        if (!player.connected) await player.connect();
        result = await player.search({ query }, message?.author ?? interaction.user);
        if (!result?.tracks?.length) {
          return reply(createEmbed({ title: "No results", description: "I couldn't find a playable result for that search.", color: EmbedColors.warning }));
        }
        isPlaylist = result.loadType === "playlist" || Boolean(result.playlistInfo?.name);
        tracks = isPlaylist ? result.tracks.slice(0, 100) : [result.tracks[0]];
        await player.queue.add(tracks);
        if (!player.playing) await player.play();
      } catch (error) {
        console.error("[Music] Play request failed:", error);
        return reply(createEmbed({
          title: "Could not start playback",
          description: "The audio server could not process this request. Check that your Lavalink node is online and has a compatible source plugin configured.",
          color: EmbedColors.danger
        }));
      }

      const first = tracks[0];
      return reply(createEmbed({
        title: isPlaylist ? "Playlist added" : "Added to queue",
        description: isPlaylist
          ? "**" + (result.playlistInfo?.name || "Playlist") + "** — " + tracks.length + " tracks added."
          : "**" + (first.info.title || "Unknown track") + "** has been added to the queue.",
        fields: [
          { name: "Requested by", value: (message?.author ?? interaction.user).toString(), inline: true },
          { name: "Queue length", value: String(player.queue.tracks.length + (player.queue.current ? 1 : 0)), inline: true }
        ],
        color: EmbedColors.success,
        thumbnail: first.info.artworkUrl || undefined
      }));
    }

    if (!player) {
      return reply(createEmbed({ title: "Nothing is playing", description: "There isn't an active music player in this server.", color: EmbedColors.warning }));
    }

    if (action === "pause") {
      if (!player.playing || player.paused) return reply(createEmbed({ title: "Already paused", description: "There is no active track to pause.", color: EmbedColors.warning }));
      await player.pause();
      return reply(createEmbed({ title: "Playback paused", description: "Use " + prefix + "music resume to continue.", color: EmbedColors.success }));
    }

    if (action === "resume") {
      if (!player.paused) return reply(createEmbed({ title: "Not paused", description: "Playback is not currently paused.", color: EmbedColors.warning }));
      await player.resume();
      return reply(createEmbed({ title: "Playback resumed", description: "The music is playing again.", color: EmbedColors.success }));
    }

    if (action === "skip") {
      if (!player.queue.current) return reply(createEmbed({ title: "Nothing to skip", description: "There is no current track.", color: EmbedColors.warning }));
      await player.skip();
      return reply(createEmbed({ title: "Track skipped", description: "Moving to the next track.", color: EmbedColors.success }));
    }

    if (action === "stop") {
      await player.destroy();
      client.lavalink.deletePlayer(guild.id);
      return reply(createEmbed({ title: "Playback stopped", description: "The queue was cleared and I left the voice channel.", color: EmbedColors.success }));
    }

    if (action === "queue") {
      const upcoming = player.queue.tracks.slice(0, 10);
      const lines = upcoming.map((track, index) => "**" + (index + 1) + ".** " + trackTitle(track) + " — " + formatDuration(track.info.duration));
      const current = player.queue.current;
      return reply(createEmbed({
        title: "Music queue",
        description: (current ? "**Now playing:** " + trackTitle(current) + "\n\n" : "") +
          (lines.length ? lines.join("\n") : "No upcoming tracks.") +
          (player.queue.tracks.length > 10 ? "\n…and " + (player.queue.tracks.length - 10) + " more." : ""),
        fields: [{ name: "Upcoming tracks", value: String(player.queue.tracks.length), inline: true }],
        color: EmbedColors.primary,
        thumbnail: current?.info?.artworkUrl || undefined
      }));
    }

    if (action === "volume") {
      const amount = message ? volume : interaction.options.getInteger("amount");
      if (!Number.isInteger(amount) || amount < 1 || amount > 100) {
        return reply(createEmbed({ title: "Invalid volume", description: "Choose a volume from 1 to 100. Usage: " + prefix + "music volume 80.", color: EmbedColors.warning }));
      }
      await player.setVolume(amount);
      return reply(createEmbed({ title: "Volume updated", description: "Playback volume is now **" + amount + "%**.", color: EmbedColors.success }));
    }

    return reply(createEmbed({
      title: "Music commands",
      description: [
        prefix + "music play <song> — play or queue a song",
        prefix + "music pause — pause playback",
        prefix + "music resume — resume playback",
        prefix + "music skip — skip the current track",
        prefix + "music stop — stop and leave",
        prefix + "music queue — show the queue",
        prefix + "music volume <1-100> — set volume",
        "",
        "Slash commands are available under /music too."
      ].join("\n"),
      color: EmbedColors.primary
    }));
  }
};
