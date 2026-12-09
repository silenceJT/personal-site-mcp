# personal-site-mcp

A small Next.js app that gives your personal site a read-only [MCP](https://modelcontextprotocol.io) server.

Recruiters, hiring managers and other people increasingly ask Claude, ChatGPT or their own agents about candidates and collaborators. If your site only has HTML, their agent scrapes it and guesses. With an MCP server, their agent can call a few well-defined tools and get your facts in a structured form: who you are, what you have built, and the details of each project. You decide exactly what is in there, and the server cannot do anything except read it.

The same content is also served at `/llms.txt` for agents that read a URL instead of connecting.

## Live example

The pattern came out of a real portfolio site. You can connect to its server to see how it behaves:

```
https://jbbt.com.au/api/mcp
```

This repository ships with a fictional persona, Alex Example, so you can run it before adding your own details.

## Tools

| Tool | Input | Returns |
| --- | --- | --- |
| `get_profile` | none | Name, role, location, summary, highlights, experience, principles, links (JSON) |
| `list_work` | none | Every app, project, piece of writing or talk with a slug and one-line summary (JSON) |
| `get_work` | `slug`, one of the slugs from `list_work` | Description, highlights, stack, year and links for one item (JSON) |
| `get_everything` | none | The whole profile and all work as one Markdown document |

All four are marked `readOnlyHint: true`.

## Run it locally

Requires Node 20 or later and pnpm.

```sh
pnpm install
pnpm dev
```

The server is at `http://localhost:3000/api/mcp`, the index page at `http://localhost:3000` and the Markdown at `http://localhost:3000/llms.txt`.

To try it with the MCP Inspector:

```sh
npx @modelcontextprotocol/inspector
```

Choose the Streamable HTTP transport and enter the URL above.

## Connect from Claude

In Claude on the web or desktop, open Settings, then Connectors, choose "Add custom connector", give it a name and paste your server URL, for example `https://your-site.example/api/mcp`. No sign-in is needed. Then ask something like "What has Alex built with Go?" and Claude will call the tools.

## Connect from Claude Code

```sh
claude mcp add --transport http alex-example https://your-site.example/api/mcp
```

The first argument is any name you like. Run `/mcp` inside Claude Code to check that it connected.

Other MCP clients that support Streamable HTTP take the same URL.

## Customise

Edit one file: `src/content/profile.ts`. It is typed, so the build fails if you miss a field.

- Set `siteUrl` to your public origin, without a trailing slash. It is used in `/llms.txt` and on the index page.
- Each item in `work` needs a unique `slug` made of lowercase letters, digits and hyphens, at most 64 characters. The slugs become the allow-list for `get_work`, so adding or removing an item updates the tool's schema automatically.
- Everything in this file is public. Anyone who connects can read all of it. Do not add anything you would not put on your website, such as a phone number or a home address.

If you already have a site, copy `src/content/profile.ts`, `src/lib/tools.ts`, `src/app/api/mcp/route.ts` and `src/app/llms.txt/route.ts` into it and add the dependencies `mcp-handler`, `@modelcontextprotocol/server` and `zod`. Or point the tool functions at the data your site already renders, so the page and the server never disagree.

## Deploy to Vercel

1. Push the repository to GitHub, GitLab or Bitbucket.
2. Import it at [vercel.com/new](https://vercel.com/new). The defaults for Next.js work; no environment variables are needed.
3. Your server is at `https://<your-project>.vercel.app/api/mcp`, or on your own domain once you add one.

Any host that runs Next.js route handlers works too.

## Security notes

The server is public and unauthenticated by design, so the protections are about keeping it narrow:

- **Read only.** There are no write tools. The tool functions in `src/lib/tools.ts` read a constant object and nothing else: no database, no file system, no outbound requests.
- **No secrets.** The app needs no environment variables, API keys or tokens. There is nothing to leak.
- **Slug allow-list.** `get_work` accepts only slugs that exist in `profile.ts`. The MCP schema advertises them as an enum, the SDK rejects anything else, and `validSlug` checks again before lookup. Rejected input is never echoed back, so a prompt-injection string sent as a slug does not end up in the agent's context.
- **Input caps.** Request bodies over 16 KB are refused with HTTP 413 before they reach the MCP server, and slugs over 64 characters are rejected. Tools that take no arguments use strict schemas.
- **Stateless.** `mcp-handler` 2.x serves Streamable HTTP without sessions, so there is no per-client state to exhaust.

### Optional: rate limiting with the Vercel WAF

Because every response is cheap, a rate limit is mostly about keeping your function usage predictable. On Vercel you can add one without changing code:

1. Open your project, then Firewall, then Configure.
2. Add a custom rule: If `Request Path` equals `/api/mcp`, then Rate Limit.
3. A reasonable starting point is a fixed window of 60 requests per 60 seconds, keyed by IP, with the action Deny (HTTP 429).
4. Save and publish the rule.

An agent answering one question usually makes two to five calls, so 60 a minute leaves plenty of room for real use. See the [Vercel WAF rate limiting docs](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) for the current options.

## Tests

```sh
pnpm test
```

The tests in `src/lib/tools.test.ts` cover each tool function and the slug validation (unknown slugs, path traversal, prototype keys, oversized and non-string input). `src/app/api/mcp/route.test.ts` sends real JSON-RPC requests through the route handler and checks the tool list, the enum schema, a successful call, a rejected slug and the 413 limit.

## Stack

Next.js 16 (App Router), [`mcp-handler`](https://github.com/vercel-labs/mcp-handler) 2.5 with `@modelcontextprotocol/server` v2, zod 4 and vitest.

## License

MIT. See [LICENSE](LICENSE).
