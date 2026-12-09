import { configureMusic, initializeMusic } from "../music/manager.js";

export function attachMusic(client) {
  configureMusic(client);
}

export async function initializeMusicOnReady(client) {
  try {
    await initializeMusic(client);
  } catch (error) {
    console.error("[Music] Could not initialize Lavalink:", error);
  }
}
