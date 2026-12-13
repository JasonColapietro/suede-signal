import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (file) => readFileSync(new URL("../" + file, import.meta.url), "utf8");
const docs = ["", "/api", "/faq", "/fixes", "/mention-watch", "/scoring"];
const home = read("app/page.tsx");
const footer = read("app/components/SiteFooter.tsx");
const llms = read("public/llms.txt");

test("the shared docs layout wraps each article in one main landmark", () => {
  const layout = read("app/docs/layout.tsx");
  assert.match(layout, /<nav[^>]+aria-label="Documentation"/);
  assert.match(layout, /<main\b[^>]*>\s*\{children\}\s*<\/main>/);
  assert.equal(layout.match(/<main\b/g)?.length, 1);
  for (const path of docs) {
    const page = read("app/docs" + path + "/page.tsx");
    assert.ok(layout.includes('href: "/docs' + path + '"'));
    assert.doesNotMatch(page, /<main\b/);
    assert.equal(page.match(/<h1\s/g)?.length, 1);
  }
});

test("each FAQ disclosure is a level-two question under the page title", () => {
  const faq = read("app/docs/faq/page.tsx");
  const summary = faq.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/)?.[1];
  assert.ok(summary, "the questions must remain native disclosure labels");
  assert.match(summary, /^\s*<h2\b[^>]*>[\s\S]*\{f\.q\}\s*<\/h2>\s*$/);
  assert.match(faq, /<h1\b[\s\S]*<\/h1>[\s\S]*\{FAQS\.map\(/);
});

test("article headings and titles identify their topic outside the docs navigation", () => {
  const titles = new Set();
  for (const path of docs) {
    const page = read("app/docs" + path + "/page.tsx");
    const topic = path === "/mention-watch" ? /Reddit and Hacker News/i : /AI visibility/i;
    const title = page.match(/const title = "([^"]+)";/)?.[1];
    assert.match(title, topic);
    assert.match(page.match(/<h1\s[^>]*>([^<]*)<\/h1>/)?.[1], topic);
    titles.add(title);
  }
  assert.equal(titles.size, docs.length);
  assert.match(home, /AI crawler checker\{" "\}\s*<br \/>/);
});

test("Signal explains the score history saved in this browser", () => {
  for (const file of [
    "app/page.tsx", "app/components/SiteFooter.tsx", "app/articles/[slug]/page.tsx",
    "app/docs/page.tsx", "app/docs/faq/page.tsx", "app/docs/api/page.tsx",
    "public/llms.txt", "public/ai-instructions.html",
  ]) {
    const copy = read(file);
    assert.doesNotMatch(copy, /nothing (?:is )?(?:saved|stored)|No\. Each audit runs/i, file);
    assert.match(copy, /(?:browser|localStorage)/i, file);
  }
});

test("member SEO audit links do not advertise the free public Signal check", () => {
  for (const copy of [home, footer, llms]) {
    assert.match(copy, /https:\/\/suedeai\.app\/seo-audit[\s\S]{0,175}member/i);
    assert.doesNotMatch(copy, /free website audit|https:\/\/(?:seo|optimize)\.suedeai\.ai\//i);
  }
});

test("Mention Watch describes available search results and manual posting", () => {
  const guide = read("app/docs/mention-watch/page.tsx");
  assert.match(guide, /up to 12/i);
  assert.match(guide, /Build this agent/);
  assert.match(guide, /post (?:it |the reply )?yourself/i);
  assert.match(home, /No matching threads/);
  for (const copy of [home, guide, read("app/docs/faq/page.tsx"), llms]) {
    assert.doesNotMatch(copy, /conversations AI learns from|threads AI (?:engines )?learns? from|on a schedule across Reddit/i);
  }
});

test("FAQ markup guidance matches the visible questions and answers", () => {
  for (const path of ["/fixes", "/scoring"]) {
    const copy = read("app/docs" + path + "/page.tsx");
    assert.match(copy, /FAQPage.{0,120}visible/i);
    assert.doesNotMatch(copy, /highest-yield format|most directly extractable format/);
  }
});
