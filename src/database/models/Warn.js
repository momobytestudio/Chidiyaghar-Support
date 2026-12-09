import { DataTypes } from "sequelize";
import { sequelize } from "../index.js";

export const Warn = sequelize
  ? sequelize.define("Warn", {
      id: { type: DataTypes.BIGINT, autoIncrement: true, primaryKey: true },
      guildId: { type: DataTypes.STRING(20), allowNull: false },
      userId: { type: DataTypes.STRING(20), allowNull: false },
      moderatorId: { type: DataTypes.STRING(20), allowNull: false },
      reason: { type: DataTypes.STRING(500), allowNull: false }
    }, {
      tableName: "warnings",
      indexes: [{ fields: ["guildId", "userId"] }]
    })
  : null;
