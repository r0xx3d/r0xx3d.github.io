import { Marked, Renderer } from 'marked';
import hljs from 'highlight.js';
import { parse as parseYaml } from 'yaml';

const escapeHtml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// "3. Kernel exploits" -> "kernel-exploits". The number is dropped so links
// to a section survive renumbering.
const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/^\d+\.\s*/, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s-]+/g, '-') || 'section';

function render(body, defaultLang) {
  const toc = [];
  const used = new Map();

  const marked = new Marked({
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens, this.parser.textRenderer);
        const base = slugify(text);
        const n = (used.get(base) ?? 0) + 1;
        used.set(base, n);
        const id = n === 1 ? base : `${base}-${n}`;
        if (depth === 2 || depth === 3) toc.push({ id, depth, text });
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>\n`;
      },
      code({ text, lang }) {
        const name = lang || defaultLang;
        const code = hljs.getLanguage(name)
          ? hljs.highlight(text, { language: name }).value
          : escapeHtml(text);
        return `<div class="code-block"><button type="button" class="copy-btn" data-copy>copy</button><pre class="custom-scrollbar"><code>${code}</code></pre></div>\n`;
      },
      table(token) {
        return `<div class="table-wrap custom-scrollbar">${Renderer.prototype.table.call(this, token)}</div>\n`;
      },
      link(token) {
        const html = Renderer.prototype.link.call(this, token);
        return /^https?:/.test(token.href)
          ? html.replace('<a ', '<a target="_blank" rel="noopener noreferrer" ')
          : html;
      },
      // Show raw HTML as text, so a stray <ip> or <hash> in a write-up is
      // never swallowed as an unknown tag. Comments are dropped.
      html({ text }) {
        return escapeHtml(text.replace(/<!--[\s\S]*?-->/g, ''));
      },
    },
  });

  return { html: marked.parse(body), toc };
}

// Turns each .md file into a module exporting its frontmatter and rendered HTML,
// so no markdown or highlighting code ships to the browser.
export default function markdown() {
  let isBuild = false;

  return {
    name: 'markdown-content',
    enforce: 'pre',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    transform(source, id) {
      if (!id.endsWith('.md')) return null;

      const match = source.replace(/\r\n/g, '\n').match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
      const meta = match ? parseYaml(match[1]) : null;
      if (!meta?.title) this.error(`${id}: needs frontmatter with a title`);

      const { lang = 'plaintext', ...rest } = meta;
      const body = match[2].trim();
      // Drafts must not reach the public bundle, not even as hidden text.
      const entry =
        isBuild && meta.draft
          ? { draft: true }
          : { ...rest, empty: body === '', ...render(body, lang) };

      return { code: `export default ${JSON.stringify(entry)};`, map: null, moduleType: 'js' };
    },
  };
}
