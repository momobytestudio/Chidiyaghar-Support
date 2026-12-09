import { REST, Routes } from "discord.js";

export async function registerCommands(client) {
  const rest = new REST({ version: "10" }).setToken(client.config.token);
  const body = [...client.commands.values()].map((command) => command.data.toJSON());
  const route = client.config.guildId
    ? Routes.applicationGuildCommands(client.config.clientId, client.config.guildId)
    : Routes.applicationCommands(client.config.clientId);

  await rest.put(route, { body });
  console.log(`Registered ${body.length} slash commands (${client.config.guildId ? "guild" : "global"}).`);
}
