import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { Marked } from "marked";

// The garden: public notes copied from the vault by scripts/garden-sync.ts.
// Each file has a small frontmatter (name, title, updated) the sync wrote,
// then the note's Obsidian markdown. [[Wikilinks]] become links when they point
// at another public note and plain text when they don't, so the names of
// private notes are never linked.

export type Note = {
  slug: string;
  title: string;
  updated: string; // YYYY-MM-DD
  html: string;
  text: string; // plain text, for search
  links: string[]; // slugs of the public notes this one links to
};

const DIR = path.join(process.cwd(), "content/garden");

const escapeHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

// Where a markdown link may go: the web, mail, this page, or another public
// note. A relative link to a .md file becomes that note's garden link if it is
// public; any other target (a private note, a vault file, javascript:) is
// dropped and the link text stays as plain text.
function safeHref(href: string, slugByName: Map<string, string>) {
  if (/^(https?:|mailto:|#|\/garden\/)/i.test(href)) return href;
  const file = href.split("#")[0];
  if (!/\.md$/i.test(file)) return undefined;
  let name: string;
  try {
    name = decodeURIComponent(file);
  } catch {
    return undefined;
  }
  const slug = slugByName.get(
    name.replace(/^.*\//, "").slice(0, -3).toLowerCase(),
  );
  return slug && `/garden/${slug}`;
}

// Raw HTML in a note is shown as text, never rendered, and pictures (which
// live in the vault) show their alt text.
function renderer(slugByName: Map<string, string>) {
  return new Marked({
    gfm: true,
    renderer: {
      html: ({ text }) => escapeHtml(text),
      image: ({ text }) => escapeHtml(text),
      link({ href, tokens }) {
        const text = this.parser.parseInline(tokens);
        const safe = safeHref(href, slugByName);
        return safe ? `<a href="${escapeHtml(safe)}">${text}</a>` : text;
      },
    },
  });
}

type Raw = {
  slug: string;
  name: string;
  title: string;
  updated: string;
  body: string;
};

function parse(slug: string, raw: string): Raw {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta: Record<string, string> = {};
  for (const line of m?.[1].split("\n") ?? []) {
    const i = line.indexOf(":");
    if (i <= 0) continue;
    try {
      meta[line.slice(0, i).trim()] = JSON.parse(line.slice(i + 1));
    } catch {
      // not a line the sync wrote
    }
  }
  const title = meta.title || slug;
  return {
    slug,
    name: meta.name || title,
    title,
    updated: meta.updated || "",
    body: m ? raw.slice(m[0].length) : raw,
  };
}

const WIKILINK = /(!?)\[\[([^\]|#]*)(#[^\]|]*)?(?:\|([^\]]*))?\]\]/g;

function resolveLinks(body: string, slugByName: Map<string, string>) {
  const links = new Set<string>();
  const out = body
    // Leave fenced code alone.
    .split(/(```[\s\S]*?```)/)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(
            WIKILINK,
            (
              _,
              embed: string,
              target: string,
              heading?: string,
              alias?: string,
            ) => {
              if (embed) return ""; // embedded files and pictures stay in the vault
              const name = target.trim();
              const label = (
                alias ??
                (name || (heading ?? "").slice(1))
              ).trim();
              const slug = slugByName.get(name.toLowerCase());
              if (!slug) return label;
              links.add(slug);
              return `[${label.replace(/[[\]]/g, "\\$&")}](/garden/${slug})`;
            },
          ),
    )
    .join("")
    // A callout ("> [!note] Title") becomes a plain quote, its title on a
    // line of its own.
    .replace(
      /^(>\s*)\[![\w-]+\][+-]?[ \t]*(.*)$/gm,
      (_, q: string, title: string) => (title ? `${q}${title}\n>` : q),
    );
  return { body: out, links: [...links] };
}

function plainText(html: string) {
  return html
    .replace(/<[^>]+>/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

// Newest first. An empty list when nothing is published (or the folder is
// missing), which the pages show as an empty garden.
export const getNotes = cache(async (): Promise<Note[]> => {
  let files: string[];
  try {
    files = (await readdir(DIR)).filter((f) => f.endsWith(".md"));
  } catch {
    return [];
  }
  const raws = await Promise.all(
    files.map(async (f) =>
      parse(f.slice(0, -3), await readFile(path.join(DIR, f), "utf8")),
    ),
  );
  const slugByName = new Map<string, string>();
  for (const r of raws) {
    slugByName.set(r.name.toLowerCase(), r.slug);
    slugByName.set(r.title.toLowerCase(), r.slug);
  }
  const marked = renderer(slugByName);
  const notes = raws.map((r) => {
    const { body, links } = resolveLinks(r.body, slugByName);
    // The note's own "# Title" would repeat the page heading.
    const trimmed = body.replace(/^\s*#\s+(.+)\n/, (line, h: string) =>
      h.trim().toLowerCase() === r.title.toLowerCase() ? "" : line,
    );
    const html = marked.parse(trimmed, { async: false });
    return {
      slug: r.slug,
      title: r.title,
      updated: r.updated,
      html,
      text: plainText(html),
      links: links.filter((s) => s !== r.slug),
    };
  });
  return notes.toSorted(
    (a, b) =>
      b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title),
  );
});

export async function getNote(slug: string) {
  const notes = await getNotes();
  const note = notes.find((n) => n.slug === slug);
  if (!note) return undefined;
  const backlinks = notes.filter((n) => n.links.includes(slug));
  return { note, backlinks };
}

export function formatDate(iso: string) {
  if (!iso) return "";
  return new Date(iso + "T00:00:00Z").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
