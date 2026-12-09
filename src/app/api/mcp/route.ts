// Public, read-only MCP server (Streamable HTTP). Connect with the URL <your site>/api/mcp.
// Every tool reads from src/content/profile.ts. There are no write tools, no auth and no secrets.
import { createMcpHandler } from "mcp-handler";
import { z } from "zod";
import { profile } from "@/content/profile";
import { allowedSlugs, getEverything, getProfile, getWork, listWork, MAX_BODY_BYTES } from "@/lib/tools";

const text = (s: string) => ({ content: [{ type: "text" as const, text: s }] });
const json = (v: unknown) => text(JSON.stringify(v, null, 2));

const handler = createMcpHandler(
  (server) => {
    server.registerTool(
      "get_profile",
      {
        title: "Get profile",
        description: `Who ${profile.name} is: role, location, summary, highlights, experience, principles and links.`,
        inputSchema: z.object({}).strict(),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => json(getProfile()),
    );

    server.registerTool(
      "list_work",
      {
        title: "List work",
        description: `List ${profile.name}'s apps, projects, writing and talks with a one-line summary and a slug for get_work.`,
        inputSchema: z.object({}).strict(),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => json(listWork()),
    );

    server.registerTool(
      "get_work",
      {
        title: "Get work details",
        description: "Full details for one item by slug (from list_work): description, highlights, stack, year and links.",
        inputSchema: z.object({ slug: z.enum(allowedSlugs()).describe("A slug from list_work.") }).strict(),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ slug }) => {
        const work = getWork(slug);
        if (!work) return { ...text("Unknown slug. Call list_work for valid slugs."), isError: true };
        return json(work);
      },
    );

    server.registerTool(
      "get_everything",
      {
        title: "Get everything as Markdown",
        description: "The whole profile and all work as one Markdown document, for agents that prefer a single read.",
        inputSchema: z.object({}).strict(),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async () => text(getEverything()),
    );
  },
  { serverInfo: { name: "personal-site-mcp", version: "0.1.0" } },
);

async function capped(req: Request): Promise<Response> {
  if (req.method !== "POST") return handler(req);
  const declared = Number(req.headers.get("content-length") ?? "0");
  if (declared > MAX_BODY_BYTES) return new Response("Request body too large.", { status: 413 });
  const body = await req.text();
  if (new TextEncoder().encode(body).length > MAX_BODY_BYTES) return new Response("Request body too large.", { status: 413 });
  return handler(new Request(req, { body }));
}

export { capped as GET, capped as POST };
