// Sister Suede sites linked from the sitewide footer and llms.txt.
//
// The public GEO audit and Suede SEO now have separate pages at suedeai.agency.
// Match their canonical links and descriptions here and in public/llms.txt.
// Re-check a target live before adding, renaming, or re-describing an entry.

export type RelatedTool = {
  name: string;
  href: string;
  description: string;
};

export const RELATED_SUEDE_TOOLS: readonly RelatedTool[] = [
  {
    name: "Suede Audit",
    href: "https://suedeai.agency/audit",
    description:
      "Free GEO audit for crawler access, llms.txt, entity schema, metadata and content structure. Get a ranked list of repairs.",
  },
  {
    name: "Suede SEO",
    href: "https://suedeai.agency/",
    description: "GEO and AI SEO agency in Jupiter, Florida, founded by Jason Colapietro.",
  },
  {
    name: "Suede ACP/x402 Performance Engine",
    href: "https://perform.suedeai.ai",
    description: "Get a free ACP and x402 readiness score for your business, agent or API.",
  },
  {
    name: "Claude Code Field Notes",
    href: "https://claude.suedeai.ai",
    description:
      "Six lessons from operating 20+ live software surfaces with Claude Code and AI coding agents.",
  },
];
