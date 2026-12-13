import { pageSocialMetadata } from "@/lib/site";
import type { Metadata } from "next";
import { keywordsFor } from "@/lib/keywords";
import { renderMarkdown } from "@/lib/markdown";

const title = "AI Visibility Fixes for robots.txt and Schema | Suede Signal";
const description =
  "Fix AI crawler access in robots.txt, review llms.txt, add accurate JSON-LD and improve page structure with examples for each part of the audit.";

export const metadata: Metadata = {
  title,
  description,
  ...pageSocialMetadata("/docs/fixes", title, description),
  alternates: { canonical: "/docs/fixes" },
  keywords: keywordsFor("/docs/fixes"),
};

const BODY = `
Each check in the audit has a concrete fix. This page collects them with copy-pasteable examples, ordered by lane weight. Start at the top and the score moves fastest.

## How do I unblock AI crawlers? (lane weight 25)

Check the final host's \`robots.txt\` and the rules for the page you audited. If the audit reports unknown access, restore the robots response and retry first. Server errors and timeouts are not missing files.

For a public path that should be searchable, a narrow allow rule can preserve private exclusions. For example:

\`\`\`text
User-agent: Googlebot
User-agent: Bingbot
User-agent: OAI-SearchBot
User-agent: Claude-SearchBot
User-agent: PerplexityBot
Disallow: /private/
Allow: /private/public-guide
\`\`\`

Merge changes with the site's existing rules. Named groups replace wildcard fallback for the named crawler, so carry forward every private-path exclusion that should still apply. A missing file (ordinary 4xx other than 429) imposes no crawl rules. Robots directives control cooperative crawlers, not access authorization.

Training crawlers such as GPTBot, ClaudeBot and CCBot and the Google-Extended control are separate choices; opting out does not require a change to improve this search-crawler score. User-triggered fetchers are separate too. Allowing search crawlers does not guarantee indexing or citation.

**llms.txt**: serve a markdown file at \`/llms.txt\` that maps your key pages:

\`\`\`markdown
# Your Company

> One-sentence description of what you do and for whom.

## Product

- [Pricing](https://example.com/pricing): plans and what each includes
- [Docs](https://example.com/docs): setup and API reference

## Company

- [About](https://example.com/about): team, history, contact
\`\`\`

Keep it short and curated. It's a reading guide for machines, not a sitemap dump.

## How do I make a page citable? (lane weight 25)

- **Exactly one H1.** State the page's answer in plain language. Multiple H1s blur what the page is about; zero leaves engines guessing.
- **At least two H2 sections.** Engines cite passages, and passages need boundaries. Each H2 should mark a self-contained chunk.
- **Review the word count.** Signal flags pages with fewer than 300 visible words. This threshold belongs to the audit. Add examples or evidence where they help readers and skip filler.
- **Use lists where they help.** Number a sequence of steps or put comparable facts in a table.
- **Ask the question, then answer it.** At least one heading phrased the way users ask ("How much does X cost?") followed by a direct 1–2 sentence answer before any elaboration.

One structural warning: the auditor (like most crawlers) reads the HTML your server returns. If your content only renders client-side, it doesn't exist for this lane. Server-render anything you want quoted.

## How do I fix metadata? (lane weight 20)

\`\`\`html
<title>Plain-language product name and who it's for (15–70 chars)</title>
<meta name="description" content="A 50–160 character answer to the query this page targets. Engines lift these verbatim, so write it as the answer." />
<link rel="canonical" href="https://example.com/this-page" />
<meta property="og:title" content="Same title, social-ready" />
<meta property="og:image" content="https://example.com/og.png" />
\`\`\`

And serve everything over HTTPS. Engines deprioritize insecure sources, and some fetchers refuse them outright.

## What structured data do I need? (lane weight 20)

Minimum viable JSON-LD, an entity block so engines can verify who you are:

\`\`\`html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "name": "Your Company",
      "url": "https://example.com",
      "logo": "https://example.com/logo.png",
      "sameAs": [
        "https://github.com/yourcompany",
        "https://www.linkedin.com/company/yourcompany"
      ]
    },
    { "@type": "WebSite", "name": "Your Company", "url": "https://example.com" }
  ]
}
</script>
\`\`\`

Use \`FAQPage\` only for questions and answers visible on the page. Replace the example below with the exact text readers see.

\`\`\`html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [{
    "@type": "Question",
    "name": "How does pricing work?",
    "acceptedAnswer": { "@type": "Answer", "text": "Direct, complete answer here." }
  }]
}
</script>
\`\`\`

Check each question and answer against the page after every edit. Valid markup alone cannot guarantee a rich result or a citation.

## How do I fix trust signals? (lane weight 10)

- Link an **About page** (\`/about\`) from the audited page. Entity verification is a core trust signal.
- Show a **contact route**: a \`/contact\` link or a visible \`mailto:\` address.
- Add **freshness markup**: a \`<time datetime="2026-07-18">\` on visible dates, or \`datePublished\`/\`dateModified\` in your JSON-LD.

## In what order should I fix things?

The audit already ranks your top five by lane weight, but the general order is: unblock crawlers (the other fixes cannot help if engines can't read you) → make the page citable → metadata → schema → trust signals. Re-run the audit after each change; scans from the same browser keep a local history so you can watch the score move.
`;

export default function FixesPage() {
  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">AI visibility fixes for your site</h1>
      <p className="mt-3 text-muted">
        Start with crawler access, then check page structure, metadata, schema and trust signals.
      </p>
      <div
        className="prose-suede mt-6"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(BODY) }}
      />
    </article>
  );
}
