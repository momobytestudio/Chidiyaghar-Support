import {
  Client,
  Collection,
  GatewayIntentBits,
  Partials
} from "discord.js";
import { config } from "./config.js";
import { loadCommands } from "./handlers/loadCommands.js";
import { registerCommands } from "./handlers/registerCommands.js";
import { attachCommandHandlers } from "./handlers/commandHandler.js";
import { connectDatabase } from "./database/index.js";
import { attachAutorole } from "./events/autorole.js";
import { attachGuildTag } from "./events/guildTag.js";
import { attachMusic, initializeMusicOnReady } from "./events/music.js";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ],
  partials: [Partials.Channel, Partials.GuildMember, Partials.User]
});

client.config = config;
client.commands = new Collection();
client.aliases = new Collection();

// Load model modules before Sequelize sync so every model gets its table.
await loadCommands(client);
await connectDatabase();
attachCommandHandlers(client);
attachAutorole(client);
attachGuildTag(client);
attachMusic(client);

client.once("ready", async (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}`);
  await initializeMusicOnReady(client);
  try {
    await registerCommands(client);
  } catch (error) {
    console.error("[Slash command registration failed]", error);
  }
});

client.on("error", (error) => {
  console.error("[Discord client error]", error);
});

process.on("unhandledRejection", (reason) => {
  console.error("[Unhandled promise rejection]", reason);
});

await client.login(config.token);
