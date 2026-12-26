import Link from "next/link";
import { getNotes } from "@/lib/garden";
import { cn } from "@/lib/utils";

const year = new Date().getFullYear();

const nav = [
  ["Projects", "/#projects"],
  ["Work", "/#work"],
  ["Now", "/now"],
  ["GitHub", "https://github.com/emilthaudal"],
];

const garden = ["Garden", "/garden"];

// Every page's header, footer and column. Kept out of section.tsx, which client
// components import, because it reads the garden's files.
// wide: the header spans the home page's wide hero.
export async function Shell({
  children,
  wide,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  // The garden is linked once it has a note.
  const hasGarden = (await getNotes()).length > 0;
  const links = nav.toSpliced(3, 0, ...(hasGarden ? [garden] : []));

  return (
    <div className="relative overflow-clip">
      {/* Faint ember wash behind the top of the page (see .dawn). */}
      <div aria-hidden className="dawn" />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-[47rem] flex-col px-6">
        <header
          className={cn(
            "flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 pt-8 sm:pt-10",
            wide && "breakout",
          )}
        >
          <Link
            href="/"
            className="text-lg font-medium tracking-tight transition-colors hover:text-brand"
          >
            Emil Thaudal Bønnerup
          </Link>
          <nav
            aria-label="Main"
            className="flex flex-wrap gap-x-4 gap-y-2 text-base text-muted-foreground sm:gap-x-6"
          >
            {links.map(([label, href]) => (
              <Link
                key={label}
                href={href}
                className="hit-area transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </nav>
        </header>

        <main className="max-w-[44rem] flex-1 text-lg leading-[1.55]">
          {children}
        </main>

        <footer className="mt-32 flex max-w-[44rem] flex-wrap items-center gap-x-4 gap-y-2 pb-10 font-mono text-xs text-muted-foreground">
          <span>© {year} Ugelbølle, Denmark</span>
          <span className="h-px flex-1 bg-border" />
          <Link
            href="/now"
            className="hit-area transition-colors hover:text-foreground"
          >
            Now
          </Link>
          {hasGarden && (
            <Link
              href="/garden"
              className="hit-area transition-colors hover:text-foreground"
            >
              Garden
            </Link>
          )}
          <Link
            href="https://github.com/emilthaudal"
            target="_blank"
            rel="noopener noreferrer"
            className="hit-area transition-colors hover:text-foreground"
          >
            GitHub
          </Link>
          <Link
            href="https://www.linkedin.com/in/emil-tb"
            target="_blank"
            rel="noopener noreferrer"
            className="hit-area transition-colors hover:text-foreground"
          >
            LinkedIn
          </Link>
        </footer>
      </div>
    </div>
  );
}
