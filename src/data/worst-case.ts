// Worst-case data for /dev/break-ui, shaped exactly like the real data, so
// the VOD tracker and the activity grid can be checked against what a daily
// schedule update or a busy GitHub year could actually produce.
import type { Schedule } from "@/components/vod-tracker";
import type { ActivityResponse, ContributionDay } from "@/lib/github-activity";

const stream = { startUtc: "2026-10-15T08:39:13Z", twitch: "2901261640" };

export const worstSchedule: Schedule = {
  updatedAt: "2026-11-09T08:45:00Z",
  days: [
    {
      id: "w-1",
      label: "Play-In Day 1",
      stage: "Play-In",
      startUtc: "2026-10-15T18:00:00Z",
      note: "Match 2 was paused for 47 minutes after a power outage in the venue, so the stream runs long and game 3 starts after the break.",
      stream,
      matches: [
        {
          id: "w-m1",
          a: "Fukuoka SoftBank HAWKS gaming",
          b: "CTBC Flying Oyster",
          format: "Bo5",
          round: "Lower bracket semifinal (rescheduled, Brooklyn)",
          startUtc: "2026-10-15T18:16:00Z",
          games: [1, 2, 3, 4, 5].map((n) => ({
            n,
            startUtc: `2026-10-15T${17 + n}:16:00Z`,
          })),
        },
        // A typo in the daily update; the page must still render.
        {
          id: "w-m2",
          a: "T1",
          b: "TBD",
          format: "Bo1",
          startUtc: "2026-10-15T2l:00:00Z",
          games: [],
        },
        {
          id: "w-m3",
          a: "Team Secret Whales",
          b: "Anyone's Legend",
          format: "Bo3",
          round: "Round 1",
          startUtc: "2026-10-15T23:11:00Z",
          games: [{ n: 1, startUtc: "2026-10-15T23:11:00Z" }],
        },
      ],
    },
    {
      // Played, but the VOD isn't up yet.
      id: "w-2",
      label: "Day 1",
      stage: "Swiss Stage",
      startUtc: "2026-10-16T18:00:00Z",
      stream: {},
      matches: [
        {
          id: "w-m4",
          a: "Hanwha Life Esports",
          b: "Bilibili Gaming",
          format: "Bo1",
          startUtc: "2026-10-16T18:00:00Z",
          games: [{ n: 1, startUtc: "2026-10-16T18:00:00Z" }],
        },
      ],
    },
    {
      id: "w-3",
      label: "Quarterfinal 1",
      stage: "Knockouts",
      startUtc: "2026-10-20T18:00:00Z",
      stream: {},
      matches: [],
    },
    {
      id: "w-4",
      label: "Final",
      stage: "Knockouts",
      startUtc: "2026-11-14T18:00:00Z",
      stream: {},
      matches: [
        {
          id: "w-m5",
          a: "TBD",
          b: "TBD",
          format: "Bo5",
          round: "Final (Brooklyn)",
          startUtc: "2026-11-14T18:00:00Z",
          games: [],
        },
      ],
    },
  ],
};

export const emptySchedule: Schedule = {
  updatedAt: "2026-11-09T08:45:00Z",
  days: [],
};

export const oneSchedule: Schedule = {
  updatedAt: "2026-11-09T08:45:00Z",
  days: [
    {
      id: "o-1",
      label: "Final",
      stage: "Knockouts",
      startUtc: "2026-11-14T18:00:00Z",
      stream: { startUtc: "2026-11-14T17:00:00Z", twitch: "2901261640" },
      matches: [
        {
          id: "o-m1",
          a: "T1",
          b: "Gen.G",
          format: "Bo1",
          round: "Final",
          startUtc: "2026-11-14T18:00:00Z",
          games: [{ n: 1, startUtc: "2026-11-14T18:05:00Z" }],
        },
      ],
    },
  ],
};

// A year of weeks ending on a fixed Saturday, Sunday-first like GitHub's
// calendar. The first week starts on the last day of a month, so the first
// two month labels land one column apart.
function year(count: (i: number) => number): ActivityResponse {
  const start = Date.UTC(2025, 10, 30); // Sun 30 Nov 2025
  const weeks: ContributionDay[][] = [];
  for (let w = 0; w < 53; w++) {
    weeks.push(
      Array.from({ length: 7 }, (_, d) => {
        const i = w * 7 + d;
        return {
          date: new Date(start + i * 86_400_000).toISOString().slice(0, 10),
          count: count(i),
        };
      }),
    );
  }
  return { weeks, total: weeks.flat().reduce((s, d) => s + d.count, 0) };
}

export const demoActivity = year((i) =>
  i % 7 === 0 || i % 7 === 6 ? i % 3 : (i * 7) % 11,
);
// One huge day (a bulk import) next to an otherwise steady year.
export const worstActivity = year((i) => (i === 200 ? 4_812 : (i * 13) % 37));
export const emptyActivity = year(() => 0);
export const oneActivity = year((i) => (i === 300 ? 1 : 0));
