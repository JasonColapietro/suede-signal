// Suede Agent Studio's four product clusters on suedeai.app/features, then the
// two product sites closest to what Signal checks. Every Suede surface links
// the Studio and its four clusters (estate-wide cluster linking, 2026-12-05).

export type StudioProduct = { name: string; href: string };

const CLUSTERS = "https://suedeai.app/features#product-sites-";

export const STUDIO_PRODUCTS: readonly StudioProduct[] = [
  { name: "Find customers", href: `${CLUSTERS}find` },
  { name: "Answer and book", href: `${CLUSTERS}answer` },
  { name: "Sell and get paid", href: `${CLUSTERS}sell` },
  { name: "Market and grow", href: `${CLUSTERS}grow` },
  { name: "AI search visibility", href: "https://geo.suedeai.app/" },
  { name: "Website AI agent", href: "https://website-agent.suedeai.app/" },
];
