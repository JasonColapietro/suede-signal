import { marked, Renderer, type Tokens } from "marked";

// Article bodies live in lib/articles.ts as trusted, repo-committed markdown.
// Rendered server-side only; no user input flows through here.
class ArticleRenderer extends Renderer {
  override table(token: Tokens.Table): string {
    // Keep the native table structure and give wide tables their own scroll area.
    return '<div class="table-scroll" role="region" aria-label="Scrollable table" tabindex="0">' +
      super.table(token) + "</div>\n";
  }
}

export function renderMarkdown(md: string): string {
  return marked.parse(md, { async: false, gfm: true, breaks: false, renderer: new ArticleRenderer() });
}
