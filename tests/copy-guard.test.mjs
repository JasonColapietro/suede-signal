// Guard tests for the Suede Signal marketing surface.
//
// Four claims are asserted, per file, on the served source:
//
//   1. NO OUTCOME GUARANTEES. The site must not promise the reader an outcome
//      it cannot deliver — being recommended, ranked, or cited by an AI engine.
//      Suede Signal runs deterministic checks with "No LLM calls, no sampling"
//      (see /docs/scoring) and its own FAQ says to "be suspicious of any tool
//      that promises that". So the copy must describe what the tool CHECKS, not
//      a RESULT it produces.
//
//   2. CANONICAL ORG NAME. The organization is "Suede" (owner direction,
//      2026-11-21) in JSON-LD, bylines and prose. "Suede AI" and "Suede Labs"
//      are current names, never "formerly" (owner, 2026-12-21); on this site
//      they appear only as the Organization's alternateName, exactly
//      ["Suede AI","Suede Labs"], and in the one name line "Suede is also
//      known as Suede AI and Suede Labs." in llms.txt and ai-instructions.
//      "Suede Labs AI" and "Suede AI SEO" are never used. Owner naming rule 2
//      (2026-12-21) puts "Suede AI" in titles, the first FAQ and repeated
//      lines such as footers, Suede first, in exactly one of two forms:
//      "Suede (Suede AI)" or "Suede (also known as Suede AI)". Here the
//      sitewide footer carries the label form.
//
//   3. NO EM DASHES. Estate copy voice bans the em dash in public copy. Use a
//      colon, a comma, a semicolon, or two sentences. The one allowance is a
//      lone em dash used as a numeric placeholder glyph (the gauge readout
//      before a score exists), which is a UI symbol rather than prose, so the
//      whole string literal "—" is exempt and nothing else is.
//
//   4. NO JUSTIFYING BECAUSE-TAIL. Estate copy voice bans a sentence that
//      starts with "Because" to justify the sentence before it. State the
//      fact directly instead. Mid-sentence "because" is ordinary English and
//      is left alone.
//
// Discipline (see fix brief):
//   * Assert on the CLAIM/defect class, not remembered strings.
//   * Scan PER FILE. Never concatenate files (joining invents adjacency).
//   * Strip JSX/HTML tags first, because Next.js splits rendered text across
//     tags (`Become the brand<br/><span>AI recommends</span>`), so an
//     outcome-promise is NOT a contiguous string in the .tsx source. Stripping
//     tags rejoins the visible words the way the browser renders them.
//   * The patterns target AFFIRMATIVE promises only, so the product's honest
//     disclaimers ("not a guarantee of citation", "nobody can guarantee",
//     "Does a high score guarantee ... ? No") are correctly left alone.

import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join, relative } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function walk(dir, exts, out = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (entry === "node_modules" || entry === ".next" || entry === ".git") continue;
      walk(full, exts, out);
    } else if (exts.some((e) => entry.endsWith(e))) {
      out.push(full);
    }
  }
  return out;
}

// Human-visible text as the browser renders it: drop JSX/HTML tags (which is
// what carries className/attributes and the tag boundaries that split copy),
// keep the text and plain JS string literals (page metadata lives in those),
// collapse whitespace, lowercase.
function visibleText(src) {
  return src
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .toLowerCase();
}

// Affirmative outcome-promises applied to the reader's brand. Each is a RESULT
// the tool cannot deliver (it never queries an engine). Negations and questions
// ("not a guarantee of citation", "guarantee AI engines will cite me? No") do
// not match, by construction.
const OUTCOME_PROMISE_PATTERNS = [
  { name: "become-the-brand-ai-recommends", re: /become the brand[^.]{0,40}ai recommends/ },
  { name: "how-ai-ranks-your-brand", re: /(?:how )?ai ranks your brand/ },
  { name: "who-ai-recommends", re: /who ai (?:actually )?recommends/ },
  { name: "predictive-what-theyll-cite", re: /what (?:they'?ll|they will|ai will) cite/ },
  {
    name: "affirmative-outcome-guarantee",
    re: /guarantee(?:s|d)? (?:you\b|your (?:brand|site|page|spot|ranking)|to (?:be|get) (?:cited|ranked|recommended))/,
  },
];

const marketingFiles = walk(join(ROOT, "app"), [".tsx", ".ts"]);
const orgFiles = [...walk(join(ROOT, "app"), [".tsx", ".ts"]), ...walk(join(ROOT, "lib"), [".ts"])];

test("marketing surface exists to scan", () => {
  assert.ok(marketingFiles.length > 0, "expected app/*.tsx source to scan");
});

test("no outcome-promise phrasing on any served page (per file, tag-stripped)", () => {
  for (const file of marketingFiles) {
    const text = visibleText(readFileSync(file, "utf8"));
    for (const { name, re } of OUTCOME_PROMISE_PATTERNS) {
      assert.ok(
        !re.test(text),
        `${relative(ROOT, file)} contains outcome-promise [${name}] matching ${re}`,
      );
    }
  }
});

const RETIRED_NAME = /\bSuede[\s\u00a0](?:AI|Labs)\b/gi;
const NAME_LINE = "Suede is also known as Suede AI and Suede Labs.";
const RULE_2_FORMS = ["Suede (Suede AI)", "Suede (also known as Suede AI)"];
const NAME_EXEMPT = [
  /(?:"alternateName"|alternateName):\s*\[[^\]]*\]/g,
  /Suede is also known as Suede AI and Suede Labs\./g,
  /Suede \((?:also known as )?Suede AI\)/g,
];

const publicFiles = () =>
  readdirSync(join(ROOT, "public"))
    .filter((name) => /\.(?:html|txt|xml|json)$/.test(name))
    .map((name) => join(ROOT, "public", name));

test('organization is named "Suede", never "Suede AI" or "Suede Labs"', () => {
  for (const file of [...orgFiles, ...publicFiles()]) {
    let src = readFileSync(file, "utf8");
    for (const exempt of NAME_EXEMPT) src = src.replace(exempt, "");
    const retired = src.match(RETIRED_NAME);
    assert.ok(
      retired === null,
      `${relative(ROOT, file)} uses ${JSON.stringify(retired)}; the company is "Suede"`,
    );
  }
});

test("the sitewide footer credits the company as Suede (Suede AI), once", () => {
  const footer = readFileSync(join(ROOT, "app", "components", "SiteFooter.tsx"), "utf8");
  assert.ok(footer.includes("Built by Suede (Suede AI) in West Palm Beach, Florida"), "footer lost the rule 2 credit");
  assert.equal(footer.split("(Suede AI)").length - 1, 1, "footer repeats the label");
  assert.ok(RULE_2_FORMS.some((form) => footer.includes(form)));
});

test("root JSON-LD Organization declares the canonical name", () => {
  const layout = readFileSync(join(ROOT, "app", "layout.tsx"), "utf8");
  assert.match(layout, /"@id":\s*"https:\/\/suedeai\.ai\/#organization"/);
  assert.match(layout, /name:\s*"Suede"/);
});

test("the company's alternate names are exactly Suede AI and Suede Labs", () => {
  for (const file of [...orgFiles, ...publicFiles()]) {
    const src = readFileSync(file, "utf8");
    for (const [, list] of src.matchAll(/(?:"alternateName"|alternateName):\s*(\[[^\]]*\])/g)) {
      const names = JSON.parse(list);
      if (names.some((name) => /^Suede\b/.test(name))) {
        assert.deepEqual(names, ["Suede AI", "Suede Labs"], `${relative(ROOT, file)} alternateName`);
      }
    }
  }
});

test("llms.txt and ai-instructions carry the name line exactly once", () => {
  for (const file of ["llms.txt", "ai-instructions.html"]) {
    const src = readFileSync(join(ROOT, "public", file), "utf8");
    assert.equal(src.split(NAME_LINE).length - 1, 1, `${file} name line count`);
  }
});

test('never "formerly", "former name" or "previously" next to Suede AI or Suede Labs, never "Suede AI SEO"', () => {
  // Match the keyword, then inspect a short window around it, so no
  // whole-file regex backtracks across long lines.
  const KEYWORD = /formerly|former names?|previously|once known as/gi;
  for (const file of [...orgFiles, ...publicFiles()]) {
    const src = readFileSync(file, "utf8");
    assert.ok(!/Suede[\s\u00a0]AI[\s\u00a0]SEO/i.test(src), `${relative(ROOT, file)} uses "Suede AI SEO"; write "Suede SEO"`);
    for (const m of src.matchAll(KEYWORD)) {
      const window = src.slice(Math.max(0, m.index - 160), m.index + m[0].length + 160);
      assert.ok(
        !/Suede[\s\u00a0](?:AI|Labs)\b/i.test(window),
        `${relative(ROOT, file)} calls a current Suede name former: ${JSON.stringify(window)}`,
      );
    }
  }
});

test("article metadata publishes the canonical Open Graph URL", () => {
  const articlePage = readFileSync(join(ROOT, "app", "articles", "[slug]", "page.tsx"), "utf8");
  assert.match(
    articlePage,
    /openGraph:\s*\{[\s\S]*?url:\s*`\$\{SITE_URL\}\/articles\/\$\{article\.slug\}`/,
  );
});

// A lone em dash as an entire string literal is the gauge's "no score yet"
// placeholder glyph, not prose. Dropping those occurrences leaves every em
// dash that sits inside a sentence, which is the thing the rule bans.
const GLYPH_PLACEHOLDER = /"—"/g;

test("no em dash in served copy (per file)", () => {
  for (const file of orgFiles) {
    const src = readFileSync(file, "utf8").replace(GLYPH_PLACEHOLDER, '""');
    const hits = src.match(/—/g);
    assert.ok(
      hits === null,
      `${relative(ROOT, file)} uses an em dash (${hits?.length}x); use a colon, comma, semicolon, or two sentences`,
    );
  }
});

test("no justifying because-tail in served copy (per file, tag-stripped)", () => {
  // Sentence-initial "Because ...", i.e. a clause that exists to justify the
  // sentence before it. Escaped newlines in committed markdown bodies are
  // sentence boundaries too, so they are normalized to whitespace first.
  const BECAUSE_TAIL = /(?:^|[.!?]["')\]]?\s+)because\b/;
  for (const file of orgFiles) {
    const text = visibleText(readFileSync(file, "utf8").replace(/\\n/g, " "));
    assert.ok(
      !BECAUSE_TAIL.test(text),
      `${relative(ROOT, file)} starts a sentence with "Because"; state the fact directly instead`,
    );
  }
});
