import { pageSocialMetadata } from "@/lib/site";
import type { Metadata } from "next";
import { keywordsFor } from "@/lib/keywords";
import { renderMarkdown } from "@/lib/markdown";
import { SITE_URL } from "@/lib/site";

const title = "AI Visibility Audit API Reference | Suede Signal";
const description =
  "Use POST /api/audit to check a URL and GET /api/mentions to search Reddit and Hacker News. See example requests, response fields and error codes.";

export const metadata: Metadata = {
  title,
  description,
  ...pageSocialMetadata("/docs/api", title, description),
  alternates: { canonical: "/docs/api" },
  keywords: keywordsFor("/docs/api"),
};

const BODY = `
Both features of the site are plain HTTP endpoints. There's no authentication and no API key; it's the same free, stateless service the UI uses. Please be reasonable: these endpoints fetch third-party sites on demand, so cache on your side and don't hammer them.

## POST /api/audit

Runs the full audit (up to 22 checks) against one URL and returns the complete report.

\`\`\`bash
curl -s ${SITE_URL}/api/audit \\
  -H "Content-Type: application/json" \\
  -d '{"url": "example.com"}'
\`\`\`

**Request body**: \`{ "url": string }\`. The scheme is optional; \`https://\` is assumed.

**Response 200**: abbreviated report example (other lanes and checks omitted):

\`\`\`json
{
  "url": "example.com",
  "finalUrl": "https://example.com/",
  "fetchedAt": "2026-07-18T14:00:00.000Z",
  "grade": "B",
  "score": 84,
  "lanes": [
    {
      "id": "crawler-access",
      "title": "AI Crawler Access",
      "weight": 25,
      "score": 83,
      "checks": [
        {
          "id": "bot-OAI-SearchBot",
          "label": "OAI-SearchBot allowed",
          "passed": true,
          "detail": "robots.txt permits OAI-SearchBot on the audited path; indexing and citation are not measured."
        }
      ]
    }
  ],
  "topFixes": ["Add /llms.txt: a short markdown file listing your key pages…"]
}
\`\`\`

Failed checks additionally carry a \`fix\` string. Lane \`id\`s are \`crawler-access\`, \`metadata\`, \`schema\`, \`citability\`, and \`trust\`.

**Errors**

- \`400\`: missing or invalid body, or empty \`url\`.
- \`422\`: the target couldn't be audited: unreachable, non-2xx status, or a blocked address (see security notes). The \`error\` field is human-readable.

## GET /api/mentions

Searches Reddit and Hacker News for a brand or topic and returns up to 12 threads ranked by impact (\`ups + 2 × comments\`).

\`\`\`bash
curl -s "${SITE_URL}/api/mentions?q=your%20brand"
\`\`\`

**Response 200**

\`\`\`json
{
  "query": "your brand",
  "mentions": [
    {
      "id": "rd-abc123",
      "title": "Best AI visibility tool for a small team?",
      "source": "r/SaaS",
      "ups": 142,
      "comments": 38,
      "permalink": "https://www.reddit.com/r/SaaS/comments/…",
      "createdUtc": 1750000000,
      "excerpt": "First 200 characters of the post…"
    }
  ],
  "unavailable": []
}
\`\`\`

\`unavailable\` lists sources that couldn't be reached this scan (\`"Reddit"\`, \`"Hacker News"\`). If both are down you get \`502\` with an \`error\` message instead.

**Errors**: \`400\` when \`q\` is missing or empty; \`502\` when both sources are unreachable.

## Behavior & limits

- **Timeouts**: each upstream fetch times out at 10 seconds; whole-request cap is 30 seconds.
- **Redirects**: the auditor follows up to 5 redirects, re-validating each hop.
- **Response cap**: page bodies are read up to 4 MB.
- **SSRF protection**: the auditor resolves each hostname (including each redirect hop) and refuses private, loopback, link-local, and reserved addresses. You cannot point it at internal infrastructure.
- **History.** The API has no history endpoint. When you use the site, your browser keeps up to 200 scan summaries in localStorage.
- **User agent**: audit fetches identify as \`SuedeSignalAudit/1.0\`.

## What the audit can't see

The auditor reads server-returned HTML. Client-side-rendered content, geo-gated responses, and bot-walled pages will score differently from what a human sees in a browser, which is exactly the visibility problem the audit exists to surface.
`;

export default function ApiPage() {
  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">AI visibility audit API reference</h1>
      <p className="mt-3 text-muted">
        Check a public URL or search community discussions. Both endpoints are free and accept requests without an API key.
      </p>
      <div
        className="prose-suede mt-6"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(BODY) }}
      />
    </article>
  );
}
