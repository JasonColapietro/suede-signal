import { pageSocialMetadata } from "@/lib/site";
import type { Metadata } from "next";
import { keywordsFor } from "@/lib/keywords";
import Link from "next/link";
import { renderMarkdown } from "@/lib/markdown";

const title = "AI Visibility Score Methodology | Suede Signal";
const description =
  "See how Suede Signal weighs five categories and up to 22 deterministic checks to calculate a 0–100 AI visibility score and an A–F grade.";

export const metadata: Metadata = {
  title,
  description,
  ...pageSocialMetadata("/docs/scoring", title, description),
  alternates: { canonical: "/docs/scoring" },
  keywords: keywordsFor("/docs/scoring"),
};

const BODY = `
Each audit runs up to 22 deterministic checks against three fetches: the page you submit, the final origin's \`robots.txt\`, and the final origin's \`llms.txt\`. When \`robots.txt\` returns an ordinary 4xx response other than 429, one passing no-rules check replaces the five bot checks and the report holds 18 checks. For a server error, 429, network failure or redirect failure, one failed availability check replaces them instead: eligibility is unknown, not blocked or allowed. The other lanes still run. No LLM calls, no sampling. The same page state scores the same.

## How is the score computed?

Each lane's score is simply the percentage of its checks that pass. The overall score is the weighted average of the five lanes:

| Lane | Weight | Checks |
|---|---|---|
| AI Crawler Access | 25 | 6 |
| Citability | 25 | 5 |
| Metadata & Sharing | 20 | 5 |
| Structured Data | 20 | 3 |
| Trust Signals | 10 | 3 |

The crawler methodology now measures five search crawlers rather than the earlier training-crawler list. Earlier scores are not directly comparable; re-run the same URLs to establish a baseline with this method.

The AI Crawler Access count assumes the origin serves a \`robots.txt\`. Without one, that lane runs two checks.

Worked example: if you score 100 on everything except Structured Data at 33 (one of three checks passing), the overall is (25·100 + 25·100 + 20·100 + 20·33 + 10·100) / 100 ≈ **87 → grade B**.

## What are the grade bands?

- **A**: 90 to 100
- **B**: 80 to 89
- **C**: 65 to 79
- **D**: 50 to 64
- **F**: below 50

## Lane 1: AI Crawler Access (weight 25)

Whether the audited path is permitted for search crawlers. A missing robots file imposes no rules; a failed fetch leaves eligibility unknown. Availability is scored separately from the independent llms.txt check.

- **Googlebot allowed**: Google's search crawler.
- **Bingbot allowed**: Bing's search crawler.
- **OAI-SearchBot allowed**: OpenAI's search crawler.
- **Claude-SearchBot allowed**: Anthropic's search crawler.
- **PerplexityBot allowed**: Perplexity's search crawler.
- **llms.txt present**: a curated markdown map, served at \`/llms.txt\`. The check requires a non-empty file that isn't an HTML error page. Its presence is a discovery-file check, not proof of indexation or citation.

Named groups override wildcard rules; repeated matching groups are combined. Rules apply to the final page path and query. The longest matching path wins, with Allow winning equal specificity. Wildcards and terminal end anchors are supported.

GPTBot, ClaudeBot and CCBot cover model-development or dataset collection. Google-Extended controls separate Gemini training and grounding uses, not inclusion in Google Search. Blocking them does not lower this search-crawler score. User-triggered fetch agents are also distinct from search indexing. See [OpenAI's crawler documentation](https://developers.openai.com/api/docs/bots), [Anthropic's crawler guidance](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler), [Google's crawler overview](https://developers.google.com/search/docs/crawling-indexing/overview-google-crawlers) and [Perplexity's bots documentation](https://docs.perplexity.ai/docs/resources/perplexity-crawlers). Permission alone does not establish indexation, citation or recommendation.

## Lane 2: Metadata & Sharing (weight 20)

What engines and link previews see before reading a word of your content.

- **Title tag**: present and 15–70 characters.
- **Meta description**: present and 50–160 characters. Answer engines frequently lift these verbatim.
- **Canonical URL**: a \`<link rel="canonical">\` so citations consolidate to one URL.
- **Open Graph tags**: both \`og:title\` and \`og:image\` present.
- **HTTPS**: the final URL after redirects resolves over HTTPS.

## Lane 3: Structured Data (weight 20)

JSON-LD identifies the entities and relationships described on your page in a format machines can read.

- **JSON-LD structured data**: at least one valid \`application/ld+json\` block declaring a type.
- **Entity schema**: an \`Organization\`, \`Person\`, or \`LocalBusiness\` node.
- **FAQ schema.** Signal checks for a \`FAQPage\` node. Check that the markup matches the questions and answers visible on your page.

## Lane 4: Citability (weight 25)

Whether there's a clean passage for an engine to quote.

- **Single clear H1**: exactly one \`<h1>\` on the page.
- **Section structure**: at least two \`<h2>\` headings; passages need boundaries.
- **Content depth**: at least 300 words of visible text after stripping markup.
- **Lists or tables**: at least one \`<ul>\`, \`<ol>\`, or table-like structure.
- **Question-form headings**: at least one H2/H3 phrased as a question (contains "?", or starts with how/what/why/when/which).

## Lane 5: Trust Signals (weight 10)

Cheap-to-fake signals are weighted low, but their absence still costs citations.

- **About page linked**: a link whose href contains \`/about\`.
- **Contact method visible**: a \`/contact\` link or a \`mailto:\` address.
- **Dates / freshness signals**: \`<time>\` elements, \`datetime\` attributes, or \`datePublished\`/\`dateModified\` markup.

## How are the "fix these first" items ranked?

Each failed check carries a suggested fix. Fixes are sorted by their lane's weight (heaviest lanes first) and the top five become your priority list. Fixing in that order moves the score fastest.

## Limits worth knowing

- The audit inspects **the URL you submit**, not your whole site. Run it on your homepage and your key landing pages separately.
- Fetches follow up to 5 redirects, time out at 10 seconds per resource, and cap responses at 4 MB.
- Server-side rendering matters: checks read the HTML your server returns. Content that only appears after client-side JavaScript runs is invisible to the auditor, and to most crawlers.
`;

export default function ScoringPage() {
  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">How the AI visibility score works</h1>
      <p className="mt-3 text-muted">
        See how up to 22 checks across five weighted categories produce your score and grade.
      </p>
      <div
        className="prose-suede mt-6"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(BODY) }}
      />
      <p className="mt-10 rounded-2xl border border-accent/30 bg-accent/[0.06] px-5 py-4 text-sm">
        Failing a check? Each fix has a copy-pasteable example in the{" "}
        <Link href="/docs/fixes" className="font-semibold text-accent-strong underline underline-offset-2">
          Fix guide
        </Link>
        .
      </p>
    </article>
  );
}
