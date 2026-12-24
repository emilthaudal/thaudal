// Saves the work account's daily contribution counts to
// src/data/work-activity.json, so the activity chart keeps them if access to
// that account ends.
//
//   bun run work-activity   (from the repo root, needs `gh` logged in to it)
//
// Covers every year the account has been active. A day's count only ever goes
// up, so running this after losing access to private repos can't erase anything.

import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";
import { fetchContributions, withSaved } from "../src/lib/github-activity";

const LOGIN = "emilthaudalwg";
const FIRST_YEAR = 2024;
const OUT = "src/data/work-activity.json";

const token = execFileSync("gh", ["auth", "token", "--user", LOGIN], {
  encoding: "utf8",
}).trim();

const now = new Date();
const years = Array.from(
  { length: now.getUTCFullYear() - FIRST_YEAR + 1 },
  (_, i) => FIRST_YEAR + i,
);
const live = await Promise.all(
  years.map((year) => {
    const end = new Date(Date.UTC(year, 11, 31, 23, 59, 59));
    return fetchContributions(
      LOGIN,
      token,
      `${year}-01-01T00:00:00Z`,
      (end < now ? end : now).toISOString(),
    );
  }),
);

const saved: Record<string, number> = JSON.parse(await readFile(OUT, "utf8"));
const days = withSaved(live.flat(), saved)
  .flat()
  .filter((day) => day.count > 0)
  .toSorted((a, b) => a.date.localeCompare(b.date));

await writeFile(
  OUT,
  `${JSON.stringify(Object.fromEntries(days.map((d) => [d.date, d.count])), null, 2)}\n`,
);
const total = days.reduce((sum, day) => sum + day.count, 0);
console.log(`${days.length} days, ${total} contributions, saved to ${OUT}`);
