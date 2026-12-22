<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Commit, pull request, and branch preferences

Omit optional AI attribution from new commit messages and pull request descriptions, including AI Co-Authored-By, Generated-by text, and Claude session links or trailers. Name new branches for the task without agent or model names, subject to system or harness naming requirements. Preserve actual authorship, required provenance, license notices, security and audit records, and attribution required by higher-priority policies or system instructions.

## Brand name

The company is "Suede" (owner direction, 2026-11-21). Sub-brands follow it: "Suede Signal", "Suede SEO", "Suede GEO", "Suede Agent Studio". Suede's own copy spells "full-stack" with the hyphen ("Full-Stack" in title-case headings); the practice's positioning phrase is "full-stack GEO". "Suede AI" and "Suede Labs" are also current names, never "formerly", "former name" or "previously" (owner, 2026-12-21). On this site they appear only as the Organization's schema `alternateName` (exactly `["Suede AI","Suede Labs"]`, in `app/layout.tsx`) and the one name line "Suede is also known as Suede AI and Suede Labs." in `public/llms.txt` and `public/ai-instructions.html`. Rule 2 (owner, 2026-12-21) puts "Suede AI" in page titles, the first FAQ that names the company and repeated lines such as footers, with Suede first, in exactly one of two forms: the label form "Suede (Suede AI)" (titles and short credits) and the sentence form "Suede (also known as Suede AI)" (where Suede is the subject of a sentence). The home title is product-named (Suede Signal) and no home FAQ answer names the company, so the sitewide footer in `app/components/SiteFooter.tsx` carries it: "Built by Suede (Suede AI) in West Palm Beach, Florida". Never write "Suede Labs AI" or "Suede AI SEO" (the search practice is "Suede SEO"). Domains, URLs, email addresses and the `Suede-AI` GitHub org keep their spelling. `tests/copy-guard.test.mjs` pins the alternate names and the name line, checks the footer credit, and fails any other "Suede AI" or "Suede Labs" (the two rule 2 forms are allowed), "Suede AI SEO", or "formerly"-style wording next to either name in `app/`, `lib/` and `public/`.
