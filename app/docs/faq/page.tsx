import { pageSocialMetadata } from "@/lib/site";
import type { Metadata } from "next";
import { keywordsFor } from "@/lib/keywords";
import Link from "next/link";

const title = "AI Visibility Audit FAQ | Suede Signal";
const description =
  "Get answers about AI crawler checks, grades, browser history and competitor comparisons. Learn what a high score tells you about potential citations.";

export const metadata: Metadata = {
  title,
  description,
  ...pageSocialMetadata("/docs/faq", title, description),
  alternates: { canonical: "/docs/faq" },
  keywords: keywordsFor("/docs/faq"),
};

const FAQS = [
  {
    q: "What does Suede Signal actually check?",
    a: "Up to 22 deterministic checks across five lanes: whether AI crawlers (Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot, PerplexityBot) can read your site, whether llms.txt exists, metadata and Open Graph quality, JSON-LD structured data, passage-level citability, and trust signals like about pages and freshness markup.",
  },
  {
    q: "Why does AI visibility matter?",
    a: "People use AI search to research products and services. If a search crawler can access your page, it can read the facts and explanations you publish. Whether an answer cites that page depends on the query and other sources.",
  },
  {
    q: "Where does Suede Signal save my scores?",
    a: "Your browser stores up to 200 scan summaries in localStorage, including each site host, score, grade and scan time. Clear site data for Suede Signal in this browser to remove that history.",
  },
  {
    q: "How is this different from an SEO audit?",
    a: "Classic SEO optimizes for ranked links. AI visibility optimizes for being quoted in an answer: crawler permissions, entity schema, question-shaped headings, and direct extractable passages. Some checks overlap; the intent doesn't.",
  },
  {
    q: "Does a high score guarantee AI engines will cite me?",
    a: "No, and be suspicious of any tool that promises that. The audit checks the durable fundamentals that make citation possible: readability by crawlers, verifiable identity, and extractable passages. Engines weigh many other signals, including third-party mentions, and their behavior changes.",
  },
  {
    q: "Why does my score differ from what I see in a browser?",
    a: "The auditor reads the HTML your server returns, like a crawler does. Content rendered only by client-side JavaScript, geo-gated pages, and bot walls change what the auditor (and real AI crawlers) can see.",
  },
  {
    q: "Can I compare against competitors?",
    a: "Yes. Add up to two competitor URLs on the home page. The comparison table shows how each page scored for crawler access, metadata, structured data, citability and trust.",
  },
  {
    q: "Does the audit crawl my whole site?",
    a: "No, it audits the exact URL you submit plus the origin's robots.txt and llms.txt. Run separate audits for your homepage and key landing pages.",
  },
  {
    q: "Is there an API?",
    a: "Yes. POST /api/audit runs the full audit and GET /api/mentions runs a community mention scan. Both are free, unauthenticated, and documented on the API reference page.",
  },
  {
    q: "What is Mention Watch?",
    a: "Mention Watch searches Reddit and Hacker News for a brand or topic. It ranks up to 12 matches by votes and comments. You can edit a reply template that discloses your affiliation and post the reply yourself.",
  },
  {
    q: "Can I use a Mention Watch result in Suede Agent Studio?",
    a: "Yes. Choose Build this agent after a scan to set up a reply-drafting agent in Suede Agent Studio. It uses a matching thread as context. You run the scan in Signal and decide whether to post each reply.",
  },
  {
    q: "How often should I re-audit?",
    a: "After each change you ship from the fix list, and roughly monthly otherwise. Scans from the same browser keep a local history, so you'll see the score trend between runs.",
  },
];

export default function FaqPage() {
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": "https://signal.suedeai.ai/docs/faq#faqpage",
    url: "https://signal.suedeai.ai/docs/faq",
    isPartOf: { "@id": "https://signal.suedeai.ai/#website" },
    publisher: { "@id": "https://suedeai.ai/#organization" },
    mainEntity: FAQS.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <h1 className="text-3xl font-bold tracking-tight text-foreground">AI visibility audit FAQ</h1>
      <p className="mt-3 text-muted">
        Learn how to read your score, compare pages and manage scan history.
      </p>
      <div className="mt-6 space-y-2">
        {FAQS.map((f) => (
          <details
            key={f.q}
            className="group rounded-2xl border border-border bg-surface px-5 py-4 shadow-sm"
          >
            <summary className="cursor-pointer list-none marker:content-none">
              <h2 className="inline font-medium text-foreground">
                <span className="mr-2 inline-block text-muted transition group-open:rotate-90">
                  ▸
                </span>
                {f.q}
              </h2>
            </summary>
            <p className="mt-3 pl-6 text-sm leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-sm text-muted">
        Something missing? Check the{" "}
        <Link href="/docs/scoring" className="text-accent-strong underline underline-offset-2">
          scoring methodology
        </Link>{" "}
        or email{" "}
        <a href="mailto:hello@suedeai.ai" className="text-accent-strong underline underline-offset-2">
          hello@suedeai.ai
        </a>
        .
      </p>
    </article>
  );
}
