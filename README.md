<div align="center">

# Chidiyaghar Support

A self-hosted, open source Discord support and moderation bot built with **Node.js** and **Discord.js v14**.  
Designed for server moderation, member automation, music playback, and custom embeds.

[![Node.js](https://img.shields.io/badge/Node.js-20.18%2B-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![GitHub Actions](https://github.com/momobytestudio/Chidiyaghar-Support/actions/workflows/node-checks.yml/badge.svg)](https://github.com/momobytestudio/Chidiyaghar-Support/actions/workflows/node-checks.yml)

</div>

---

## Overview

Chidiyaghar Support is a self-hostable Discord bot that combines essential moderation and server-management tools in one project. It supports **prefix commands** (default: `,`) and **slash commands** through a unified hybrid command system.

Each server owner runs their own instance using their own Discord application credentials, hosting, and optional PostgreSQL database. The project is designed to be forked and independently operated — it does not rely on the maintainer's hosting or database.

All user-facing bot responses use a consistent **Discord embed** style.

---

## Features

### Moderation

Essential tools for keeping a Discord server safe and organized.

- Ban and kick members with optional reasons
- Timeout and remove timeouts (up to 28 days)
- Issue, view, and clear persistent member warnings
- Move members between voice channels with permission and role-hierarchy checks

### Member Automation

Automatically manage roles as members join or update their server identity.

- **Autorole** — assign a configured role when a member joins
- **Guild Tag role automation** — assign or remove a configured role when a member enables or disables this server's Guild Tag, where the relevant Gateway data is available
- Per-server settings stored in PostgreSQL

### Music

Queue-based music playback powered by a separate **Lavalink v4** audio server.

- Search for tracks or play supported URLs
- Add tracks and playlists to the queue
- Pause, resume, skip, and stop playback
- View the upcoming queue
- Adjust playback volume
- Embed-based now-playing and queue-finished announcements

Music is optional and requires a separately hosted Lavalink node with a compatible YouTube source plugin. The audio server is not bundled with this repository.

### Embed Builder

Create custom embeds directly from Discord.

- Set titles, descriptions, and hexadecimal colors
- Add multiple fields
- Include images and thumbnails using HTTPS URLs
- Supports both prefix and slash command interfaces

### Utility

Useful commands and shared bot functionality.

- Hybrid prefix and slash command handling
- Help command listing available commands
- Ping command for bot and message latency
- Shared embed helpers for consistent success, warning, and error responses

---

## Setup

**Requirements:** Node.js >= 20.18.0. PostgreSQL is required for persistent warnings and server settings. Lavalink v4 is optional and only needed for music.

```bash
# 1. Fork the repository on GitHub, then clone your fork
git clone https://github.com/YOUR_GITHUB_USERNAME/Chidiyaghar-Support.git
cd Chidiyaghar-Support

# 2. Install dependencies
npm install

# 3. Create your environment file
cp .env.example .env

# 4. Edit .env with your own Discord application credentials
# Configure PostgreSQL and Lavalink only if you intend to use those features.

# 5. Start the bot
npm start
```

Create your own application and bot in the [Discord Developer Portal](https://discord.com/developers/applications). Do not use another person's bot token. Enable the required privileged intents and invite the bot using the `bot` and `applications.commands` OAuth2 scopes.

Slash commands are registered automatically when the bot starts. Set `GUILD_ID` to register commands to one test server during development; leave it empty to register globally.

---

## Commands

| Command | Description |
|---------|-------------|
| `,help` / `/help` | List available commands |
| `,ping` / `/ping` | Check bot and message latency |
| `,ban @member [reason]` / `/ban` | Ban a member |
| `,kick @member [reason]` / `/kick` | Kick a member |
| `,timeout @member 10m [reason]` / `/timeout` | Timeout a member (30 seconds to 28 days) |
| `,untimeout @member [reason]` / `/untimeout` | Remove an active timeout |
| `,warn @member [reason]` / `/warn` | Issue a warning |
| `,warnings @member` / `/warnings` | View a member's latest warnings |
| `,clearwarnings @member` / `/clearwarnings` | Clear a member's warnings |
| `,vcdrag @member [#voice-channel]` / `/vcdrag` | Move a member to your current or a specified voice channel |
| `,autorole set @role` / `/autorole set` | Set the role for new members |
| `,autorole show` / `/autorole show` | Show the configured autorole |
| `,autorole clear` / `/autorole clear` | Disable autorole |
| `,guildtag info` / `/guildtag info` | Show available Guild Tag information |
| `,guildtag role set @role` / `/guildtag role set` | Configure the Guild Tag role |
| `,guildtag role show` / `/guildtag role show` | Show the configured Guild Tag role |
| `,guildtag role clear` / `/guildtag role clear` | Disable Guild Tag role automation |
| `,music play <song>` / `/music play` | Play a song or add it to the queue |
| `,music pause` / `/music pause` | Pause playback |
| `,music resume` / `/music resume` | Resume playback |
| `,music skip` / `/music skip` | Skip the current track |
| `,music stop` / `/music stop` | Stop playback, clear the queue, and leave |
| `,music queue` / `/music queue` | Show the current queue |
| `,music volume 80` / `/music volume` | Set volume from 1 to 100 |
| `,embed create --title "Title" --description "Text"` / `/embed create` | Create and send a custom embed |

Prefix commands use the default `,` prefix. Change it with `BOT_PREFIX`. Prefix commands require the **Message Content Intent**.

---

## Configuration

Copy `.env.example` to `.env` and configure the variables you need.

| Variable | Description |
|----------|-------------|
| `DISCORD_TOKEN` | Bot token from your Discord application |
| `CLIENT_ID` | Discord application/client ID |
| `GUILD_ID` | Optional test server ID for faster slash-command registration |
| `BOT_PREFIX` | Prefix for text commands (default: `,`) |
| `BOT_OWNER_ID` | Optional bot owner user ID |
| `DATABASE_URL` | Optional PostgreSQL connection string; required for persistent warnings and server settings |
| `DB_SSL` | Enable PostgreSQL SSL when required (`true` or `false`) |
| `LOG_LEVEL` | Logging configuration value |
| `LAVALINK_HOST` | Lavalink server hostname (music only) |
| `LAVALINK_PORT` | Lavalink server port (default: `2333`) |
| `LAVALINK_PASSWORD` | Lavalink server authorization password |
| `LAVALINK_SECURE` | Use a secure Lavalink connection (`true` or `false`) |

The bot can start without PostgreSQL, but database-backed features remain unavailable until `DATABASE_URL` is configured. Music remains disabled until the Lavalink connection settings are provided.

---

## Discord Permissions & Intents

Invite the bot with the `bot` and `applications.commands` OAuth2 scopes. Grant only the permissions needed for the features you enable:

- **General:** View Channels, Send Messages, Embed Links, Read Message History
- **Moderation:** Ban Members, Kick Members, Moderate Members
- **Role automation:** Manage Roles
- **Voice:** Move Members, Connect, Speak
- **Embed builder:** Manage Messages

The bot's highest role must be above roles it assigns. Discord role hierarchy also applies to moderation and voice actions.

Enable these privileged Gateway intents in the Developer Portal:

- **Server Members Intent** — member events, autorole, and Guild Tag role automation
- **Message Content Intent** — prefix commands

Avoid granting Administrator unless you intentionally accept the additional risk.

---

## Guild Tags: Important Limitation

Discord controls official Server Tags and their availability. A normal bot cannot freely create or edit a server's official tag. This project only uses Guild Tag information exposed through Discord's Gateway and attempts role automation when the relevant member data is available. It does not promise unsupported Discord API functionality.

---

## Project Structure

```
src/
├── client.js                    Bot entry point and event wiring
├── config.js                    Environment configuration
├── commands/
│   ├── moderation/               Moderation commands
│   ├── music/                    Music commands
│   └── utility/                  Utility and server setup commands
├── database/
│   ├── index.js                  PostgreSQL / Sequelize connection
│   └── models/                   Persistent data models
├── events/                       Discord and Lavalink event handlers
├── handlers/                     Command loading and dispatch
├── music/                        Lavalink manager
└── utils/                         Shared embeds and moderation helpers
```

---

## Development & Updates

Run the configured source checks before submitting changes:

```bash
npm run check
```

GitHub Actions runs these checks on pushes and pull requests to `main`. If you maintain a fork, you can pull updates from the original repository to receive fixes and improvements.

---

## Credits

**Developer** — [MomoByte Studio](https://github.com/momobytestudio)  
**Repository** — [Chidiyaghar Support](https://github.com/momobytestudio/Chidiyaghar-Support)

---

## License

This project is licensed under the [MIT License](./LICENSE).

<div align="center">

© 2026 MomoByte Studio

</div>
