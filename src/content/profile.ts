// The single source of truth for what the MCP server, llms.txt and the index page say.
// Replace this example persona with your own facts. Everything here is public: anyone's agent can read it.
// Do not put anything in this file that you would not put on your website.

export type Link = { label: string; url: string };

export type Work = {
  /** Lowercase letters, digits and hyphens. Used as the get_work argument and must be unique. */
  slug: string;
  kind: "app" | "project" | "writing" | "talk";
  name: string;
  /** One line, shown in list_work. */
  summary: string;
  /** A short paragraph, shown in get_work. */
  description: string;
  highlights: string[];
  stack: string[];
  year: string;
  links: Link[];
};

export type Profile = {
  name: string;
  role: string;
  location: string;
  /** Your site's public origin, without a trailing slash. Used in llms.txt and the index page. */
  siteUrl: string;
  summary: string;
  highlights: string[];
  experience: { when: string; title: string; detail: string }[];
  principles: string[];
  links: Link[];
  work: Work[];
};

export const profile: Profile = {
  name: "Alex Example",
  role: "Software engineer, web and developer tools",
  location: "Example City",
  siteUrl: "https://example.com",
  summary:
    "Alex Example is a fictional software engineer used to demonstrate this template. Alex builds web applications and small developer tools, and writes about testing and accessibility.",
  highlights: [
    "Eight years building production web applications",
    "Maintainer of a small open-source command-line tool",
    "Speaks at local meetups about testing",
  ],
  experience: [
    { when: "2018", title: "Graduated in computer science", detail: "Final-year project on accessible form validation." },
    { when: "2019", title: "Joined Example Co as a web developer", detail: "Worked on the customer dashboard and its test suite." },
    { when: "2023", title: "Senior engineer at Example Co", detail: "Leads the frontend platform team of four engineers." },
  ],
  principles: [
    "Write the test that would have caught the last bug.",
    "Prefer boring technology for anything that stores data.",
    "Ship small changes behind flags and remove the flag within a month.",
  ],
  links: [
    { label: "Website", url: "https://example.com" },
    { label: "Code", url: "https://example.com/code" },
    { label: "Email", url: "mailto:hello@example.com" },
  ],
  work: [
    {
      slug: "trailmark",
      kind: "app",
      name: "Trailmark",
      summary: "An offline-first hiking log for phones.",
      description:
        "Trailmark records routes, notes and photos without a connection and syncs when one is available. It is a fictional example project.",
      highlights: ["Works fully offline", "Exports routes as GPX", "No account required"],
      stack: ["TypeScript", "React Native", "SQLite"],
      year: "2024",
      links: [{ label: "Website", url: "https://example.com/trailmark" }],
    },
    {
      slug: "lintel",
      kind: "project",
      name: "Lintel",
      summary: "A command-line tool that checks HTML for common accessibility mistakes.",
      description:
        "Lintel runs in CI and reports missing labels, empty links and low-contrast text with the line number of each problem. It is a fictional example project.",
      highlights: ["Runs in under a second on a typical site", "Output readable by people and by CI", "Zero runtime dependencies"],
      stack: ["Go"],
      year: "2022",
      links: [{ label: "Source", url: "https://example.com/code/lintel" }],
    },
    {
      slug: "testing-the-boring-parts",
      kind: "talk",
      name: "Testing the boring parts",
      summary: "A 20-minute meetup talk on testing configuration, migrations and cron jobs.",
      description:
        "The talk argues that most outages come from code nobody thought needed tests, and shows small patterns for testing it. It is a fictional example talk.",
      highlights: ["Given at two local meetups", "Slides and examples published"],
      stack: [],
      year: "2025",
      links: [{ label: "Slides", url: "https://example.com/talks/boring-parts" }],
    },
  ],
};
