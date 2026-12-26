import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Section, textLink } from "@/components/section";
import { Shell } from "@/components/shell";
import { formatDate, getNote, getNotes } from "@/lib/garden";

// Only the notes that exist at build time; anything else is a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getNotes()).map((n) => ({ slug: n.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const found = await getNote((await params).slug);
  if (!found) return {};
  return {
    title: `${found.note.title} — Emil Thaudal Bønnerup`,
    description: found.note.text.slice(0, 160),
  };
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const found = await getNote((await params).slug);
  if (!found) notFound();
  const { note, backlinks } = found;

  return (
    <Shell>
      <article>
        <h1 className="pt-28 text-[28px] leading-[1.25] tracking-tight text-balance break-words sm:pt-40 sm:text-[32px]">
          {note.title}
        </h1>
        <p className="mt-3 mb-14 text-muted-foreground sm:mb-20">
          <Link href="/garden" className={textLink}>
            Garden
          </Link>
          {note.updated && <> · Updated {formatDate(note.updated)}</>}
        </p>

        <div
          className="note"
          // Rendered from the note's markdown in lib/garden.ts, raw HTML escaped.
          dangerouslySetInnerHTML={{ __html: note.html }}
        />
      </article>

      {backlinks.length > 0 && (
        <Section label="Linked from">
          <ul className="space-y-2">
            {backlinks.map((b) => (
              <li key={b.slug}>
                <Link href={`/garden/${b.slug}`} className={textLink}>
                  {b.title}
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </Shell>
  );
}
