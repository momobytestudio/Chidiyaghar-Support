import { DataTypes } from "sequelize";
import { sequelize } from "../index.js";

export const GuildSettings = sequelize
  ? sequelize.define("GuildSettings", {
      guildId: { type: DataTypes.STRING(20), primaryKey: true, allowNull: false },
      autoroleRoleId: { type: DataTypes.STRING(20), allowNull: true },
      guildTagRoleId: { type: DataTypes.STRING(20), allowNull: true }
    }, { tableName: "guild_settings" })
  : null;
