// The words for each project, shared by every layout of the home page's
// Projects section. All screens are captured from fixture or demo data, never
// from real accounts.

export type ProjectInfo = {
  name: string;
  details: string;
  description: string;
  url?: string;
  // What the project's picture or clip shows.
  alt?: string;
};

export const projectInfo = {
  claims: {
    name: "Claims platform",
    details: "Rust, React, Postgres, AWS",
    description:
      "Claims and returns for webshops, from the customer's first message to the refund. A claim form on the shop's own site, a workspace where agents work each case with one thread per party, a warehouse screen for returns, rules that handle the routine cases, and an MCP server so AI agents can work cases with a person approving every change. API first: the workspace uses only the public API.",
    alt: "A warranty claim for a leaking dishwasher in the agent workspace: the claimed item and order on the left, the customer's thread in the middle, and the next steps the workflow allows on the right.",
  },
  prism: {
    name: "Prism",
    details: "Go, Swift, macOS",
    description:
      "A desk for running many Claude Code sessions without reading their scrollback. One agent starts sessions in the background and watches them; what reaches me is a question with options, the evidence and a recommendation. A native Mac app and a terminal UI.",
    url: "https://github.com/emilthaudal/prism",
    alt: "Prism on macOS: sessions on the left, the conversation with the desk in the middle, and the board of decisions on the right.",
  },
  lumen: {
    name: "Lumen",
    details: "Swift, SwiftUI, macOS",
    description:
      "My daily planner in one native Mac window: one ranked list of what waits on me from code reviews, reminders, meetings and Jira, so the next thing is obvious. Meetings that need it get a prep note, and free gaps in the day suggest what fits in them.",
    alt: "Lumen: today as one ranked list of reviews, reminders, meeting prep notes and Jira issues, with the next meeting and the day's free slots on the right.",
  },
  bund: {
    name: "Bund",
    details: "TypeScript, TanStack Start, Postgres",
    description:
      "A pizza dough calculator and bake log for New York and Neapolitan. Say when you want to eat and it plans the fermentation so every step lands in your free hours. The whole recipe lives in the link.",
    url: "https://pizza.thaudal.com",
    alt: "Bund: four New York pizzas, with the grams of flour, water, salt, oil, sugar and yeast in large figures, and a timeline of when to do each step.",
  },
  drivetrain: {
    name: "Drivetrain",
    details: "Rust, Next.js, Railway",
    description:
      "Tells you what your bike needs next. It reads rides from Intervals.icu, counts climbing, terrain and rain towards wear, and puts every job on one line by how soon it is due.",
    url: "https://drivetrain.thaudal.com",
    alt: "Drivetrain's Today page: a sentence saying to lube the gravel bike's chain within 62 km, above a line with every job placed by how soon it is due. Logging the lube moves the chain down the line.",
  },
  hammi: {
    name: "Hammi",
    details: "Rust, React, PWA",
    description:
      "A Tamagotchi-style pet hamster I built for my wife. It hatches, grows up over four days and gets hungry and sleepy in real time, and it can visit the pets of households you are friends with. Gentle by design: neglect only makes it sad.",
    url: "https://github.com/emilthaudal/hammi",
    alt: "Hammi hatching from its egg, eating seeds and getting a cuddle.",
  },
  mods: {
    name: "Claude Code mods",
    details: "TypeScript, Claude Code hooks",
    description:
      "My public Claude Code plugins: a readable transcript, the right GitHub account per repo, and guards that refuse commands that would print a secret or take over the screen.",
    url: "https://github.com/emilthaudal/claude-plugins",
    alt: "A Claude Code reply drawn as styled Markdown with a code block, a table and a quote.",
  },
  relay: {
    name: "Relay",
    details: "Swift, iOS, HealthKit",
    description:
      "Copies workouts from Intervals.icu into Apple Health with their full detail, from per-second heart rate and power to the GPS route, and skips the ones Health already has. One sentence says whether everything arrived, and every workout shows the shape of its effort.",
    url: "https://github.com/emilthaudal/Relay",
    alt: "Relay's home screen: a sentence saying everything is in Apple Health above a violet line between two circles, then December's rides and runs with the month's distance and a small power or heart rate curve for each.",
  },
  perch: {
    name: "Perch",
    details: "JavaScript, Safari, Chrome, Firefox",
    description:
      "A browser extension for a calmer X: replies ranked by likes, no ads, and a quieter one-column layout.",
    url: "https://github.com/emilthaudal/perch",
  },
} satisfies Record<string, ProjectInfo>;
