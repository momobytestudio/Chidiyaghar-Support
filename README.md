# Chidiyaghar Support

A self-hosted Discord support and moderation bot built with Node.js and discord.js v14.

## Features

### Available now
- Hybrid prefix and slash command handler
- Help and latency commands
- Ban and kick commands
- Timeout and untimeout commands (up to 28 days)
- Persistent warnings: issue, view, and clear
- Autorole: configure, view, and disable automatic roles for new members
- Guild Tag: inspect available server tag data and automatically assign/remove a role when members enable/disable this server's tag
- Music: queue-based playback with play/search, pause, resume, skip, stop, queue, and volume controls (requires a separate Lavalink v4 server)
- Embed builder: create custom embeds with titles, descriptions, colors, fields, images, and thumbnails
- Voice-channel drag: move members into your current or a selected voice channel

### Remaining planned work
- Additional moderation utilities and quality-of-life features

Each server owner runs their own instance and supplies their own Discord application credentials, database, and hosting.

## Requirements
- Node.js 20.18 or newer
- A Discord application and bot token
- PostgreSQL for persistent warnings and other database-backed features

## Setup
1. Fork this repository.
2. Install dependencies with `npm install`.
3. Copy `.env.example` to `.env` and fill in your bot credentials.
4. Enable the required privileged intents in the Discord Developer Portal.
5. Start the bot with `npm start`.

Slash commands are registered automatically at startup. Set `GUILD_ID` to register commands to one test server while developing; leave it empty to register globally.

## Embed style
All user-facing bot replies use a consistent Discord embed layout, including command results, help pages, permission errors, and unexpected command errors. Shared embed helpers keep colors, timestamps, and the bot footer consistent across modules.

## Commands
| Command | Description |
| --- | --- |
| `,help` / `/help` | List commands |
| `,ping` / `/ping` | Check bot and message latency |
| `,ban @member reason` / `/ban` | Ban a member |
| `,kick @member reason` / `/kick` | Kick a member |
| `,timeout @member 10m reason` / `/timeout` | Timeout a member (30s to 28d) |
| `,untimeout @member reason` / `/untimeout` | Remove an active timeout |
| `,vcdrag @member [#voice-channel]` / `/vcdrag` | Move a member to your current or a specified voice channel |
| `,autorole set @role` / `/autorole set` | Set the role for new members |
| `,autorole show` / `/autorole show` | Show the configured autorole |
| `,autorole clear` / `/autorole clear` | Disable autorole |
| `,warn @member reason` / `/warn` | Issue a warning |
| `,warnings @member` / `/warnings` | View a member's latest warnings |
| `,clearwarnings @member` / `/clearwarnings` | Clear a member's warnings |
| `,guildtag info` / `/guildtag info` | Show available Guild Tag information |
| `,guildtag role set @role` / `/guildtag role set` | Assign a role to members using this server's Guild Tag |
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

Change the prefix with `BOT_PREFIX`. Prefix parsing requires the **Message Content Intent**. Warning commands require a working PostgreSQL connection configured with `DATABASE_URL`. The embed builder requires Manage Messages permission. Prefix options support `--title`, `--description`, `--color`, `--image`, `--thumbnail`, and repeatable `--field "Name | Value"` options. Music requires a separate Lavalink v4 server; configure `LAVALINK_HOST`, `LAVALINK_PORT`, `LAVALINK_PASSWORD`, and `LAVALINK_SECURE` to enable it. The Lavalink server is not bundled with this repository and must be hosted separately. This bot searches with the YouTube source by default, so the Lavalink node must have a compatible YouTube source plugin configured; other sources depend on the node's installed plugins. See the [Lavalink setup guide](https://lavalink.dev/getting-started/) and [official plugin list](https://lavalink.dev/plugins).

## Configuration and security
See `.env.example` for supported environment variables. Never commit your `.env` file or share your bot token. Use a separate Discord application and bot token for each independently hosted instance.

Enable the **Server Members Intent** and **Message Content Intent** only when using features that need them. Invite the bot with the permissions required by the modules you enable. Avoid granting Administrator unless you understand and intentionally accept that risk.

## Guild Tags: important limitation
Discord controls official Server Tags and their availability. A normal bot cannot freely create or edit a server's official tag. This project reads available server profile tag data from the Gateway and detects members using the server's tag through raw member update payloads. Tag role automation requires the Server Members Intent and Manage Roles permission. It will not promise unsupported API functionality.

## Discord bot invite permissions
In the Developer Portal, enable the `bot` and `applications.commands` OAuth2 scopes. Grant only the permissions needed for the modules you intend to use: View Channels, Send Messages, Embed Links, Read Message History, Manage Roles (autorole and Guild Tag roles), Ban Members, Kick Members, Moderate Members, Move Members, Connect, Speak, and Manage Messages (embed builder). The bot's highest role must be above any role it assigns, and its role hierarchy must permit moderation actions. Enable the Server Members and Message Content privileged intents; Message Content is needed for prefix commands, while Server Members is needed for member-based automation.

## Hosting
You choose and manage your own host and database. PostgreSQL is optional for startup, but warning persistence, autorole, and Guild Tag role settings require `DATABASE_URL`. Music is optional and requires a separately hosted Lavalink v4 node. This project does not depend on the maintainer's Railway account or database.

## License
MIT
