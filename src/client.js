import {
  Client,
  Collection,
  GatewayIntentBits,
  Partials
} from "discord.js";
import { config } from "./config.js";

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

client.once("ready", (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag}`);
});

client.on("error", (error) => {
  console.error("[Discord client error]", error);
});

process.on("unhandledRejection", (reason) => {
  console.error("[Unhandled promise rejection]", reason);
});

await client.login(config.token);
