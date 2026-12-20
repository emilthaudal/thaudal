// Copies the notes Emil has marked public from the Obsidian vault into
// content/garden, which is what the site builds the garden from.
//
//   bun run garden   (from the repo root)
//
// Only notes under Tech/Prism whose frontmatter says `public: true` are copied.
// The vault is only read, never written. Everything else about a note stays
// behind: its frontmatter (except the title and date), %% comments %% and
// HTML comments.
// content/garden ends up holding exactly the public notes, so a note that is
// no longer public is removed from it.

import {
  mkdir,
  readdir,
  readFile,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import path from "node:path";

const VAULT =
  process.env.GARDEN_VAULT ??
  path.join(
    process.env.HOME ?? "",
    "Library/Mobile Documents/iCloud~md~obsidian/Documents/emtb",
  );
const SOURCE = path.join(VAULT, "Tech/Prism");
const OUT = path.join(process.cwd(), "content/garden");

// The site has no Bun types; this is the one Bun API the script uses.
declare const Bun: { YAML: { parse(text: string): unknown } };

async function markdownFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((e) => {
      const p = path.join(dir, e.name);
      if (e.name.startsWith(".")) return [];
      if (e.isDirectory()) return markdownFiles(p);
      return e.name.endsWith(".md") ? [p] : [];
    }),
  );
  return nested.flat();
}

function splitFrontmatter(raw: string) {
  const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { meta: {} as Record<string, unknown>, body: raw };
  let meta: unknown;
  try {
    meta = Bun.YAML.parse(m[1]);
  } catch {
    meta = {};
  }
  return {
    meta: (meta && typeof meta === "object" ? meta : {}) as Record<
      string,
      unknown
    >,
    body: raw.slice(m[0].length),
  };
}

function isoDate(value: unknown): string | undefined {
  if (value instanceof Date && !Number.isNaN(value.getTime()))
    return value.toISOString().slice(0, 10);
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value))
    return value.slice(0, 10);
  return undefined;
}

function slugify(name: string) {
  return (
    name
      .normalize("NFKD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "note"
  );
}

const files = await markdownFiles(SOURCE);
const names = new Set(files.map((f) => path.basename(f, ".md")));
const notes: { slug: string; content: string }[] = [];
const slugs = new Set<string>();

for (const file of files.toSorted()) {
  const name = path.basename(file, ".md");
  // An iCloud conflict copy ("Note 2.md") of a note that exists.
  const original = name.replace(/ \d+$/, "");
  if (original !== name && names.has(original)) continue;

  const { meta, body } = splitFrontmatter(await readFile(file, "utf8"));
  if (meta.public !== true) continue;

  let slug = slugify(name);
  for (let i = 2; slugs.has(slug); i++) slug = `${slugify(name)}-${i}`;
  slugs.add(slug);

  const title =
    typeof meta.title === "string" && meta.title.trim()
      ? meta.title.trim()
      : name;
  const updated =
    isoDate(meta.updated) ??
    isoDate(meta.date) ??
    (await stat(file)).mtime.toISOString().slice(0, 10);

  const content = [
    "---",
    `name: ${JSON.stringify(name)}`,
    `title: ${JSON.stringify(title)}`,
    `updated: ${JSON.stringify(updated)}`,
    "---",
    "",
    body
      // What Obsidian hides stays behind: %% comments %% (one left open runs
      // to the end of the note, as in Obsidian) and HTML comments.
      .replace(/%%[\s\S]*?%%/g, "")
      .replace(/%%[\s\S]*$/, "")
      .replace(/<!--[\s\S]*?(-->|$)/g, "")
      .trim(),
    "",
  ].join("\n");
  notes.push({ slug, content });
}

await mkdir(OUT, { recursive: true });
const keep = new Set(notes.map((n) => `${n.slug}.md`));
for (const f of await readdir(OUT)) {
  if (f.endsWith(".md") && !keep.has(f)) await rm(path.join(OUT, f));
}
for (const n of notes)
  await writeFile(path.join(OUT, `${n.slug}.md`), n.content);

console.log(
  notes.length
    ? `Garden: ${notes.length} public note${notes.length === 1 ? "" : "s"} in content/garden.`
    : "Garden: no notes under Tech/Prism are marked public: true.",
);
