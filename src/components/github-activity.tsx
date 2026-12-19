"use client";

import { useEffect, useState } from "react";
import type { ActivityResponse, ContributionDay } from "@/lib/github-activity";

// ── Colour levels ──────────────────────────────────────────────────────────────
// Thresholds scale to the busy end of the dataset (its 95th percentile), so a
// quiet year and a blisteringly productive one both use the full colour range.

function levelForCount(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count === 0) return 0;
  if (maxCount <= 0) return 0;
  const ratio = Math.min(1, count / maxCount);
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

// Monochrome ink scale off the foreground colour, so the grid matches the rest
// of the site and flips with the theme without per-mode overrides.
const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-foreground/[0.06]",
  1: "bg-foreground/20",
  2: "bg-foreground/40",
  3: "bg-foreground/65",
  4: "bg-foreground/90",
};

// ── Tooltip state ──────────────────────────────────────────────────────────────

type TooltipInfo = {
  date: string;
  count: number;
  x: number;
  y: number;
};

const fmtCount = new Intl.NumberFormat("en-GB");

function contributions(count: number) {
  return `${fmtCount.format(count)} contribution${count === 1 ? "" : "s"}`;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// ── Month labels ───────────────────────────────────────────────────────────────

function getMonthLabels(
  weeks: ContributionDay[][],
): { label: string; colIndex: number }[] {
  const labels: { label: string; colIndex: number }[] = [];
  let lastMonth = -1;

  weeks.forEach((week, i) => {
    const firstDay = week[0];
    if (!firstDay) return;
    const month = new Date(firstDay.date + "T00:00:00").getMonth();
    if (month !== lastMonth) {
      // A month that starts the grid with only a week or two would sit on
      // top of the next label; drop it, as GitHub does.
      const prev = labels[labels.length - 1];
      if (prev && i - prev.colIndex < 3) labels.pop();
      labels.push({
        label: new Date(firstDay.date + "T00:00:00").toLocaleString("en-US", {
          month: "short",
        }),
        colIndex: i,
      });
      lastMonth = month;
    }
  });

  return labels;
}

// ── Day-of-week labels ─────────────────────────────────────────────────────────

const DOW_LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

// ── Main component ─────────────────────────────────────────────────────────────
// Data is fetched server-side and passed in as a prop — this component only
// owns the tooltip hover state, so there's no client fetch waterfall or
// loading skeleton on first paint.

export function ActivityGrid({ data }: { data: ActivityResponse }) {
  const [tooltip, setTooltip] = useState<TooltipInfo | null>(null);

  const show = (cell: Element, day: ContributionDay) => {
    const rect = cell.getBoundingClientRect();
    // Keep the tooltip on screen next to the first and last weeks.
    const half = 90;
    setTooltip({
      date: day.date,
      count: day.count,
      x: Math.min(
        Math.max(rect.left + rect.width / 2, half),
        window.innerWidth - half,
      ),
      y: rect.top,
    });
  };

  useEffect(() => {
    if (!tooltip) return;
    const hide = () => setTooltip(null);
    // Capture, so the grid's own horizontal scroll counts too.
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    document.addEventListener("pointerdown", hide);
    return () => {
      window.removeEventListener("scroll", hide, { capture: true });
      document.removeEventListener("pointerdown", hide);
    };
  }, [tooltip]);

  const numWeeks = data.weeks.length;
  const monthLabels = getMonthLabels(data.weeks);
  // Scale to the 95th percentile of active days, not the maximum, so one
  // bulk-import day doesn't push the rest of the year into the palest level.
  const active = data.weeks
    .flat()
    .map((day) => day.count)
    .filter((c) => c > 0)
    .toSorted((a, b) => a - b);
  const maxCount = active[Math.floor((active.length - 1) * 0.95)] ?? 0;

  return (
    // flex + gap, not space-y: Tailwind v4's space-y adds margin to every child
    // but the last, so mounting the fixed tooltip as the new last child pushed
    // the legend's margin out and shifted everything below on hover.
    <div className="flex w-full flex-col gap-3">
      {/* Summary line */}
      <p className="text-muted-foreground">
        <span className="text-foreground tabular-nums">
          {fmtCount.format(data.total)}
        </span>{" "}
        contribution{data.total === 1 ? "" : "s"} in the last year
      </p>

      {/* Grid — fluid, fills full container width */}
      <div className="w-full">
        {/* Outer layout: [day labels col] [heatmap area] */}
        <div className="flex gap-1 w-full">
          {/* Left column: spacer for month row + day-of-week labels */}
          <div className="shrink-0 w-7 flex flex-col">
            {/* Spacer matching month labels height */}
            <div className="h-3.5" />
            {/* Day-of-week labels — height matches cell rows */}
            <div
              className="grid flex-1"
              style={{ gridTemplateRows: `repeat(7, 1fr)`, rowGap: "3px" }}
            >
              {DOW_LABELS.map((label, i) => (
                <div
                  key={i}
                  className="text-[10px] text-muted-foreground flex items-center justify-end pr-1 leading-none"
                >
                  {label}
                </div>
              ))}
            </div>
          </div>

          {/* Right column: month labels + week grid. On a phone a year of
              weeks would shrink each cell to a pixel or two, so the cells keep
              a readable minimum and the column scrolls, opened at the latest week. */}
          <div
            className="flex-1 min-w-0 overflow-x-auto"
            ref={(el) => {
              if (el) el.scrollLeft = el.scrollWidth;
            }}
          >
            <div className="min-w-[36rem]">
              {/* Month labels — same grid template as week columns */}
              <div
                className="grid mb-1"
                style={{
                  gridTemplateColumns: `repeat(${numWeeks}, 1fr)`,
                }}
              >
                {monthLabels.map(({ label, colIndex }) => (
                  <span
                    key={`${label}-${colIndex}`}
                    className="text-[10px] text-muted-foreground leading-none"
                    style={{
                      gridColumn: colIndex + 1,
                    }}
                  >
                    {label}
                  </span>
                ))}
              </div>

              {/* Week columns grid */}
              <div
                className="grid w-full"
                style={{
                  gridTemplateColumns: `repeat(${numWeeks}, 1fr)`,
                  gap: "3px",
                }}
              >
                {data.weeks.map((week, wi) => (
                  <div
                    key={wi}
                    className="grid"
                    style={{
                      gridTemplateRows: "repeat(7, 1fr)",
                      gap: "3px",
                    }}
                  >
                    {week.map((day) => {
                      const level = levelForCount(day.count, maxCount);
                      return (
                        // The tooltip is a pointer convenience; the year's total is in
                        // the text above, so the cells stay out of the tab order.
                        // oxlint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
                        <div
                          key={day.date}
                          className={`rounded-[2px] cursor-default aspect-square ${LEVEL_CLASSES[level]}`}
                          // Hover with a mouse; a tap on a touch screen shows it
                          // until the next tap or scroll.
                          onPointerEnter={(e) =>
                            e.pointerType === "mouse" &&
                            show(e.currentTarget, day)
                          }
                          onPointerLeave={(e) =>
                            e.pointerType === "mouse" && setTooltip(null)
                          }
                          onClick={(e) => show(e.currentTarget, day)}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        <span>Less</span>
        {([0, 1, 2, 3, 4] as const).map((level) => (
          <div
            key={level}
            className={`h-[11px] w-[11px] rounded-[2px] ${LEVEL_CLASSES[level]}`}
          />
        ))}
        <span>More</span>
      </div>

      {/* Floating tooltip */}
      {tooltip && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: tooltip.x,
            top: tooltip.y - 8,
            transform: "translate(-50%, -100%)",
          }}
        >
          <div className="bg-popover text-popover-foreground text-[11px] border border-border rounded px-2 py-1 shadow-md whitespace-nowrap">
            <span className="font-medium">{contributions(tooltip.count)}</span>
            {" · "}
            <span className="text-muted-foreground">
              {formatDate(tooltip.date)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
