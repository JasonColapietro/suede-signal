// Guard: the footer links Suede Agent Studio and its four product clusters.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const { STUDIO_PRODUCTS } = await import(join(ROOT, "lib", "studioProducts.ts"));

test("footer links the Studio's four product clusters", () => {
  const hrefs = STUDIO_PRODUCTS.map((p) => p.href);
  for (const g of ["find", "answer", "sell", "grow"]) {
    assert.ok(hrefs.includes(`https://suedeai.app/features#product-sites-${g}`), g);
  }
  const footer = readFileSync(join(ROOT, "app", "components", "SiteFooter.tsx"), "utf8");
  assert.ok(footer.includes("STUDIO_PRODUCTS.map"));
  assert.ok(footer.includes('aria-label="Suede Agent Studio products"'));
});
