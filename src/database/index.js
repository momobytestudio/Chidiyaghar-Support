import { Sequelize } from "sequelize";
import { config } from "../config.js";

export const sequelize = config.databaseUrl
  ? new Sequelize(config.databaseUrl, {
      dialect: "postgres",
      logging: false,
      dialectOptions: config.dbSsl ? { ssl: { require: true, rejectUnauthorized: false } } : {}
    })
  : null;

export let databaseReady = false;

export async function connectDatabase() {
  if (!sequelize) {
    console.warn("[Database] DATABASE_URL is not set. Persistent features are disabled.");
    return false;
  }
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    const tables = await sequelize.getQueryInterface().showAllTables();
    if (tables.includes("guild_settings")) {
      const columns = await sequelize.getQueryInterface().describeTable("guild_settings");
      if (!columns.guildTagRoleId) {
        const { DataTypes } = await import("sequelize");
        await sequelize.getQueryInterface().addColumn("guild_settings", "guildTagRoleId", {
          type: DataTypes.STRING(20),
          allowNull: true
        });
      }
    }
    databaseReady = true;
    console.log("[Database] PostgreSQL connected.");
    return true;
  } catch (error) {
    console.error("[Database] Connection failed:", error);
    throw error;
  }
}
