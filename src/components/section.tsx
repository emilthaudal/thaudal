import Link from "next/link";
import { cn } from "@/lib/utils";

// The site's whole visual system lives here.
//   - One typeface, Geist Sans. Geist Mono only for the footer.
//   - Three sizes: display (hero line), body (18px), small.
//   - Hierarchy is ink vs grey, never boxes, rules or extra weights. The one
//     exception is project media, which sits in a thin frame (see media.tsx).
//   - One accent (brand ember) and one decorative element (the dawn wash at the top).
//   - The home page's hero is the other exception: it runs wide, and its work
//     card is a glass sheet on a halo (see .glass and .halo).

const year = new Date().getFullYear();

export const textLink =
  "underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:text-brand hover:decoration-brand/50";

const nav = [
  ["Projects", "/#projects"],
  ["Work", "/#work"],
  ["Now", "/now"],
  ["Garden", "/garden"],
  ["GitHub", "https://github.com/emilthaudal"],
];

// wide: the header spans the home page's wide hero and carries the links.
export function Shell({
  children,
  wide,
}: {
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="relative overflow-clip">
      {/* Faint ember wash behind the top of the page (see .dawn). */}
      <div aria-hidden className="dawn" />

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-[47rem] flex-col px-6">
        <header
          className={cn(
            "flex items-baseline justify-between pt-8 sm:pt-10",
            wide && "breakout",
          )}
        >
          <Link
            href="/"
            className="text-lg font-medium tracking-tight transition-colors hover:text-brand"
          >
            Emil Thaudal Bønnerup
          </Link>
          {wide && (
            <nav className="hidden gap-6 text-base text-muted-foreground sm:flex">
              {nav.map(([label, href]) => (
                <Link
                  key={label}
                  href={href}
                  className="transition-colors hover:text-foreground"
                >
                  {label}
                </Link>
              ))}
            </nav>
          )}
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
          <Link
            href="/garden"
            className="hit-area transition-colors hover:text-foreground"
          >
            Garden
          </Link>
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

export function Hero({ children }: { children: React.ReactNode }) {
  return (
    <h1 className="pt-28 pb-16 text-[28px] leading-[1.25] tracking-tight sm:pt-40 sm:pb-24 sm:text-[32px]">
      {children}
    </h1>
  );
}

export function Section({
  id,
  label,
  className,
  children,
}: {
  id?: string;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={cn("mt-28 scroll-mt-12", className)}>
      <h2 className="mb-5 text-muted-foreground">{label}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

// A titled entry: ink title line, grey details on the same line, then prose.
export function Item({
  title,
  href,
  details,
  className,
  children,
}: {
  title: string;
  href?: string;
  details?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("pt-4 first:pt-0", className)}>
      <p>
        {href ? (
          <Link
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={textLink}
          >
            {title}
          </Link>
        ) : (
          title
        )}
        {details && <span className="text-muted-foreground"> · {details}</span>}
      </p>
      {children && <div className="mt-1.5 space-y-4">{children}</div>}
    </div>
  );
}

// Numbered list with grey numerals.
export function Steps({ items }: { items: React.ReactNode[] }) {
  return (
    <ol className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="grid grid-cols-[1.75rem_1fr]">
          <span className="text-muted-foreground tabular-nums">{i + 1}</span>
          <span>{item}</span>
        </li>
      ))}
    </ol>
  );
}

export function Muted({ children }: { children: React.ReactNode }) {
  return <span className="text-muted-foreground">{children}</span>;
}
