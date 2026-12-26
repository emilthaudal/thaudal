import type { Metadata } from "next";
import Link from "next/link";
import { GardenSearch } from "@/components/garden-search";
import { Hero, Section, textLink } from "@/components/section";
import { Shell } from "@/components/shell";
import { formatDate, getNotes } from "@/lib/garden";

export const metadata: Metadata = {
  title: "Garden — Emil Thaudal Bønnerup",
  description:
    "Working notes on Prism, published straight from my notes as they grow.",
};

export default async function GardenPage() {
  const notes = await getNotes();

  return (
    <Shell>
      <Hero>
        Working notes on <span className="text-brand">Prism.</span>
      </Hero>

      <p className="text-muted-foreground">
        A small garden of the notes I keep while building{" "}
        <Link
          href="https://github.com/emilthaudal/prism"
          target="_blank"
          rel="noopener noreferrer"
          className={textLink}
        >
          Prism
        </Link>
        , published as they are. They change as the work does, and each note
        shows the notes that link to it.
      </p>

      <Section label="Notes" className="mt-16">
        {notes.length ? (
          <GardenSearch
            notes={notes.map((n) => ({
              slug: n.slug,
              title: n.title,
              updated: formatDate(n.updated),
              text: n.text,
            }))}
          />
        ) : (
          <p className="text-muted-foreground">
            Nothing published yet. The first notes will appear here.
          </p>
        )}
      </Section>
    </Shell>
  );
}
