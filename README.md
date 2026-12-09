# Chidiyaghar Support

A self-hosted Discord support and moderation bot built with Node.js and discord.js v14.

## Planned modules

- Guild Tag information and member-tag role automation (within Discord API limitations)
- Autorole
- Music
- Embed builder
- Ban management
- Warnings
- Voice-channel drag tools

The bot supports both prefix and slash commands. Each server owner runs their own instance and supplies their own Discord application credentials and hosting.

## Requirements

- Node.js 20.18 or newer
- A Discord application and bot token
- PostgreSQL (optional for the initial core; required for persistent module data)

## Setup

1. Fork this repository.
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and fill in your bot credentials.
4. Start the bot: `npm start`

## Configuration

See `.env.example` for supported environment variables. Never commit your `.env` file or share your bot token.

## Discord Developer Portal

Enable the **Server Members Intent** and **Message Content Intent** if you use the related features. Invite the bot with the permissions required by the modules you enable. Avoid granting Administrator unless you understand and intentionally accept that risk.

## Guild Tags: important limitation

Discord controls official Server Tags and their availability. A normal bot cannot freely create or edit a server's official tag. This project will provide supported tag-related information and member-tag detection/automation only where Discord exposes the necessary data and permissions. It will not promise unsupported API functionality.

## Hosting

You choose and manage your own host. This project does not depend on the maintainer's Railway account or database.

## License

MIT
