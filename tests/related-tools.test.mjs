// Guard: the sitewide "Related Suede tools" links.
//
// Every entry must be a followed https link to a live, indexable Suede host.
// Three hosts are excluded by the 2026-10-11 fleet backlink audit:
// ip.suedeai.ai (noindex demo; the IP Registry is registry.suedeai.ai),
// producer.suedeai.ai (answers 401) and webmcp.suedeai.ai.
// llms.txt carries the same list, so the two must not drift.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { RELATED_SUEDE_TOOLS } = await import(join(ROOT, "lib", "relatedTools.ts"));

const EXCLUDED_HOSTS = new Set([
  "ip.suedeai.ai", "producer.suedeai.ai", "webmcp.suedeai.ai",
  "optimize.suedeai.ai", "seo.suedeai.ai",
]);

// Both former satellite links now have distinct canonical pages at the agency.
const AGENCY_PAGES = new Map([
  ["Suede Audit", "https://suedeai.agency/audit"],
  ["Suede SEO", "https://suedeai.agency/"],
]);

test("the GEO audit and agency link directly to their new pages", () => {
  for (const [name, href] of AGENCY_PAGES) {
    assert.equal(RELATED_SUEDE_TOOLS.find((tool) => tool.name === name)?.href, href);
  }
});

test("related tools are https links to allowed Suede hosts", () => {
  assert.ok(RELATED_SUEDE_TOOLS.length > 0);
  const hosts = new Set();
  for (const tool of RELATED_SUEDE_TOOLS) {
    const url = new URL(tool.href);
    assert.equal(url.protocol, "https:", `${tool.href} must be https`);
    const agencyPage = AGENCY_PAGES.get(tool.name) === tool.href;
    assert.ok(agencyPage || url.hostname.endsWith(".suedeai.ai"), `${tool.href} is not a Suede host`);
    assert.ok(!EXCLUDED_HOSTS.has(url.hostname), `${tool.href} is an excluded host`);
    assert.ok(url.hostname !== "signal.suedeai.ai", "do not list this site as a related tool");
    assert.ok(!url.search, `${tool.href} must not carry query or tracking parameters`);
    const key = agencyPage ? tool.href : url.hostname;
    assert.ok(!hosts.has(key), `${key} is listed twice`);
    hosts.add(key);
    assert.ok(tool.name.trim() && tool.description.trim(), `${tool.href} needs a name and description`);
  }
});

test("the sitewide footer renders the related tools as followed links", () => {
  const footer = readFileSync(join(ROOT, "app", "components", "SiteFooter.tsx"), "utf8");
  assert.match(footer, /RELATED_SUEDE_TOOLS\.map/);
  assert.doesNotMatch(footer, /nofollow/);
});

test("llms.txt lists every related tool", () => {
  const llms = readFileSync(join(ROOT, "public", "llms.txt"), "utf8");
  for (const tool of RELATED_SUEDE_TOOLS) {
    assert.ok(llms.includes(`[${tool.name}](${tool.href}): ${tool.description}`), `llms.txt is missing ${tool.name}`);
  }
});
