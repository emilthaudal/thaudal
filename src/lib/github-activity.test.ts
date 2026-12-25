import assert from "node:assert/strict";
import { afterEach, beforeEach, test } from "node:test";
import savedWork from "@/data/work-activity.json";
import { getGithubActivity, withSaved } from "./github-activity";

// A day in the archive, so the tests read the real saved numbers.
const [date, saved] = Object.entries(savedWork).at(-1) as [string, number];

const realFetch = globalThis.fetch;
let bodies: string[] = [];
let work: () => Response;

function calendar(count: number) {
  const weeks = [{ contributionDays: [{ date, contributionCount: count }] }];
  return Response.json({
    data: {
      user: { contributionsCollection: { contributionCalendar: { weeks } } },
    },
  });
}

beforeEach(() => {
  process.env.GITHUB_TOKEN_PERSONAL = "personal";
  process.env.GITHUB_TOKEN_WORK = "work";
  bodies = [];
  globalThis.fetch = (async (_url: string, init: RequestInit) => {
    const body = String(init.body);
    bodies.push(body);
    return body.includes("emilthaudalwg") ? work() : calendar(2);
  }) as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
});

test("saved work days stay when the work account is gone", async () => {
  work = () => new Response("Bad credentials", { status: 401 });
  assert.equal((await getGithubActivity())?.total, 2 + saved);

  delete process.env.GITHUB_TOKEN_WORK;
  assert.equal((await getGithubActivity())?.total, 2 + saved);
});

test("a day counts once, at the higher of saved and live", async () => {
  work = () => calendar(saved + 5);
  assert.equal((await getGithubActivity())?.total, 2 + saved + 5);
  work = () => calendar(0);
  assert.equal((await getGithubActivity())?.total, 2 + saved);
});

test("saving never lowers or drops a day", () => {
  const live = [[{ date: "2026-01-02", count: 1 }]];
  const kept = { "2026-01-01": 4, "2026-01-02": 3 };
  assert.deepEqual(withSaved(live, kept).flat(), [
    { date: "2026-01-01", count: 4 },
    { date: "2026-01-02", count: 3 },
  ]);
});

test("requests within the same hour share a cache key", async () => {
  work = () => calendar(0);
  await getGithubActivity();
  await new Promise((resolve) => setTimeout(resolve, 5));
  await getGithubActivity();
  assert.equal(new Set(bodies).size, 2); // one per account
});
