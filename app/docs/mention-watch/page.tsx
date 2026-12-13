import { pageSocialMetadata } from "@/lib/site";
import type { Metadata } from "next";
import { keywordsFor } from "@/lib/keywords";
import { renderMarkdown } from "@/lib/markdown";

const title = "Mention Watch for Reddit and Hacker News | Suede Signal";
const description =
  "Search Reddit and Hacker News for mentions of your brand or topic. Learn how Signal ranks threads and helps you draft a reply that explains your affiliation.";

export const metadata: Metadata = {
  title,
  description,
  ...pageSocialMetadata("/docs/mention-watch", title, description),
  alternates: { canonical: "/docs/mention-watch" },
  keywords: keywordsFor("/docs/mention-watch"),
};

const BODY = `
Mention Watch searches Reddit and Hacker News for a brand, product or topic. It returns up to 12 matches and links to the original discussions. Use those links to check the context before deciding whether to reply.

## How do I search for a mention?

Run a [free audit](/), enter a name or topic in Mention Watch below the report, then select **Scan communities**. Signal requests up to 25 matches from each source.

- **Reddit** searches public posts from the past year, sorted by relevance.
- **Hacker News** uses the Algolia index of stories and comments.

Signal merges the results. Each vote or point counts once and each comment counts twice. For example, a post with 10 votes and 4 comments scores 18. This ranking reflects engagement. It cannot tell you which posts an AI search engine has cited.

## What if the search finds no matches?

Try a product name, a shorter phrase or another spelling. Check the source status too. If one source is unavailable, Signal shows results from the other. If both are unavailable, try again later. An empty search can miss real mentions.

## How do I draft a reply?

1. Open the original discussion. Read the question and the community rules.
2. Choose **Draft a reply** to open an editable template. Check that the opening line accurately discloses your connection to the brand.
3. Replace the placeholder with an answer to the question. Include a concrete detail, such as a limitation that could affect the reader’s decision.
4. Copy the draft, review it in the original thread and post it yourself. Signal never publishes a reply on your behalf.

## Can I draft a reply with an agent?

Choose **Build this agent** after a scan to set up a reply-drafting agent in [Suede Agent Studio](https://suedeai.app/). The selected thread gives the agent context when you run it. Run each new search in Signal and review the wording before posting.

For more on using public discussions as sources, read [Where AI Engines Learn What People Think About Brands](/articles/where-ai-engines-learn-about-brands).
`;

export default function MentionWatchPage() {
  return (
    <article>
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Mention Watch for Reddit and Hacker News</h1>
      <p className="mt-3 text-muted">
        Find brand mentions, check the original discussion and decide whether to reply.
      </p>
      <div
        className="prose-suede mt-6"
        dangerouslySetInnerHTML={{ __html: renderMarkdown(BODY) }}
      />
    </article>
  );
}
