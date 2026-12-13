"use client";

import { useEffect, useState } from "react";
import type { AuditReport, Lane } from "@/lib/audit";
import { SignalGauge } from "@/app/components/SignalGauge";
import { OrbitIcons } from "@/app/components/OrbitIcons";
import { Marquee } from "@/app/components/Marquee";
import { AgentFlowPreview } from "@/app/components/AgentFlowPreview";
import { SiteFooter } from "@/app/components/SiteFooter";

// Suede Agent Studio's home page: agents.suedeai.ai and suedeai.ai/agents both
// redirect here, so link it directly.
const AGENT_STUDIO_URL = "https://suedeai.app/";
const AGENT_STUDIO_HOME = AGENT_STUDIO_URL;

const EXAMPLE_DOMAIN = "suedeai.ai";

type HistoryEntry = { host: string; score: number; grade: string; at: string };

const HISTORY_KEY = "ss-history";

function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]) {
  localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(-200)));
}

function scoreText(score: number) {
  if (score >= 80) return "text-emerald-600";
  if (score >= 60) return "text-amber-600";
  return "text-red-600";
}

function hostOf(url: string) {
  try {
    return new URL(/^https?:\/\//i.test(url) ? url : `https://${url}`).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function LaneCard({ lane }: { lane: Lane }) {
  const [open, setOpen] = useState(false);
  const failed = lane.checks.filter((c) => !c.passed).length;
  return (
    <div className="rounded-2xl border border-border bg-surface shadow-sm">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-4 px-5 py-4 text-left"
      >
        <div className="flex-1">
          <div className="flex items-baseline justify-between">
            <span className="font-medium text-foreground">{lane.title}</span>
            <span className="font-mono text-sm tabular-nums text-muted">{lane.score}/100</span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-border">
            <div
              className={`h-full rounded-full ${lane.score >= 80 ? "bg-emerald-500" : lane.score >= 60 ? "bg-amber-500" : "bg-red-500"} transition-all duration-700`}
              style={{ width: `${lane.score}%` }}
            />
          </div>
        </div>
        <span className="shrink-0 text-xs text-muted">
          {failed === 0 ? "all clear" : `${failed} issue${failed > 1 ? "s" : ""}`} {open ? "▾" : "▸"}
        </span>
      </button>
      {open && (
        <ul className="border-t border-border px-5 py-3 text-sm">
          {lane.checks.map((c) => (
            <li key={c.id} className="flex gap-3 py-1.5">
              <span className={c.passed ? "text-emerald-600" : "text-red-500"}>
                {c.passed ? "✓" : "✕"}
              </span>
              <span>
                <span className="text-foreground">{c.label}</span>
                <span className="text-muted">: {c.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TrendBadge({ report, history }: { report: AuditReport; history: HistoryEntry[] }) {
  const host = hostOf(report.finalUrl);
  const prior = history.filter((h) => h.host === host && h.at < report.fetchedAt);
  if (prior.length === 0) {
    return <span className="text-xs text-muted">first scan of this domain</span>;
  }
  const last = prior[prior.length - 1];
  const delta = report.score - last.score;
  const cls = delta > 0 ? "text-emerald-600" : delta < 0 ? "text-red-600" : "text-muted";
  const arrow = delta > 0 ? "▲" : delta < 0 ? "▼" : "•";
  return (
    <span className={`text-xs font-medium ${cls}`}>
      {arrow} {delta === 0 ? "no change" : `${delta > 0 ? "+" : ""}${delta}`} vs{" "}
      {new Date(last.at).toLocaleDateString()} · {prior.length + 1} scans tracked
    </span>
  );
}

function ReportDetail({ report, history }: { report: AuditReport; history: HistoryEntry[] }) {
  return (
    <div className="animate-sweep-in space-y-6">
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-border bg-surface px-6 py-8 shadow-sm sm:flex-row sm:justify-between">
        <SignalGauge score={report.score} grade={report.grade} size={172} />
        <div className="text-center sm:text-right">
          <p className="text-lg font-semibold text-foreground">{report.score}/100 AI visibility</p>
          <p className="mt-1 text-sm break-all text-muted">{report.finalUrl}</p>
          <p className="mt-1 text-xs text-muted">{new Date(report.fetchedAt).toLocaleString()}</p>
          <p className="mt-2">
            <TrendBadge report={report} history={history} />
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {report.lanes.map((lane) => (
          <LaneCard key={lane.id} lane={lane} />
        ))}
      </div>

      {report.topFixes.length > 0 && (
        <div className="rounded-2xl border border-accent/30 bg-accent/[0.06] p-6">
          <h2 className="font-semibold text-accent-strong">Fix these first</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-foreground/90">
            {report.topFixes.map((fix, i) => (
              <li key={i}>{fix}</li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

function CompareTable({ reports }: { reports: AuditReport[] }) {
  const laneIds = reports[0].lanes.map((l) => ({ id: l.id, title: l.title }));
  const best = Math.max(...reports.map((r) => r.score));
  return (
    <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left">
            <th className="px-5 py-4 font-medium text-muted">Lane</th>
            {reports.map((r) => (
              <th key={r.finalUrl} className="px-5 py-4">
                <div className="font-semibold text-foreground">{hostOf(r.finalUrl)}</div>
                <div className={`mt-1 text-lg font-bold ${scoreText(r.score)}`}>
                  {r.grade} · {r.score}
                  {r.score === best && reports.length > 1 && (
                    <span className="ml-2 rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700">
                      LEADER
                    </span>
                  )}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {laneIds.map((lane) => {
            const laneBest = Math.max(
              ...reports.map((r) => r.lanes.find((l) => l.id === lane.id)?.score ?? 0)
            );
            return (
              <tr key={lane.id} className="border-b border-border/60 last:border-0">
                <td className="px-5 py-3 text-muted">{lane.title}</td>
                {reports.map((r) => {
                  const s = r.lanes.find((l) => l.id === lane.id)?.score ?? 0;
                  return (
                    <td key={r.finalUrl} className="px-5 py-3">
                      <span className={`tabular-nums font-medium ${scoreText(s)}`}>{s}</span>
                      {s === laneBest && reports.length > 1 && s > 0 && (
                        <span className="ml-1.5 text-emerald-600/70">▲</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

type Mention = {
  id: string;
  title: string;
  source: string;
  ups: number;
  comments: number;
  permalink: string;
  createdUtc: number;
  excerpt: string;
};

function draftReply(brand: string, m: Mention): string {
  return [
    `Disclosure up front: I work on ${brand}, so weigh accordingly.`,
    ``,
    `Since "${m.title}" is on topic, adding one option to the thread. ${brand} [one honest sentence on what it does and who it's for; edit before posting].`,
    ``,
    `Not here to pitch. Happy to answer questions in-thread if it's useful, and genuinely fine if a different tool fits better.`,
  ].join("\n");
}

function MentionCard({ mention, brand }: { mention: Mention; brand: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
      <div className="flex items-baseline justify-between gap-4">
        <a
          href={mention.permalink}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-foreground transition hover:text-accent-strong"
        >
          {mention.title}
        </a>
        <span className="shrink-0 text-xs text-muted">
          {mention.source} · ↑{mention.ups} · {mention.comments} comments
        </span>
      </div>
      {mention.excerpt && <p className="mt-2 text-sm text-muted">{mention.excerpt}…</p>}
      <div className="mt-3">
        {draft === null ? (
          <button
            onClick={() => setDraft(draftReply(brand, mention))}
            className="text-sm font-medium text-accent-strong transition hover:text-accent"
          >
            Draft a reply ▸
          </button>
        ) : (
          <div className="space-y-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={6}
              className="w-full rounded-xl border border-border bg-background p-3 text-sm text-foreground outline-none focus:border-accent"
            />
            <div className="flex items-center gap-3 text-sm">
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(draft);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="rounded-full bg-accent px-4 py-1.5 font-medium text-white transition hover:bg-accent-strong"
              >
                {copied ? "Copied ✓" : "Copy draft"}
              </button>
              <span className="text-xs text-muted">Edit before posting. Disclosure stays in.</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function BuildAgentButton({
  brand,
  mention,
  mentionCount,
}: {
  brand: string;
  mention: Mention;
  mentionCount: number;
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ flowId: string; ownerKey: string; flowsUrl: string } | null>(
    null
  );
  const [copied, setCopied] = useState(false);

  async function build() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/agent-studio/create-flow", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          mention: { title: mention.title, excerpt: mention.excerpt, source: mention.source },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not create the agent.");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the agent.");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="rounded-2xl border border-accent/30 bg-accent/[0.06] px-5 py-4">
        <p className="text-sm font-medium text-foreground">
          Agent created in Suede Agent Studio. It drafts replies with a real Claude call,
          seeded from &quot;{mention.title}&quot;.
        </p>
        <p className="mt-1 text-xs text-muted">
          Paste this workspace key into the &quot;Claim a workspace on this device&quot; box on
          the Flows page to open it. Treat it like a password. It&apos;s the only way in.
        </p>
        <div className="mt-3 flex items-center gap-2">
          <code className="min-w-0 flex-1 truncate rounded-lg border border-border bg-background px-3 py-2 text-xs text-foreground">
            {result.ownerKey}
          </code>
          <button
            onClick={async () => {
              await navigator.clipboard.writeText(result.ownerKey);
              setCopied(true);
              setTimeout(() => setCopied(false), 1500);
            }}
            className="shrink-0 rounded-lg bg-accent px-3 py-2 text-xs font-medium text-white transition hover:bg-accent-strong"
          >
            {copied ? "Copied ✓" : "Copy key"}
          </button>
        </div>
        <a
          href={result.flowsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-block text-sm font-semibold text-accent-strong transition hover:text-accent"
        >
          Open Suede Agent Studio ↗
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-3 rounded-2xl border border-accent/30 bg-accent/[0.06] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-foreground/90">
        Found {mentionCount} live thread{mentionCount > 1 ? "s" : ""} to work by hand. Build a
        real reply-drafting agent from &quot;{mention.title}&quot; instead.
      </p>
      <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
        <button
          onClick={build}
          disabled={loading}
          className="rounded-full bg-foreground px-5 py-2 text-sm font-semibold text-background transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Building…" : "Build this agent →"}
        </button>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    </div>
  );
}

function MentionWatch({ brand }: { brand: string }) {
  const [query, setQuery] = useState(brand);
  const [mentions, setMentions] = useState<Mention[] | null>(null);
  const [unavailable, setUnavailable] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function scan(e?: React.FormEvent) {
    e?.preventDefault();
    if (!query.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/mentions?q=${encodeURIComponent(query.trim())}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scan failed.");
      setMentions(data.mentions);
      setUnavailable(data.unavailable ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="mention-watch" className="mt-16 scroll-mt-8">
      <h2 className="text-sm font-semibold tracking-wide text-muted uppercase">Mention watch</h2>
      <p className="mt-2 text-sm text-muted">
        Search Reddit and Hacker News for your brand or topic, then draft a reply
        that explains your connection to the brand.
      </p>
      <form onSubmit={scan} className="mt-4 flex gap-3">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="brand or topic"
          className="min-w-0 flex-1 rounded-full border border-border bg-surface px-5 py-3 text-foreground placeholder-muted/60 shadow-sm outline-none transition focus:border-accent"
          spellCheck={false}
        />
        <button
          type="submit"
          disabled={loading || !query.trim()}
          className="rounded-full border border-accent/50 px-5 py-3 font-medium text-accent-strong transition hover:bg-accent/10 disabled:opacity-40"
        >
          {loading ? "Scanning…" : "Scan communities"}
        </button>
      </form>

      {error && (
        <p className="mt-4 rounded-2xl border border-red-300 bg-red-50 px-5 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {mentions !== null && !error && (
        <div className="mt-4 space-y-3">
          {unavailable.length > 0 && (
            <p className="text-xs text-muted">
              {unavailable.join(" and ")} unreachable right now. Showing the rest.
            </p>
          )}
          {mentions.length === 0 ? (
            <p className="rounded-2xl border border-border bg-surface px-5 py-4 text-sm text-muted shadow-sm">
              No matching threads for “{query}” in the available results. Try a
              different spelling, product name or topic.
            </p>
          ) : (
            <>
              {mentions.map((m) => (
                <MentionCard key={m.id} mention={m} brand={brand} />
              ))}
              <BuildAgentButton brand={brand} mention={mentions[0]} mentionCount={mentions.length} />
            </>
          )}
        </div>
      )}
    </section>
  );
}

const FAQS = [
  {
    q: "What does the Suede Signal AI crawler checker test?",
    a: "Up to 22 deterministic checks across five weighted lanes: AI crawler access in robots.txt and llms.txt, metadata and sharing tags, JSON-LD structured data, passage-level citability, and trust signals such as about pages, contact routes and freshness markup. Every failed check comes with the repair.",
  },
  {
    q: "Which AI crawlers does it check in robots.txt?",
    a: "Five crawlers that feed search and answer engines: Googlebot (Google Search and AI Overviews), Bingbot (Bing and the answers built on its index), OAI-SearchBot (ChatGPT search), Claude-SearchBot (Claude's search index) and PerplexityBot (Perplexity answers). The checker reads the robots.txt rules that apply to the exact page you submit.",
  },
  {
    q: "Does blocking GPTBot remove my site from ChatGPT search?",
    a: "No. GPTBot is OpenAI's training crawler. ChatGPT search uses OAI-SearchBot. You can disallow GPTBot to decline model training and still allow OAI-SearchBot so your pages stay eligible for ChatGPT search answers. Anthropic splits ClaudeBot (training) from Claude-SearchBot (search) the same way.",
  },
  {
    q: "What is llms.txt and does the checker look for it?",
    a: "llms.txt is a Markdown file at the root of your domain that gives AI systems a short summary of the site and links to its most useful pages. The checker requests /llms.txt on the final origin and passes the check when it finds one.",
  },
  {
    q: "Is an AI crawler check the same as a GEO audit?",
    a: "It is the first layer of one. Generative engine optimization starts with crawler access, metadata, schema and citable passages, which is what Suede Signal grades. A full-stack GEO engagement adds content, entity work and citation tracking across the engines, which is what Suede GEO and the Suede SEO practice deliver.",
  },
  {
    q: "How is this different from an SEO audit?",
    a: "Classic SEO optimizes for ranked links. AI search visibility optimizes for being quoted in an answer: crawler permissions, entity schema, question-shaped headings and direct, extractable passages. The two share a technical base, so a clean crawler check strengthens both.",
  },
  {
    q: "Can I compare my site against competitors?",
    a: "Yes. Add up to two competitor URLs and you get a lane-by-lane table showing where you lead and where a competitor's site is easier for AI engines to read.",
  },
  {
    q: "Where does Suede Signal save my scores?",
    a: "Your browser stores up to 200 scan summaries. Each includes the site host, score, grade and scan time. Clear site data for Suede Signal in this browser to remove that history.",
  },
  {
    q: "What does the Mention Watch agent do?",
    a: "Choose Build this agent to set up a reply-drafting agent in Suede Agent Studio. It uses a matching thread as context. You run the agent, review its draft and post the reply yourself.",
  },
];

const FAQ_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://signal.suedeai.ai/#faq",
  isPartOf: { "@id": "https://signal.suedeai.ai/#website" },
  publisher: { "@id": "https://suedeai.ai/#organization" },
  mainEntity: FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

// What each audit lane tests, mirroring lib/audit.ts (weights and check labels).
const LANES_EXPLAINED = [
  {
    lane: "AI Crawler Access",
    weight: 25,
    tests: "robots.txt rules for Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot and PerplexityBot on the audited path, plus llms.txt at the root.",
    why: "A blocked crawler never reads the page, so nothing else on it can be quoted.",
  },
  {
    lane: "Metadata & Sharing",
    weight: 20,
    tests: "Title tag length, meta description length, canonical URL, Open Graph tags and HTTPS.",
    why: "These are the labels engines use to name, dedupe and preview your page.",
  },
  {
    lane: "Structured Data",
    weight: 20,
    tests: "JSON-LD present, an Organization or Person entity, and FAQPage schema.",
    why: "Schema states who you are and which answers the page holds, in a format machines parse directly.",
  },
  {
    lane: "Citability",
    weight: 25,
    tests: "One clear H1, two or more H2 sections, 300+ words, lists or tables, and question-form headings.",
    why: "Answer engines lift self-contained passages. Structure is what makes a passage liftable.",
  },
  {
    lane: "Trust Signals",
    weight: 10,
    tests: "A linked about page, a visible contact method, and dates or freshness markup.",
    why: "Engines weigh who stands behind a claim and how current it is.",
  },
];

const CRAWLERS = [
  { bot: "Googlebot", powers: "Google Search, including AI Overviews and AI Mode" },
  { bot: "Bingbot", powers: "Bing search and the AI answers built on the Bing index" },
  { bot: "OAI-SearchBot", powers: "ChatGPT search results and citations" },
  { bot: "Claude-SearchBot", powers: "Claude's search index for cited answers" },
  { bot: "PerplexityBot", powers: "Perplexity's search index and linked answers" },
];

const ROBOTS_EXAMPLE = `# Keep answer engines able to read and cite you
User-agent: OAI-SearchBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

# Optional: decline model training without leaving AI search
User-agent: GPTBot
Disallow: /

User-agent: ClaudeBot
Disallow: /

Sitemap: https://www.example.com/sitemap.xml`;

const FIX_STEPS = [
  {
    title: "Open robots.txt to the search crawlers",
    body: "Remove any Disallow rule that covers your public pages for Googlebot, Bingbot, OAI-SearchBot, Claude-SearchBot or PerplexityBot. Decide training bots such as GPTBot and ClaudeBot separately.",
  },
  {
    title: "Publish llms.txt",
    body: "Add a Markdown file at /llms.txt with a one-paragraph summary of the business and links to your key service, pricing and about pages.",
  },
  {
    title: "Declare your entity in JSON-LD",
    body: "Add Organization (or Person) schema with name, url, logo and sameAs profiles, and FAQPage schema wherever the page shows questions and answers.",
  },
  {
    title: "Fix titles, descriptions and canonicals",
    body: "Give every page a unique 15 to 70 character title, a 50 to 160 character description, a self-referencing canonical and Open Graph tags.",
  },
  {
    title: "Structure pages for quoting",
    body: "Use one H1, question-form H2s, and a direct two-to-three sentence answer under each one. Serve that text in the HTML, not only after JavaScript runs.",
  },
  {
    title: "Show who stands behind the page",
    body: "Link an about page, show a contact method, and mark publish and update dates so engines can judge freshness.",
  },
];

// Main Suede sites, each verified HTTP 200 on 2026-12-04. suedeai.ai/seo and
// suedeai.ai/agents redirect to suedeai.agency and suedeai.app, so those final
// URLs are linked directly.
const MAIN_SITE_LINKS = [
  {
    href: "https://suedeai.ai/",
    label: "Suede: AI engineering, GEO and AI search visibility",
    body: "The company behind Suede Signal, Suede SEO and Suede Agent Studio.",
  },
  {
    href: "https://suedeai.ai/geo",
    label: "Suede GEO: generative engine optimization",
    body: "Full-stack GEO for crawler access, page content and citation tracking across AI search engines.",
  },
  {
    href: "https://suedeai.agency/",
    label: "Suede SEO: AI SEO and GEO agency",
    body: "The Jupiter, Florida agency helps businesses fix technical SEO and AI visibility issues.",
  },
  {
    href: "https://suedeai.agency/services/technical-seo",
    label: "Technical SEO audits and implementation",
    body: "robots.txt, sitemaps, canonicals, rendering and schema, fixed in your codebase.",
  },
  {
    href: "https://suedeai.app/seo-audit",
    label: "SEO audit for Suede Agent Studio members",
    body: "See prioritized findings and evidence from a prospect’s site. The SEO audit is free to all members.",
  },
  {
    href: "https://suedeai.app/",
    label: "Suede Agent Studio: AI agents and CRM",
    body: "Run follow-up, reporting and outreach as agents that work while you sleep.",
  },
];

export default function Home() {
  const [urls, setUrls] = useState<string[]>([""]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<AuditReport[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    setHistory(loadHistory());
  }, []);

  const filled = urls.filter((u) => u.trim());

  function setUrl(i: number, value: string) {
    setUrls((prev) => prev.map((u, idx) => (idx === i ? value : u)));
  }

  async function runAudit(targets: string[]) {
    if (targets.length === 0 || loading) return;
    setLoading(true);
    setError(null);
    setReports([]);
    try {
      const results = await Promise.all(
        targets.map(async (url) => {
          const res = await fetch("/api/audit", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || `Audit failed for ${url}.`);
          return data as AuditReport;
        })
      );
      setReports(results);
      setHistory((prev) => {
        const merged = [
          ...prev,
          ...results.map((r) => ({
            host: hostOf(r.finalUrl),
            score: r.score,
            grade: r.grade,
            at: r.fetchedAt,
          })),
        ];
        saveHistory(merged);
        return merged;
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Audit failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-16 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ_SCHEMA) }}
      />
      <header className="mt-6 flex items-center justify-between rounded-full border border-border bg-surface px-6 py-4 shadow-sm">
        <span className="flex items-center gap-2 font-bold tracking-tight text-foreground">
          <span
            className="inline-block h-5 w-5 rounded-md"
            style={{ background: "linear-gradient(135deg, var(--accent), #1c1917)" }}
          />
          Suede Signal
        </span>
        <div className="flex items-center gap-4 text-xs font-medium">
          <a href="/docs" className="text-muted transition hover:text-foreground">
            Docs
          </a>
          <a href="/articles" className="text-muted transition hover:text-foreground">
            Articles
          </a>
          <a
            href={AGENT_STUDIO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden text-accent-strong transition hover:text-accent sm:inline"
          >
            Suede Agent Studio ↗
          </a>
          <span className="hidden text-muted sm:inline">by Suede</span>
        </div>
      </header>

      <section className="relative mx-auto max-w-3xl pt-12 pb-8 text-center sm:pt-16">
        <OrbitIcons crawlers={CRAWLERS} />
        <span className="relative inline-block rounded-full border border-border bg-surface px-4 py-1.5 text-sm text-muted shadow-sm">
          <span className="font-semibold text-accent-strong">Free</span> AI crawler readiness check
        </span>
        <h1 className="relative mt-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
          AI crawler checker{" "}
          <br />
          <span className="text-accent">for AI search visibility</span>
        </h1>
        <p className="relative mx-auto mt-5 max-w-xl text-lg text-muted">
          Test your robots.txt against the crawlers behind Google AI Overviews, ChatGPT search,
          Claude and Perplexity, then check llms.txt, schema and citability. Get an A–F grade and
          a ranked fix list in seconds.
        </p>

        <form
          id="audit-form"
          onSubmit={(e) => {
            e.preventDefault();
            runAudit(filled);
          }}
          className="relative mt-8 scroll-mt-8 space-y-3"
        >
          {urls.map((u, i) => (
            <div key={i} className="flex gap-3">
              <input
                value={u}
                onChange={(e) => setUrl(i, e.target.value)}
                placeholder={i === 0 ? "yourdomain.com" : `competitor${i}.com`}
                className="min-w-0 flex-1 rounded-full border border-border bg-surface px-6 py-3.5 text-foreground placeholder-muted/60 shadow-sm outline-none transition focus:border-accent"
                spellCheck={false}
                autoFocus={i === 0}
              />
              {i === 0 ? (
                <button
                  type="submit"
                  disabled={loading || filled.length === 0}
                  className="rounded-full bg-accent px-7 py-3.5 font-semibold text-white shadow-sm transition hover:bg-accent-strong disabled:opacity-40"
                >
                  {loading ? "Auditing…" : "Audit"}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setUrls((prev) => prev.filter((_, idx) => idx !== i))}
                  className="rounded-full border border-border px-4 text-muted transition hover:text-foreground"
                  aria-label="Remove competitor"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
          {urls.length < 3 && (
            <button
              type="button"
              onClick={() => setUrls((prev) => [...prev, ""])}
              className="text-sm text-muted transition hover:text-accent-strong"
            >
              + Compare against a competitor
            </button>
          )}
        </form>

        <div className="relative mt-4 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => runAudit([EXAMPLE_DOMAIN])}
            disabled={loading}
            className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition hover:opacity-90 disabled:opacity-40"
          >
            See an example scan
          </button>
        </div>

        {reports.length === 0 && !loading && (
          <div className="relative mt-8 flex justify-center">
            <SignalGauge score={null} grade={null} size={200} />
          </div>
        )}
      </section>

      {loading && (
        <p className="mt-2 animate-pulse text-center text-sm text-muted">
          Fetching {filled.length > 1 ? `${filled.length} sites` : "your page"}: robots.txt,
          llms.txt, and schema…
        </p>
      )}

      {error && (
        <p className="mt-6 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {reports.length > 1 && (
        <section className="mt-12 space-y-4">
          <h2 className="text-sm font-semibold tracking-wide text-muted uppercase">
            Head to head
          </h2>
          <CompareTable reports={reports} />
        </section>
      )}

      {reports.length > 0 && (
        <>
          <section className="mt-12 space-y-12">
            {reports.map((r) => (
              <div key={r.finalUrl}>
                {reports.length > 1 && (
                  <h3 className="mb-4 text-sm font-semibold tracking-wide text-muted uppercase">
                    {hostOf(r.finalUrl)}
                  </h3>
                )}
                <ReportDetail report={r} history={history} />
              </div>
            ))}
          </section>
          <MentionWatch brand={hostOf(reports[0].finalUrl)} />
        </>
      )}

      {reports.length === 0 && !loading && (
        <>
          <section className="mt-12">
            <h2 className="text-center text-2xl font-bold text-foreground">
              AI search visibility starts with crawler access
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-center text-muted">
              ChatGPT, Claude, Perplexity and Google AI Overviews answer from pages their crawlers
              can fetch, parse and trust, then cite the source. One stray Disallow line in
              robots.txt removes a page from that pool. Suede Signal finds it, along with every
              metadata, schema and structure gap that keeps a readable page from being quoted.
            </p>
            <div className="mt-8">
              <Marquee />
            </div>
          </section>

          <section className="mt-14 space-y-12">
            <div className="flex flex-col items-center gap-8 sm:flex-row">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-wide text-accent-strong uppercase">
                  Graded scan
                </p>
                <h3 className="mt-2 text-2xl font-bold text-foreground">
                  See what answer engines can actually read on your site
                </h3>
                <p className="mt-2 text-muted">
                  Paste a URL, get an A–F grade in seconds. Five weighted lanes, up to 22 checks, and a
                  ranked fix list, the same lanes the Suede audit stack runs on production sites.
                </p>
              </div>
              <div className="flex flex-1 justify-center rounded-3xl border border-border bg-surface p-8 shadow-sm">
                <SignalGauge score={87} grade="B" size={160} />
              </div>
            </div>

            <div className="flex flex-col items-center gap-8 sm:flex-row-reverse">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-wide text-accent-strong uppercase">
                  Competitor lens
                </p>
                <h3 className="mt-2 text-2xl font-bold text-foreground">
                  Compare AI-readiness against your competitors
                </h3>
                <p className="mt-2 text-muted">
                  Line your site up against two competitors, lane by lane. See who the engines can
                  actually read, who has the schema, and who&apos;s winning citability.
                </p>
              </div>
              <div className="flex-1 space-y-2 rounded-3xl border border-border bg-surface p-6 shadow-sm">
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-4 py-2.5 text-sm">
                  <span className="font-medium text-foreground">yourbrand.com</span>
                  <span className="font-semibold text-emerald-700">A · 92 LEADER</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-background px-4 py-2.5 text-sm">
                  <span className="font-medium text-foreground">competitor.com</span>
                  <span className="font-semibold text-amber-700">C · 71</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center gap-8 sm:flex-row">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-wide text-accent-strong uppercase">
                  Mention watch
                </p>
                <h3 className="mt-2 text-2xl font-bold text-foreground">
                  Find conversations about your brand
                </h3>
                <p className="mt-2 text-muted">
                  Review up to 12 matches from Reddit and Hacker News, ranked by votes
                  and comments. Draft a reply that explains your affiliation.
                </p>
              </div>
              <div className="flex-1 rounded-3xl border border-border bg-surface p-5 shadow-sm">
                <p className="font-medium text-foreground">
                  Best AI visibility tool for a small team?
                </p>
                <p className="mt-1 text-xs text-muted">r/SaaS · ↑142 · 38 comments</p>
                <p className="mt-3 text-xs font-medium text-accent-strong">Draft a reply ▸</p>
              </div>
            </div>

            <div className="flex flex-col items-center gap-8 sm:flex-row-reverse">
              <div className="flex-1">
                <p className="text-xs font-semibold tracking-wide text-accent-strong uppercase">
                  Suede Agent Studio
                </p>
                <h3 className="mt-2 text-2xl font-bold text-foreground">
                  Turn a found thread into a real drafting agent
                </h3>
                <p className="mt-2 text-muted">
                  Run an audit, then scan for mentions and hit &quot;Build this agent&quot; on
                  the results. It creates a real flow in{" "}
                  <a
                    href={AGENT_STUDIO_HOME}
                    className="text-accent-strong underline underline-offset-4 transition hover:text-accent"
                  >
                    Suede Agent Studio
                  </a>
                  , a live Claude call that drafts the reply, seeded from the thread you found.
                  You review the draft and post it yourself.
                </p>
                <a
                  href="#audit-form"
                  className="mt-4 inline-block rounded-full bg-foreground px-6 py-3 text-sm font-semibold text-background transition hover:opacity-90"
                >
                  Run an audit ↓
                </a>
              </div>
              <div className="flex-1 rounded-3xl border border-border bg-surface p-6 shadow-sm">
                <AgentFlowPreview />
              </div>
            </div>
          </section>

          <section id="what-it-checks" className="mt-16 scroll-mt-8">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              What the AI crawler checker tests
            </h2>
            <p className="mt-3 max-w-3xl text-muted">
              Every audit fetches three things: the page you submit, the origin&apos;s robots.txt
              and its llms.txt. It runs up to 22 deterministic checks across five weighted lanes,
              rolls them into a 0 to 100 score and an A–F grade, and ranks the fixes that move the
              score most. No LLM calls and no sampling: the same page scores the same every time.
            </p>
            <div className="mt-6 overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead>
                  <tr className="border-b border-border text-muted">
                    <th className="px-4 py-3 font-medium">Lane</th>
                    <th className="px-4 py-3 font-medium">Weight</th>
                    <th className="px-4 py-3 font-medium">What it tests</th>
                    <th className="px-4 py-3 font-medium">Why it matters</th>
                  </tr>
                </thead>
                <tbody>
                  {LANES_EXPLAINED.map((l) => (
                    <tr key={l.lane} className="border-b border-border/60 align-top last:border-0">
                      <td className="px-4 py-3 font-medium text-foreground">{l.lane}</td>
                      <td className="px-4 py-3 tabular-nums text-foreground">{l.weight}%</td>
                      <td className="px-4 py-3 text-muted">{l.tests}</td>
                      <td className="px-4 py-3 text-muted">{l.why}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-muted">
              The full pass rule for each check is in the{" "}
              <a href="/docs/scoring" className="text-accent-strong underline underline-offset-4">
                scoring methodology
              </a>
              .
            </p>
          </section>

          <section id="robots-txt-ai-crawlers" className="mt-16 scroll-mt-8">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              robots.txt rules for AI crawlers
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="min-w-0">
                <p className="text-muted">
                  Search crawlers and training crawlers are different bots with different
                  user-agent names. The checker tests the five that decide whether your pages can
                  appear in search and AI answers:
                </p>
                <ul className="mt-4 space-y-2 text-sm">
                  {CRAWLERS.map((c) => (
                    <li
                      key={c.bot}
                      className="flex flex-col gap-0.5 rounded-xl border border-border bg-surface px-4 py-2.5 shadow-sm sm:flex-row sm:gap-3"
                    >
                      <code className="shrink-0 font-mono font-semibold text-foreground sm:w-40">
                        {c.bot}
                      </code>
                      <span className="text-muted">{c.powers}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-4 text-sm text-muted">
                  GPTBot, ClaudeBot and Google-Extended control model training, not search. You
                  can block them and keep every page eligible for ChatGPT search, Claude and
                  Google. The full breakdown is in{" "}
                  <a
                    href="/articles/which-ai-crawlers-to-allow"
                    className="text-accent-strong underline underline-offset-4"
                  >
                    Which AI crawlers should you allow?
                  </a>
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">
                  Example robots.txt that stays visible to AI search and declines training
                </p>
                <pre
                  className="mt-3 rounded-2xl bg-foreground p-4 text-xs leading-relaxed whitespace-pre-wrap break-words text-background sm:p-5"
                  style={{ overflowX: "auto" }}
                >
                  <code>{ROBOTS_EXAMPLE}</code>
                </pre>
              </div>
            </div>
          </section>

          <section id="how-to-fix" className="mt-16 scroll-mt-8">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              How to fix a failing AI crawler check
            </h2>
            <p className="mt-3 max-w-3xl text-muted">
              Work the report top-down: the ranked fix list puts the repairs with the biggest score
              gain first. These six cover all five lanes.
            </p>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FIX_STEPS.map((f, i) => (
                <li key={f.title} className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
                  <span className="font-mono text-xs text-accent-strong">0{i + 1}</span>
                  <h3 className="mt-1 font-semibold text-foreground">{f.title}</h3>
                  <p className="mt-2 text-sm text-muted">{f.body}</p>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted">
              Copy-paste code for every check is in the{" "}
              <a href="/docs/fixes" className="text-accent-strong underline underline-offset-4">
                fix guide
              </a>
              .
            </p>
          </section>

          <section id="full-stack-geo" className="mt-16 scroll-mt-8 rounded-3xl border border-border bg-surface p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              From crawler access to full-stack GEO
            </h2>
            <p className="mt-3 max-w-3xl text-muted">
              A clean crawler check makes your site readable. Getting it cited takes content,
              entity and citation work across every engine. That is the job of{" "}
              <a href="https://suedeai.ai/" className="text-accent-strong underline underline-offset-4">
                Suede
              </a>
              , founded by{" "}
              <a href="https://suedeai.ai/founder" className="text-accent-strong underline underline-offset-4">
                Jason Colapietro
              </a>
              , whose SEO and full-stack GEO practice ships the fixes this report lists.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {MAIN_SITE_LINKS.map((l) => (
                <li key={l.href} className="rounded-2xl border border-border bg-background p-4">
                  <a
                    href={l.href}
                    className="font-semibold text-foreground underline-offset-4 transition hover:text-accent-strong hover:underline"
                  >
                    {l.label}
                  </a>
                  <p className="mt-1 text-sm text-muted">{l.body}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="faq" className="mt-16 scroll-mt-8">
            <h2 className="text-2xl font-bold text-foreground sm:text-3xl">
              AI crawler checker FAQ
            </h2>
            <div className="mt-6 space-y-2">
              {FAQS.map((f) => (
                <details
                  key={f.q}
                  className="group rounded-2xl border border-border bg-surface px-5 py-4 shadow-sm"
                >
                  <summary className="cursor-pointer list-none marker:content-none">
                    <h3 className="inline font-medium text-foreground">
                      <span className="mr-2 inline-block text-muted transition group-open:rotate-90">
                        ▸
                      </span>
                      {f.q}
                    </h3>
                  </summary>
                  <p className="mt-3 pl-6 text-sm leading-relaxed text-muted">{f.a}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="mt-16 rounded-3xl bg-foreground p-8 text-center sm:p-10">
            <h2 className="text-2xl font-bold text-background">
              Check which AI crawlers can read your site
            </h2>
            <p className="mt-2 text-background/70">Free, instant, no signup.</p>
            <button
              onClick={() => {
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="mt-6 rounded-full bg-accent px-8 py-3.5 font-semibold text-white transition hover:bg-accent-strong"
            >
              Run your free audit
            </button>
          </section>
        </>
      )}

      <SiteFooter />
    </main>
  );
}
