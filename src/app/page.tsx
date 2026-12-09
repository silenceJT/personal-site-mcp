import { profile } from "@/content/profile";

const code = { background: "#f3f3f3", padding: "0.1rem 0.3rem", borderRadius: 4 } as const;
const block = { background: "#f3f3f3", padding: "0.75rem 1rem", borderRadius: 6, overflowX: "auto" } as const;

export default function Home() {
  const url = `${profile.siteUrl}/api/mcp`;
  return (
    <main>
      <h1>{profile.name}</h1>
      <p>{profile.role}. {profile.location}.</p>
      <p>
        This site runs a read-only <a href="https://modelcontextprotocol.io">MCP</a> server. Connect it to Claude,
        ChatGPT or any MCP client and ask about {profile.name}&apos;s work. The agent reads the same facts that are on
        this page; it cannot change anything.
      </p>

      <h2>Server URL</h2>
      <pre style={block}>{url}</pre>

      <h2>Connect</h2>
      <p>
        <strong>Claude (web or desktop):</strong> Settings, Connectors, Add custom connector, then paste the URL above.
        No sign-in is needed.
      </p>
      <p>
        <strong>Claude Code:</strong>
      </p>
      <pre style={block}>{`claude mcp add --transport http ${profile.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")} ${url}`}</pre>
      <p>
        <strong>Any other client:</strong> use Streamable HTTP with the URL above.
      </p>

      <h2>Tools</h2>
      <ul>
        <li><code style={code}>get_profile</code>: role, summary, experience and links</li>
        <li><code style={code}>list_work</code>: every item with a slug and a one-line summary</li>
        <li><code style={code}>get_work</code>: full details for one slug</li>
        <li><code style={code}>get_everything</code>: the whole profile as Markdown</li>
      </ul>

      <p>
        Prefer plain text? Read <a href="/llms.txt">/llms.txt</a>.
      </p>
    </main>
  );
}
