import type { Metadata } from "next";
import Link from "next/link";
import {
  Hero,
  Item,
  Muted,
  Section,
  Shell,
  textLink,
} from "@/components/section";
import { formatDate, getNotes } from "@/lib/garden";
import {
  type ActivityResponse,
  getGithubActivity,
  getRecentRepos,
} from "@/lib/github-activity";

export const metadata: Metadata = {
  title: "Now — Emil Thaudal Bønnerup",
  description: "What I'm currently working on, building, and thinking about.",
};

// The prose below is written by hand; "Lately" builds itself from GitHub and
// the garden, and refreshes hourly with the GitHub data.
const LAST_UPDATED = "December 2026";
const DAYS = 30;

const fmt = new Intl.NumberFormat("en-GB");

function ago(iso: string) {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  return `${days} days ago`;
}

// Contributions over the last DAYS days, and on how many of them.
function recent(activity: ActivityResponse | null) {
  if (!activity) return null;
  const since = new Date(Date.now() - DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const days = activity.weeks.flat().filter((d) => d.date > since);
  return {
    contributions: days.reduce((sum, d) => sum + d.count, 0),
    activeDays: days.filter((d) => d.count > 0).length,
  };
}

// The closing "where it stands" line of each entry.
function Status({ children }: { children: React.ReactNode }) {
  return (
    <p>
      <Muted>{children}</Muted>
    </p>
  );
}

export default async function NowPage() {
  const [activity, repos, notes] = await Promise.all([
    getGithubActivity(),
    getRecentRepos(DAYS),
    getNotes(),
  ]);

  const github = recent(activity);

  return (
    <Shell>
      <Hero>
        What I&apos;m focused on <span className="text-brand">now.</span>
      </Hero>

      <p className="text-muted-foreground">
        Inspired by{" "}
        <Link
          href="https://nownownow.com/about"
          target="_blank"
          rel="noopener noreferrer"
          className={textLink}
        >
          nownownow.com
        </Link>
        ; the idea is to keep this honest and up to date. The first section
        keeps itself current from GitHub and my published notes; I last updated
        the rest in {LAST_UPDATED}.
      </p>

      <Section label="Lately" className="mt-16">
        {github && (
          <p>
            {fmt.format(github.contributions)} contribution
            {github.contributions === 1 ? "" : "s"} on GitHub in the last {DAYS}{" "}
            days,{" "}
            <Muted>
              on {github.activeDays} of them, across my personal and work
              accounts.
            </Muted>
          </p>
        )}

        {repos.map((repo) => (
          <Item
            key={repo.name}
            title={repo.name}
            href={repo.url}
            details={[repo.language, `pushed ${ago(repo.pushedAt)}`]
              .filter(Boolean)
              .join(", ")}
          >
            {repo.description && <p>{repo.description}</p>}
          </Item>
        ))}

        {!github && repos.length === 0 && (
          <p className="text-muted-foreground">
            GitHub activity is unavailable right now.
          </p>
        )}
      </Section>

      <Section label="Notes">
        {notes.length ? (
          <ul className="space-y-2">
            {notes.slice(0, 3).map((n) => (
              <li key={n.slug}>
                <Link href={`/garden/${n.slug}`} className={textLink}>
                  {n.title}
                </Link>
                {n.updated && <Muted> · {formatDate(n.updated)}</Muted>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">
            Nothing published in the{" "}
            <Link href="/garden" className={textLink}>
              garden
            </Link>{" "}
            yet.
          </p>
        )}
      </Section>

      <Section label="Work">
        <Item title="Whiteaway, tech lead" details="2024 – now">
          <p>
            Event-driven fulfilment services, built with several small teams.
            Much of my role is domain modelling and breaking the work into
            pieces each team can run with.
          </p>
        </Item>

        <Item title="Whiteaway, agentic engineering" details="2026 – now">
          <p>
            Bringing agentic development to the wider engineering team: how to
            scope work so an agent can run it well, how to review what agents
            write, and where it pays off and where it doesn&apos;t.
          </p>
        </Item>
      </Section>

      <Section label="Side projects">
        <Item
          title="Prism"
          href="https://github.com/emilthaudal/prism"
          details="Go, Swift, macOS"
        >
          <p>
            My main side project. I run many Claude Code sessions at once, and
            two weeks of steering them by hand showed that about a third of my
            typing was avoidable: go-aheads, news from outside the session, and
            asking where things stand.
          </p>
          <p>
            Prism removes those. I talk to one agent, the desk. It starts
            sessions in the background, watches them, and brings me only what is
            mine to decide: a question with options, the evidence behind it and
            a recommendation. Everything else runs under standing orders.
          </p>
          <Status>
            Open source and in daily use. Current focus: a rewrite of the
            coordinator underneath, tested against simulated workdays.
          </Status>
        </Item>

        <Item title="Lumen" details="Swift, SwiftUI, macOS">
          <p>
            A native Mac app that is my daily planner: one ranked list of what
            waits on me from code reviews, reminders, meetings and Jira, so the
            next thing is obvious. Meetings that need it get a prep note, and
            free gaps in the day suggest what fits in them.
          </p>
          <Status>In daily use since November. Private for now.</Status>
        </Item>

        <Item
          title="Bund"
          href="https://pizza.thaudal.com"
          details="TypeScript, TanStack Start, Postgres"
        >
          <p>
            A pizza dough calculator and bake log for New York and Neapolitan. I
            say when I want to eat, and it plans the fermentation so every step
            lands in my free hours, never at three in the morning. Bakes are
            saved with photos and can be compared.
          </p>
          <Status>
            New this month. The calculator is open to everyone; the bake log
            needs an invitation.
          </Status>
        </Item>

        <Item
          title="Drivetrain"
          href="https://drivetrain.thaudal.com"
          details="Rust, Next.js, Railway"
        >
          <p>
            A bicycle component wear tracker. I forget when I last replaced a
            chain or swapped brake pads, and I want the app to tell me before
            the bike does in a less pleasant way.
          </p>
          <p>
            Rather than just counting kilometres, it pulls rides from
            Intervals.icu and cross-references them with the weather: a wet or
            snowy ride wears a drivetrain much faster than a dry one. Rust API
            with sqlx compile-time checked queries, so SQL errors surface at{" "}
            <code className="font-mono text-base">cargo build</code>, not at
            runtime.
          </p>
          <Status>Live at drivetrain.thaudal.com.</Status>
        </Item>

        <Item
          title="Hammi"
          href="https://github.com/emilthaudal/hammi"
          details="Rust, React, PWA"
        >
          <p>
            It began as a week-long challenge: a Tamagotchi for my wife. Hammi
            is a pet hamster that lives on her phone. It hatches from an egg,
            grows up over four days and gets hungry, bored and sleepy in real
            time, with push notifications when it needs something. The whole
            household shares the same Hammi.
          </p>
          <p>
            The one hard rule was that it stays gentle: neglect only makes Hammi
            sad, never sick, and it cheers up as soon as someone looks after it.
          </p>
          <p>
            It has grown since. Other households can have a hamster of their
            own, friends&apos; pets come to visit, and a grown-up pet can stay
            home as big sibling to the next egg.
          </p>
        </Item>

        <Item
          title="Relay"
          href="https://github.com/emilthaudal/Relay"
          details="Swift, iOS, HealthKit"
        >
          <p>
            An iPhone app that copies my workouts from Intervals.icu into Apple
            Health with everything in them: per-second heart rate and power,
            laps and the GPS route. It skips the ones Health already has.
          </p>
          <Status>On the back burner, but maintained.</Status>
        </Item>
      </Section>
    </Shell>
  );
}
