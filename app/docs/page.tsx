import { pageSocialMetadata } from "@/lib/site";
import type { Metadata } from "next";
import { keywordsFor } from "@/lib/keywords";
import Link from "next/link";
import { renderMarkdown } from "@/lib/markdown";

const title = "AI Visibility Audit Documentation | Suede Signal";
const description =
  "See how Suede Signal checks AI crawler access, scores one public page, compares competitors and ranks fixes. Learn what the audit can tell you.";

export const metadata: Metadata = {
  title,
  description,
  ...pageSocialMetadata("/docs", title, description),
  alternates: { canonical: "/docs" },
  keywords: keywordsFor("/docs"),
};

const BODY = `
Suede Signal checks how easy it is for search crawlers to access and interpret one public page. It grades the HTML, crawler rules and page structure. It cannot tell you whether ChatGPT, Claude, Perplexity or Gemini has cited the page.

Paste a URL on the [home page](/) and you get a 0–100 score, an A–F grade, five lane scores, each individual check with a pass/fail and a suggested fix, and a ranked "fix these first" list. The whole audit runs in a few seconds.

## What does the audit check?

- **Deterministic.** Each check is a concrete inspection of your live page, your \`robots.txt\`, and your \`llms.txt\`. No LLM is involved in scoring, so the same page state produces the same score.
- **Read-only.** The auditor fetches public pages the way a crawler would. It does not log in, submit forms, or mutate anything.
- **Local history.** Your browser keeps up to 200 scan summaries in localStorage. Each includes the host, score, grade and time. Clear site data for Suede Signal to remove them.
- **Free, no signup.** Run it as often as you like, on any public site, including competitors.

For site-wide coverage, run separate audits on the homepage and important landing pages.

## How a scan works

1. You submit a URL (up to three: yours plus two competitors).
2. The server fetches the page, \`robots.txt\`, and \`llms.txt\` from the site's origin, following up to 5 redirects, with a 4&nbsp;MB response cap.
3. Up to 22 checks run across five weighted lanes: AI Crawler Access (25), Metadata & Sharing (20), Structured Data (20), Citability (25), and Trust Signals (10).
4. Lane scores are the percentage of passed checks in the lane; the overall score is the weight-adjusted average, mapped to a grade.
5. Failed checks with fixes are ranked by lane weight into the "fix these first" list.

The full check list, weights, and grade bands are documented in [Scoring & lanes](/docs/scoring), and each fix is explained with copy-pasteable examples in the [Fix guide](/docs/fixes).

## What else is on the site?

- **Competitor comparison.** Add up to two competitor URLs and compare scores side by side for each category.
- **[Mention Watch](/docs/mention-watch).** Find discussions of your brand or topic on Reddit and Hacker News. Edit a reply template that discloses your affiliation.
- **[API](/docs/api)**: both features are plain HTTP endpoints you can call yourself.
- **[Articles](/articles)**: practitioner guides on llms.txt, AI crawler policy, structured data, citable writing, and where AI engines learn about brands.

## Who builds this?

[Suede](https://suedeai.ai) builds Suede Signal and [Suede Agent Studio](https://suedeai.app/). The two tools work together when you use a Mention Watch result to set up an agent that drafts a reply.
`;

export default function DocsOverview() {
  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">AI visibility audit documentation</h1>
      <p className="mt-3 text-muted">
        Everything Suede Signal checks, how the score is computed, and how to use the API.
      </p>
      <div
        className="prose-suede mt-6"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(BODY) }}
      />
      <div className="mt-10 grid gap-3 sm:grid-cols-2">
        {[
          { href: "/docs/scoring", title: "Scoring & lanes", desc: "Every check, weight, and grade band." },
          { href: "/docs/fixes", title: "Fix guide", desc: "Copy-pasteable fixes for each failing check." },
          { href: "/docs/mention-watch", title: "Mention Watch", desc: "Search Reddit and Hacker News for your brand." },
          { href: "/docs/api", title: "API reference", desc: "POST /api/audit and GET /api/mentions." },
        ].map((c) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition hover:border-accent"
          >
            <p className="font-semibold text-foreground">{c.title}</p>
            <p className="mt-1 text-sm text-muted">{c.desc}</p>
          </Link>
        ))}
      </div>
    </article>
  );
}
