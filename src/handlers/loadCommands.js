import { readdir } from "node:fs/promises";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export async function loadCommands(client) {
  const root = new URL("../commands/", import.meta.url);
  const walk = async (directory) => {
    const entries = await readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = join(directory, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
        continue;
      }
      if (!entry.name.endsWith(".js")) continue;
      const module = await import(pathToFileURL(fullPath).href);
      const command = module.default;
      if (!command?.data?.name || typeof command.execute !== "function") {
        console.warn(`Skipping invalid command module: ${fullPath}`);
        continue;
      }
      client.commands.set(command.data.name, command);
      for (const alias of command.aliases ?? []) {
        client.aliases.set(alias.toLowerCase(), command.data.name);
      }
    }
  };
  await walk(root);
  console.log(`Loaded ${client.commands.size} commands.`);
}
