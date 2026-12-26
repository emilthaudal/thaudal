import { notFound } from "next/navigation";
import Link from "next/link";
import { ActivityGrid } from "@/components/github-activity";
import { Section } from "@/components/section";
import { Shell } from "@/components/shell";
import { VodTracker, type Schedule } from "@/components/vod-tracker";
import schedule from "@/data/worlds-2026.json";
import * as f from "@/data/worst-case";
import { cn } from "@/lib/utils";

// Dev-only: the VOD tracker and the activity grid with demo, worst-case,
// empty and one-item data, switched with ?data=. 404s in production.
const states = {
  demo: ["Demo data", schedule as Schedule, f.demoActivity],
  worst: ["Worst case", f.worstSchedule, f.worstActivity],
  empty: ["Empty", f.emptySchedule, f.emptyActivity],
  one: ["One", f.oneSchedule, f.oneActivity],
} as const;

export default async function BreakUi({
  searchParams,
}: {
  searchParams: Promise<{ data?: string }>;
}) {
  if (process.env.NODE_ENV === "production") notFound();
  const { data } = await searchParams;
  const key = (data && data in states ? data : "demo") as keyof typeof states;
  const [, sched, activity] = states[key];
  return (
    <Shell>
      {/* key: remount so the tracker's own schedule state takes the new fixture. */}
      <div key={key} className="pt-16">
        <VodTracker schedule={sched} />
        <Section label="Activity">
          <ActivityGrid data={activity} />
        </Section>
      </div>
      <nav className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-0.5 rounded-lg bg-neutral-200 p-0.5 font-sans text-xs text-neutral-900">
        {Object.entries(states).map(([k, [label]]) => (
          <Link
            key={k}
            href={`?data=${k}`}
            className={cn(
              "rounded-md px-3 py-1",
              k === key && "bg-white shadow-sm",
            )}
          >
            {label}
          </Link>
        ))}
      </nav>
    </Shell>
  );
}
