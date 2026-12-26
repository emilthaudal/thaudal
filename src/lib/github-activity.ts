import savedWork from "@/data/work-activity.json";

const GRAPHQL_URL = "https://api.github.com/graphql";

const CONTRIBUTION_QUERY = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

export type ContributionDay = {
  date: string;
  count: number;
};

export type ActivityResponse = {
  weeks: ContributionDay[][];
  total: number;
};

export async function fetchContributions(
  login: string,
  token: string,
  from: string,
  to: string,
): Promise<ContributionDay[][]> {
  const res = await fetch(GRAPHQL_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query: CONTRIBUTION_QUERY,
      variables: { login, from, to },
    }),
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub GraphQL error for ${login}: ${res.status} ${body}`);
  }

  const json = await res.json();

  if (json.errors) {
    throw new Error(
      `GitHub GraphQL errors for ${login}: ${JSON.stringify(json.errors)}`,
    );
  }

  const weeks: {
    contributionDays: { date: string; contributionCount: number }[];
  }[] =
    json?.data?.user?.contributionsCollection?.contributionCalendar?.weeks ??
    [];

  return weeks.map((week) =>
    week.contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
    })),
  );
}

// The work account's daily counts, saved by `bun run work-activity` so they
// outlive access to it. Each day takes the higher of saved and live, because
// GitHub can also stop counting private work once the account leaves the org.
export function withSaved(
  live: ContributionDay[][],
  saved: Record<string, number> = savedWork,
): ContributionDay[][] {
  const counts = new Map(Object.entries(saved));
  for (const day of live.flat()) {
    counts.set(day.date, Math.max(day.count, counts.get(day.date) ?? 0));
  }
  return [Array.from(counts, ([date, count]) => ({ date, count }))];
}

function mergeWeeks(
  base: ContributionDay[][],
  a: ContributionDay[][],
  b: ContributionDay[][],
): ContributionDay[][] {
  const map = new Map<string, number>();

  for (const weeks of [a, b]) {
    for (const week of weeks) {
      for (const day of week) {
        map.set(day.date, (map.get(day.date) ?? 0) + day.count);
      }
    }
  }

  return base.map((week) =>
    week.map((day) => ({
      date: day.date,
      count: map.get(day.date) ?? 0,
    })),
  );
}

export type RecentRepo = {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  pushedAt: string;
};

// Public repos on the personal account pushed in the last `days` days, most
// recent first. Only public repos, so nothing from the work account or a
// private repo is named. Cached for an hour like the calendar.
export async function getRecentRepos(days = 30): Promise<RecentRepo[]> {
  const token = process.env.GITHUB_TOKEN_PERSONAL;
  try {
    const res = await fetch(
      "https://api.github.com/users/emilthaudal/repos?type=owner&sort=pushed&per_page=20",
      {
        headers: {
          Accept: "application/vnd.github+json",
          ...(token && { Authorization: `Bearer ${token}` }),
        },
        next: { revalidate: 3600 },
      },
    );
    if (!res.ok) throw new Error(`GitHub repos: ${res.status}`);
    const repos: {
      name: string;
      html_url: string;
      description: string | null;
      language: string | null;
      pushed_at: string;
      fork: boolean;
      archived: boolean;
      private: boolean;
    }[] = await res.json();
    const since = Date.now() - days * 86_400_000;
    return repos
      .filter(
        (r) =>
          !r.fork &&
          !r.archived &&
          !r.private &&
          // The profile README repo isn't a project.
          r.name !== "emilthaudal" &&
          Date.parse(r.pushed_at) >= since,
      )
      .slice(0, 5)
      .map((r) => ({
        name: r.name,
        url: r.html_url,
        description: r.description,
        language: r.language,
        pushedAt: r.pushed_at,
      }));
  } catch (err) {
    console.error("GitHub repos fetch failed:", err);
    return [];
  }
}

// Fetches both accounts' contribution calendars in parallel and merges them
// by date. Individual `fetch` calls are cached by Next.js for an hour, so
// calling this from multiple places in the same render is cheap.
export async function getGithubActivity(): Promise<ActivityResponse | null> {
  const personalToken = process.env.GITHUB_TOKEN_PERSONAL;
  const workToken = process.env.GITHUB_TOKEN_WORK;

  if (!personalToken && !workToken) {
    return null;
  }

  // On the hour, because the times are part of the fetch cache's key.
  const to = new Date();
  to.setMinutes(0, 0, 0);
  const from = new Date(to);
  from.setFullYear(from.getFullYear() - 1);

  const fromISO = from.toISOString();
  const toISO = to.toISOString();

  try {
    const [personalWeeks, workWeeks] = await Promise.all([
      personalToken
        ? fetchContributions("emilthaudal", personalToken, fromISO, toISO)
        : Promise.resolve([]),
      workToken
        ? fetchContributions("emilthaudalwg", workToken, fromISO, toISO).catch(
            (err) => {
              console.error("Work activity fetch failed, using saved:", err);
              return [];
            },
          )
        : Promise.resolve([]),
    ]);

    // The live calendar sets which days the grid shows; the saved work days go
    // back further.
    const base = personalWeeks.length > 0 ? personalWeeks : workWeeks;
    if (base.length === 0) return null;
    const weeks = mergeWeeks(base, personalWeeks, withSaved(workWeeks));
    const total = weeks.flat().reduce((sum, day) => sum + day.count, 0);

    return { weeks, total };
  } catch (err) {
    console.error("GitHub activity fetch failed:", err);
    return null;
  }
}
