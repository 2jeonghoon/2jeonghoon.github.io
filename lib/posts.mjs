import {createHash} from "node:crypto";

import {renderMarkdown} from "./markdown.mjs";
import {parsePostSource} from "./post-contract.mjs";

export {renderMarkdown} from "./markdown.mjs";

const titleCollator = new Intl.Collator("ko", {
  numeric: true,
  sensitivity: "base"
});

export function comparePosts(left, right) {
  return right.date.localeCompare(left.date) ||
    comparePostOrder(left, right) ||
    titleCollator.compare(left.title, right.title) ||
    left.slug.localeCompare(right.slug);
}

function comparePostOrder(left, right) {
  const leftOrder = Number.isInteger(left.order) ? left.order : null;
  const rightOrder = Number.isInteger(right.order) ? right.order : null;
  if (leftOrder === null) return rightOrder === null ? 0 : 1;
  if (rightOrder === null) return -1;
  return rightOrder - leftOrder;
}

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function postUrl(siteUrl, slug) {
  return `${siteUrl.replace(/\/$/, "")}/?post=${encodeURIComponent(slug)}`;
}

export function calculateReadingTime(source) {
  const words = source
    .replace(/[`#>*_\[\]()!-]/g, " ")
    .trim()
    .split(/\s+/u)
    .filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 220))} min read`;
}

export function parsePost({filePath, source, projectRoot = ""}) {
  void projectRoot;
  try {
    const parsed = parsePostSource({filePath, source});
    return {
      slug: parsed.slug,
      title: parsed.title,
      description: parsed.description,
      date: parsed.date,
      order: parsed.order,
      category: parsed.category,
      subcategory: parsed.subcategory,
      tags: parsed.tags,
      readingTime: parsed.readingTime || calculateReadingTime(parsed.body),
      image: parsed.image,
      featured: parsed.featured,
      draft: parsed.draft,
      aiGenerated: parsed.aiGenerated,
      content: renderMarkdown(parsed.body)
    };
  } catch (error) {
    if (error.message.startsWith(`${filePath}:`)) throw error;
    throw new Error(`${filePath}: ${error.message}`);
  }
}

export function compilePosts(sourceRecords) {
  const seen = new Set();
  const parsed = sourceRecords.map(record => {
    const post = parsePost(record);
    if (seen.has(post.slug)) {
      throw new Error(`${record.filePath}: duplicate slug ${post.slug}`);
    }
    seen.add(post.slug);
    return post;
  });

  return parsed
    .filter(post => !post.draft)
    .sort(comparePosts);
}

export function selectFeatured(posts) {
  return posts.find(post => post.featured) ?? posts[0] ?? null;
}

export const POST_CONTENT_DIR = "post-content";

function shortHash(value) {
  return createHash("sha256").update(value).digest("hex").slice(0, 12);
}

const HTML_ENTITIES = {amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " "};

// Plain text used by the lazily loaded full-text search, so search matches the
// words readers see instead of HTML markup.
export function htmlToSearchText(html) {
  return String(html)
    .replace(/<[^>]*>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, name) => {
      if (name[0] === "#") {
        const code = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
        return Number.isFinite(code) ? String.fromCodePoint(code) : entity;
      }
      return HTML_ENTITIES[name.toLowerCase()] ?? entity;
    })
    .replace(/\s+/g, " ")
    .trim();
}

// Splits compiled posts into a small list index (loaded on every page), one
// body file per post (fetched only when that post is opened) and a search
// index (fetched only when the reader starts searching). File names carry a
// content hash so a cached index never points at a stale body.
export function createPostBundle(posts) {
  const files = {};
  const index = posts.map(post => {
    const {content, ...metadata} = post;
    const body = `${JSON.stringify({slug: post.slug, content})}\n`;
    const contentUrl = `${POST_CONTENT_DIR}/${post.slug}.${shortHash(body)}.json`;
    files[contentUrl] = body;
    return {...metadata, contentUrl};
  });
  const search = `${JSON.stringify(
    posts.map(post => ({slug: post.slug, text: htmlToSearchText(post.content)}))
  )}\n`;
  const searchIndexUrl = `${POST_CONTENT_DIR}/search.${shortHash(search)}.json`;
  files[searchIndexUrl] = search;
  return {index, searchIndexUrl, files};
}

export function serializePosts(posts, {searchIndexUrl} = {}) {
  const searchLine = searchIndexUrl
    ? `window.BLOG_SEARCH_INDEX_URL = ${JSON.stringify(searchIndexUrl)};\n`
    : "";
  return `window.BLOG_POSTS = ${JSON.stringify(posts, null, 2)};\n${searchLine}`;
}

export function createFeedXml(posts, siteUrl) {
  const items = posts
    .map(post => {
      const url = postUrl(siteUrl, post.slug);
      const pubDate = new Date(`${post.date}T00:00:00+09:00`).toUTCString();
      return `    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(url)}</link>
      <guid>${escapeXml(url)}</guid>
      <pubDate>${pubDate}</pubDate>
      <description>${escapeXml(post.description)}</description>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>JH.LOG</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>게임과 시스템을 만드는 이정훈의 개발 기록</description>
    <language>ko</language>
${items}
  </channel>
</rss>
`;
}

export function createSitemapXml(posts, siteUrl) {
  const home = siteUrl.endsWith("/") ? siteUrl : `${siteUrl}/`;
  const urls = [home, ...posts.map(post => postUrl(siteUrl, post.slug))]
    .map(url => `  <url><loc>${escapeXml(url)}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}
