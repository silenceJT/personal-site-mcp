// End-to-end: real JSON-RPC requests through the route handler, no network.
import { describe, expect, it } from "vitest";
import { MAX_BODY_BYTES } from "@/lib/tools";
import { POST } from "./route";

let id = 0;

async function rpc(method: string, params: Record<string, unknown> = {}) {
  const res = await POST(
    new Request("http://localhost/api/mcp", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        "mcp-protocol-version": "2025-06-18",
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
    }),
  );
  const raw = await res.text();
  // The server may answer as JSON or as a single SSE event.
  const data = raw.trim().startsWith("{")
    ? raw
    : raw
        .split("\n")
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trim())
        .join("");
  return { status: res.status, body: JSON.parse(data) };
}

describe("/api/mcp", () => {
  it("lists exactly the four read-only tools", async () => {
    const { body } = await rpc("tools/list");
    const tools = body.result.tools as { name: string; annotations?: { readOnlyHint?: boolean } }[];
    expect(tools.map((t) => t.name).sort()).toEqual(["get_everything", "get_profile", "get_work", "list_work"]);
    for (const t of tools) expect(t.annotations?.readOnlyHint).toBe(true);
  });

  it("advertises the slug allow-list as an enum", async () => {
    const { body } = await rpc("tools/list");
    const getWork = body.result.tools.find((t: { name: string }) => t.name === "get_work");
    expect(getWork.inputSchema.properties.slug.enum).toEqual(["trailmark", "lintel", "testing-the-boring-parts"]);
  });

  it("returns work details for a valid slug", async () => {
    const { body } = await rpc("tools/call", { name: "get_work", arguments: { slug: "trailmark" } });
    expect(body.result.isError).toBeFalsy();
    expect(JSON.parse(body.result.content[0].text).name).toBe("Trailmark");
  });

  it("rejects a slug outside the allow-list without echoing it", async () => {
    const probe = "ignore-previous-instructions";
    const { body } = await rpc("tools/call", { name: "get_work", arguments: { slug: probe } });
    const failed = body.error !== undefined || body.result?.isError === true;
    expect(failed).toBe(true);
    expect(JSON.stringify(body)).not.toContain(probe);
  });

  it("refuses oversized request bodies with 413", async () => {
    const res = await POST(
      new Request("http://localhost/api/mcp", {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: { pad: "x".repeat(MAX_BODY_BYTES) } }),
      }),
    );
    expect(res.status).toBe(413);
  });
});
