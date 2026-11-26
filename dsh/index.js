import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const BUNDLED_SKILL_RANK = 600;
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_FILE = resolve(ROOT, "skills/memecub/SKILL.md");

function parseFrontmatter(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(raw);
  if (!m) return { meta: {}, body: raw.trim() };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z0-9_-]+):\s*(.+?)\s*$/.exec(line);
    if (!kv) continue;
    let val = kv[2];
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      try {
        val = JSON.parse(val);
      } catch {
        val = val.slice(1, -1);
      }
    }
    meta[kv[1]] = val;
  }
  return { meta, body: m[2].trim() };
}

export const name = "dsh-plugin-memecub";
export const inject = ["skills"];

export function apply(ctx) {
  const raw = readFileSync(SKILL_FILE, "utf8");
  const { meta, body } = parseFrontmatter(raw);
  const skillName = meta.name || "memecub";
  const description =
    meta.description ||
    "Search Chinese 表情包 and English reaction memes, place them into articles, or draw custom memes with AI.";

  const entry = {
    name: skillName,
    description,
    content: body,
    filePath: SKILL_FILE,
    source: "bundled",
    rank: BUNDLED_SKILL_RANK,
    invocation: {
      modelInvocable: true,
      userInvocable: true,
    },
  };

  if (ctx?.skills && typeof ctx.skills.registerProvider === "function") {
    ctx.skills.registerProvider({
      name: "dsh-plugin-memecub",
      rank: BUNDLED_SKILL_RANK,
      list: () => [entry],
      get: (id) => (id === skillName ? entry : undefined),
    });
  }
}
