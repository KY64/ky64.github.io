import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import EleventyRssPlugin from "@11ty/eleventy-plugin-rss";
import CleanCSS from "clean-css";
import markdownIt from "markdown-it";

export default function (eleventyConfig) {
  eleventyConfig.setInputDirectory("src");
  eleventyConfig.addPlugin(EleventyRssPlugin);
  eleventyConfig.addFilter("cssmin", (code) =>
    new CleanCSS({level: 2}).minify(code).styles);
  eleventyConfig.addPassthroughCopy("src/css/mobile.css");
  eleventyConfig.addPassthroughCopy("src/images");
  eleventyConfig.addNunjucksFilter(
    "date",
    (date) => new Date(date).toISOString().split("T")[0],
  );

  // Build the side table of contents from the rendered article HTML. Only h2
  // and h3 are listed (h3 indented as a subsection); the h1 is the page title.
  // The markdown-it heading rules below emit a stable shape, so the headings
  // can be read back out of the rendered HTML:
  //   <h2 id="slug"><a href="#slug">Title</a></h2>
  // Returns "" when the article has no h2/h3, so the TOC is simply omitted.
  eleventyConfig.addFilter("toc", (html) => {
    const headingPattern = /<h([23]) id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g;
    const headings = [];
    for (const [, level, id, inner] of html.matchAll(headingPattern)) {
      // Drop the anchor the heading rules wrap the title in.
      const title = inner
        .replace(/^<a\b[^>]*>/, "")
        .replace(/<\/a>\s*$/, "")
        .trim();
      headings.push({ level, id, title });
    }
    if (headings.length === 0) return "";
    const items = headings
      .map(
        ({ level, id, title }) =>
          `<li${level === "3" ? ' class="sub"' : ""}><a href="#${id}">${title}</a></li>`,
      )
      .join("");
    return `<ol>${items}</ol>`;
  });

  // Feed excerpt: the first paragraph of a post as plain text. Used by
  // the RSS feed so items link out to the full post instead of
  // duplicating it.
  eleventyConfig.addFilter("excerpt", (html) => {
    const match = String(html).match(/<p[^>]*>([\s\S]*?)<\/p>/i);
    return (match ? match[1] : String(html)).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  });

  const md = markdownIt({ html: true, linkify: true, typographer: true });
  const defaultRender = md.renderer.rules.link_open || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };

  md.renderer.rules.link_open = function(tokens, idx, options, env, self) {
    // In-page anchors (#section) stay in-tab; everything else (external
    // links and internal page links like ../other-post) opens in a new tab.
    const href = tokens[idx].attrGet("href") || "";
    if (!href.startsWith("#")) {
      tokens[idx].attrSet("target", "_blank");
      tokens[idx].attrSet("rel", "noopener");
    }
    return defaultRender(tokens, idx, options, env, self);
  };

  const slug = (text) => text.toLowerCase().replace(/[^\w]+/g, "-").replace(/(^-|-$)/g, "");
  const defaultHeading = md.renderer.rules.heading_open || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };

  md.renderer.rules.heading_open = function(tokens, idx, options, env, self) {
    const title = tokens[idx + 1].children.reduce((acc, t) => acc + t.content, "");
    const id = slug(title);
    tokens[idx].attrSet("id", id);
    return `${defaultHeading(tokens, idx, options, env, self)}<a href="#${id}">`;
  };

  md.renderer.rules.heading_close = function(tokens, idx, options, env, self) {
    const tag = tokens[idx].tag;
    const defaultClose = self.renderToken(tokens, idx, options);
    return `</a>${defaultClose}`;
  };

  // Markdown tables can be wider than the reading column (especially the
  // embedding matrices in technical posts). Keep the document responsive by
  // giving each table its own horizontal scroll container.
  const defaultTableOpen = md.renderer.rules.table_open || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };
  const defaultTableClose = md.renderer.rules.table_close || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };
  md.renderer.rules.table_open = function(tokens, idx, options, env, self) {
    return `<div class="table-scroll" tabindex="0" aria-label="Scrollable table">${defaultTableOpen(tokens, idx, options, env, self)}`;
  };
  md.renderer.rules.table_close = function(tokens, idx, options, env, self) {
    return `${defaultTableClose(tokens, idx, options, env, self)}</div>`;
  };

  // Code blocks scroll horizontally when a line is wider than the reading
  // column. Make each one focusable so keyboard users can scroll it, matching
  // the treatment of .table-scroll above.
  const defaultFence = md.renderer.rules.fence || function(tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options);
  };
  md.renderer.rules.fence = function(tokens, idx, options, env, self) {
    return defaultFence(tokens, idx, options, env, self).replace("<pre>", '<pre tabindex="0">');
  };

  // Content images get click-to-enlarge without any JS: the trigger wraps
  // the inline image and a hidden overlay copy is appended, shown through
  // the native Popover API. A Markdown image title turns the pair into a
  // figure with a visible caption, so posts stay plain Markdown:
  //   ![alt](/images/post/a.png)              -> lightbox image
  //   ![alt](/images/post/a.png "Figure 1.")  -> lightbox image + figcaption
  // Captions are plain text (image titles are never parsed as Markdown),
  // except [text](https://...) which is converted to a real link so
  // sources can be cited inline, e.g. "Figure 1. Roadmap [(source)](url)".
  // Images outside /images/ (badges, avatars) and images already inside a
  // link are passed through untouched. The overlay has an empty alt so
  // screen readers do not announce the same image twice.
  const defaultImage = md.renderer.rules.image || function (tokens, idx, options, env, self) {
    return self.renderToken(tokens, idx, options, env, self);
  };

  md.renderer.rules.image = function (tokens, idx, options, env, self) {
    const token = tokens[idx];
    const src = token.attrGet("src") || "";
    if (!src.startsWith("/images/")) {
      return defaultImage(tokens, idx, options, env, self);
    }

    // A linked image ([![alt](img)](url)) keeps its link: the trigger would
    // become interactive content nested inside an anchor, so bail out while
    // an unclosed link_open is seen.
    let linkDepth = 0;
    for (let i = 0; i < idx; i++) {
      if (tokens[i].type === "link_open") linkDepth++;
      else if (tokens[i].type === "link_close") linkDepth--;
    }
    if (linkDepth > 0) {
      return defaultImage(tokens, idx, options, env, self);
    }

    const alt = token.content || "";
    const caption = (token.attrGet("title") || "").trim();
    // Escape first, then turn [text](https://...) into a link. Escaping
    // before replacing keeps any other caption text inert, and a URL
    // containing & stays valid as &amp; inside the href attribute.
    const captionHtml = md.utils.escapeHtml(caption).replace(
      /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener">$1</a>',
    );

    // Same image twice in one post gets a numbered id so both stay unique.
    env.lightboxSeq = env.lightboxSeq || new Map();
    const baseId = "lb-" + slug(src);
    const seen = (env.lightboxSeq.get(baseId) || 0) + 1;
    env.lightboxSeq.set(baseId, seen);
    const id = seen === 1 ? baseId : `${baseId}-${seen}`;

    // The trigger is a <button>, not an <a>: the popovertarget attribute is
    // only live on button/input elements in the supported baseline; on an
    // anchor it is inert and clicking would do nothing.
    const trigger =
      `<button class="lightbox" type="button" popovertarget="${id}">` +
      `<img src="${md.utils.escapeHtml(src)}" alt="${md.utils.escapeHtml(alt)}">` +
      `</button>`;
    const overlay = `<img popover id="${id}" src="${md.utils.escapeHtml(src)}" alt="">`;

    if (!caption) return `${trigger}${overlay}`;
    return `<figure>${trigger}${overlay}<figcaption>${captionHtml}</figcaption></figure>`;
  };

  // GitHub Pages serves every file with a fixed `Cache-Control:
  // max-age=600` and offers no way to set custom headers, so a replaced
  // image at the same URL can stay stale in browser and CDN caches.
  // Append a short content hash to /images/ URLs in rendered HTML
  // (?v=...): when the image bytes change, the URL changes and every
  // cache misses automatically. Pages ignores the query and serves the
  // same file. No Markdown changes are needed when updating an image.
  const imageHashCache = new Map();
  const imageVersion = (src) => {
    if (!imageHashCache.has(src)) {
      const file = path.join(process.cwd(), "src", src);
      const hash = existsSync(file)
        ? createHash("sha256").update(readFileSync(file)).digest("hex").slice(0, 8)
        : "missing";
      imageHashCache.set(src, hash);
    }
    return imageHashCache.get(src);
  };
  eleventyConfig.addTransform("imageCacheBust", function (content) {
    const outputPath = this.page?.outputPath;
    if (typeof outputPath !== "string" || !outputPath.endsWith(".html")) return content;
    return content.replace(
      /(<img[^>]*\ssrc=")(\/images\/[^"?]+)(\?[^"]*)?(")/g,
      (_match, prefix, src, _query, suffix) => `${prefix}${src}?v=${imageVersion(src)}${suffix}`,
    );
  });

  eleventyConfig.setLibrary("md", md);
}
