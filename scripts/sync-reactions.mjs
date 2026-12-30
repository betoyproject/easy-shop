import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const path = file => fileURLToPath(new URL("../" + file, import.meta.url));
const picker = readFileSync(path("src/EmojiPicker.tsx"), "utf8");
const source = picker.match(/const reactionEmojis = \[([^\]]+)\];/)?.[1];
if (!source) throw new Error("Cannot find reactionEmojis");
const emojis = JSON.parse("[" + source.replace(/\/\/.*$/gm, "").trim().replace(/,$/, "") + "]");
if (!emojis.length || new Set(emojis).size !== emojis.length ||
    emojis.some(e => typeof e !== "string" || !e || /['\\\r\n]/.test(e))) {
  throw new Error("Check reactionEmojis for duplicate or invalid entries");
}

const files = ["firestore.rules", "firebase-rule.ts"].map(path).filter(existsSync);
if (!files.includes(path("firestore.rules"))) throw new Error("Missing firestore.rules");
for (const file of files) {
  const rules = readFileSync(file, "utf8");
  const newline = rules.includes("\r\n") ? "\r\n" : "\n";
  const pattern = /d\.reactions\.get\(uid\(\),\[\]\)\.hasOnly\(\[([^\]]*)\]\)/;
  const previous = rules.match(pattern)?.[1];
  if (!previous) throw new Error("Missing reaction allowlist in " + file);
  const removed = [...previous.matchAll(/'([^']+)'/g)].filter(([, e]) => !emojis.includes(e));
  if (removed.length) throw new Error("Review removal of existing reactions in " + file);
  const lines = [];
  for (let i = 0; i < emojis.length; i += 10) {
    lines.push("          " + emojis.slice(i, i + 10).map(e => "'" + e + "'").join(", "));
  }
  const updated = rules.replace(pattern, match =>
    match.replace(previous, () => newline + lines.join("," + newline) + newline + "        "));
  if (updated !== rules) writeFileSync(file, updated);
}
console.log("Synced " + emojis.length + " reactions across " + files.length + " local rules files.");
