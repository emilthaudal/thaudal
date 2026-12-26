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

export const textLink =
  "underline decoration-foreground/25 underline-offset-[5px] transition-colors hover:text-brand hover:decoration-brand/50";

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

export function Muted({ children }: { children: React.ReactNode }) {
  return <span className="text-muted-foreground">{children}</span>;
}
