// llms.txt: the same content as get_everything, served as plain Markdown for crawlers and agents
// that read a URL instead of connecting to an MCP server. See https://llmstxt.org.
import { profile } from "@/content/profile";
import { getEverything } from "@/lib/tools";

export const dynamic = "force-static";

export function GET() {
  const body = `${getEverything()}

## For agents
- [MCP server (read-only, Streamable HTTP)](${profile.siteUrl}/api/mcp)
- [Website](${profile.siteUrl})
`;
  return new Response(body, { headers: { "content-type": "text/markdown; charset=utf-8" } });
}
