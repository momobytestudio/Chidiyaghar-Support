import { PermissionFlagsBits, SlashCommandBuilder } from "discord.js";
import { createEmbed, EmbedColors, sendEmbed } from "../../utils/embeds.js";

const MAX_DESCRIPTION = 4096;

function parseColor(value) {
  if (!value) return EmbedColors.primary;
  const normalized = value.replace(/^#/, "");
  if (!/^[\da-fA-F]{6}$/.test(normalized)) return null;
  return Number.parseInt(normalized, 16);
}

function validHttpsUrl(value) {
  if (!value) return null;
  try { const url = new URL(value); return url.protocol === "https:" ? url.toString() : null; }
  catch { return null; }
}

function parsePrefixOptions(args) {
  const result = { fields: [] };
  for (let index = 1; index < args.length; index += 1) {
    const flag = args[index]?.toLowerCase();
    const value = args[index + 1];
    if (!flag?.startsWith("--") || !value) continue;
    index += 1;
    const key = flag.slice(2);
    if (key === "field") result.fields.push(value);
    else if (["title", "description", "color", "image", "thumbnail"].includes(key)) result[key] = value;
  }
  return result;
}

function parseFields(rawFields) {
  if (!rawFields) return { fields: [], error: null };
  const lines = rawFields.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length > 25) return { fields: [], error: "An embed can contain at most 25 fields." };
  const fields = [];
  for (const line of lines) {
    const separator = line.indexOf("|");
    if (separator < 1) return { fields: [], error: "Each field must use Name | Value, with one field per line." };
    const name = line.slice(0, separator).trim();
    const value = line.slice(separator + 1).trim();
    if (!name || !value || name.length > 256 || value.length > 1024) return { fields: [], error: "Field names must be 1–256 characters and values 1–1024 characters." };
    fields.push({ name, value, inline: false });
  }
  return { fields, error: null };
}

export default {
  data: new SlashCommandBuilder()
    .setName("embed").setDescription("Create a custom embed in this channel.")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addSubcommand((sub) => sub.setName("create").setDescription("Build and send a custom embed")
      .addStringOption((option) => option.setName("title").setDescription("Embed title").setMaxLength(256))
      .addStringOption((option) => option.setName("description").setDescription("Embed description").setMaxLength(MAX_DESCRIPTION))
      .addStringOption((option) => option.setName("color").setDescription("Six-digit hex color, e.g. 5865F2").setMaxLength(7))
      .addStringOption((option) => option.setName("image").setDescription("HTTPS image URL").setMaxLength(500))
      .addStringOption((option) => option.setName("thumbnail").setDescription("HTTPS thumbnail URL").setMaxLength(500))
      .addStringOption((option) => option.setName("fields").setDescription("One field per line: Name | Value").setMaxLength(4000))),
  async execute({ client, message, interaction, args }) {
    const guild = message?.guild ?? interaction.guild;
    const reply = (embed) => sendEmbed({ message, interaction, embed, ephemeral: false });
    if (!guild) return reply(createEmbed({ title: "Server only", description: "The embed builder can only be used inside a server.", color: EmbedColors.warning }));
    const permitted = message ? message.member.permissions.has(PermissionFlagsBits.ManageMessages) : interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages);
    if (!permitted) return reply(createEmbed({ title: "Permission denied", description: "You need the Manage Messages permission to create embeds.", color: EmbedColors.danger }));

    const action = message ? (args[0] || "help").toLowerCase() : interaction.options.getSubcommand();
    if (action !== "create") return reply(createEmbed({ title: "Embed builder", description: ["Create a custom embed with:", client.config.prefix + "embed create --title \"Title\" --description \"Description\"", "Optional flags: --color, --image, --thumbnail, and repeatable --field \"Name | Value\".", "Slash equivalent: /embed create."].join("\n"), color: EmbedColors.primary }));

    const options = message ? parsePrefixOptions(args) : {
      title: interaction.options.getString("title"), description: interaction.options.getString("description"),
      color: interaction.options.getString("color"), image: interaction.options.getString("image"),
      thumbnail: interaction.options.getString("thumbnail"), fields: interaction.options.getString("fields")?.split(/\r?\n/).filter(Boolean) ?? []
    };
    const title = options.title?.trim() || "";
    const description = options.description?.trim() || "";
    if (!title && !description) return reply(createEmbed({ title: "Embed content required", description: "Add at least a title or description.", color: EmbedColors.warning }));
    if (title.length > 256 || description.length > MAX_DESCRIPTION) return reply(createEmbed({ title: "Content too long", description: "Titles are limited to 256 characters and descriptions to 4,096 characters.", color: EmbedColors.warning }));
    const color = parseColor(options.color);
    if (color === null) return reply(createEmbed({ title: "Invalid color", description: "Use a six-digit hex color, such as 5865F2 or #5865F2.", color: EmbedColors.warning }));
    const image = options.image ? validHttpsUrl(options.image) : null;
    const thumbnail = options.thumbnail ? validHttpsUrl(options.thumbnail) : null;
    if ((options.image && !image) || (options.thumbnail && !thumbnail)) return reply(createEmbed({ title: "Invalid image URL", description: "Image and thumbnail links must be valid HTTPS URLs.", color: EmbedColors.warning }));
    const fieldInput = Array.isArray(options.fields) ? options.fields.join("\n") : options.fields;
    const parsed = parseFields(fieldInput);
    if (parsed.error) return reply(createEmbed({ title: "Invalid embed fields", description: parsed.error, color: EmbedColors.warning }));
    const totalText = title.length + description.length + parsed.fields.reduce((total, field) => total + field.name.length + field.value.length, 0);
    if (totalText > 6000) return reply(createEmbed({ title: "Embed is too large", description: "Discord limits the combined text across an embed to 6,000 characters.", color: EmbedColors.warning }));
    return reply(createEmbed({ title: title || undefined, description: description || undefined, color, image: image || undefined, thumbnail: thumbnail || undefined, fields: parsed.fields }));
  }
};
