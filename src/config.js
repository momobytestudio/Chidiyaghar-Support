import "dotenv/config";

const required = ["DISCORD_TOKEN", "CLIENT_ID"];
for (const key of required) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

export const config = Object.freeze({
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID || null,
  prefix: process.env.BOT_PREFIX || ",",
  ownerId: process.env.BOT_OWNER_ID || null,
  databaseUrl: process.env.DATABASE_URL || null,
  dbSsl: process.env.DB_SSL === "true",
  logLevel: process.env.LOG_LEVEL || "info"
});
