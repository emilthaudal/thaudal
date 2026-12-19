"use client";

import Link from "next/link";
import { useState } from "react";
import { textLink } from "@/components/section";

export type SearchEntry = {
  slug: string;
  title: string;
  updated: string; // already formatted
  text: string;
};

const EXCERPT = 180;

// A short excerpt around the first match, or the note's opening otherwise.
function excerpt(text: string, terms: string[]) {
  const lower = text.toLowerCase();
  const hits = terms.map((t) => lower.indexOf(t)).filter((i) => i >= 0);
  const start = hits.length ? Math.max(0, Math.min(...hits) - 60) : 0;
  return (
    (start > 0 ? "…" : "") +
    text.slice(start, start + EXCERPT) +
    (start + EXCERPT < text.length ? "…" : "")
  );
}

export function GardenSearch({ notes }: { notes: SearchEntry[] }) {
  const [query, setQuery] = useState("");
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = notes.filter((n) => {
    const hay = (n.title + " " + n.text).toLowerCase();
    return terms.every((t) => hay.includes(t));
  });

  return (
    <div>
      <label className="block">
        <span className="sr-only">Search the notes</span>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${notes.length} note${notes.length === 1 ? "" : "s"}`}
          className="w-full rounded-[11px] bg-foreground/5 px-4 py-2.5 text-base transition-colors duration-150 placeholder:text-muted-foreground hover:bg-foreground/[0.07] focus:bg-foreground/[0.07]"
        />
      </label>

      <ul className="mt-8 space-y-6">
        {results.map((n) => (
          <li key={n.slug} className="min-w-0">
            <p>
              <Link href={`/garden/${n.slug}`} className={textLink}>
                {n.title}
              </Link>
              {n.updated && (
                <span className="text-muted-foreground"> · {n.updated}</span>
              )}
            </p>
            <p className="mt-1 text-base break-words text-muted-foreground">
              {excerpt(n.text, terms)}
            </p>
          </li>
        ))}
      </ul>

      <p aria-live="polite" className="mt-8 text-muted-foreground empty:hidden">
        {results.length === 0 ? `No notes match “${query.trim()}”.` : ""}
      </p>
    </div>
  );
}
