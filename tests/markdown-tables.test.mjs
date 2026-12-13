import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { marked } from "marked";
import { articles } from "../lib/articles.ts";
import { renderMarkdown } from "../lib/markdown.ts";

test("article tables are keyboard-scrollable without changing table semantics or body copy", () => {
  let count = 0;
  const region = '<div class="table-scroll" role="region" aria-label="Scrollable table" tabindex="0">';
  for (const article of articles) {
    const original = marked.parse(article.body, { async: false, gfm: true });
    const current = renderMarkdown(article.body);
    const tables = original.match(/<table>[\s\S]+?<\/table>\n/g) ?? [];
    count += tables.length;
    assert.equal(current.split(region).length - 1, tables.length, article.slug);
    for (const table of tables) assert.ok(current.includes(region + table + "</div>"), article.slug);
    assert.equal(current.replaceAll(region, "").replaceAll("</table>\n</div>\n", "</table>\n"), original, article.slug);
  }
  assert.ok(count > 0);
});

test("wide tables scroll within the article and show a keyboard focus ring", () => {
  const css = readFileSync(new URL("../app/globals.css", import.meta.url), "utf8");
  assert.match(css, /\.prose-suede \.table-scroll\s*\{[^}]*overflow-x:\s*auto/);
  assert.match(css, /\.table-scroll:focus-visible\s*\{[^}]*outline:\s*2px/);
});
