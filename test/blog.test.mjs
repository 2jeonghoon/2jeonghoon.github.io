import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {readFile} from "node:fs/promises";
import {after, test} from "node:test";

const require = createRequire(import.meta.url);
const renderedHtml = [];
const genericNode = {
  textContent: "",
  addEventListener() {},
  querySelector() {
    return this;
  },
  querySelectorAll() {
    return [];
  },
  set innerHTML(value) {
    this._innerHTML = value;
    renderedHtml.push(value);
  },
  get innerHTML() {
    return this._innerHTML ?? "";
  }
};

global.window = {
  BLOG_POSTS: [],
  BLOG_CONFIG: {},
  location: {search: ""}
};
global.document = {
  getElementById() {
    return genericNode;
  },
  querySelector() {
    return {setAttribute() {}};
  }
};

const {
  createAdminUrl,
  categoryHref,
  categorySelectionFromSearch,
  deriveCategoryTree,
  deriveCategoryNavigation,
  escapeHtml,
  filterPosts,
  formatCategoryPath,
  mountGiscus,
  mountAdSense,
  renderArticleAd,
  renderArticleNavigation,
  renderAiDisclosure,
  renderCommentsShell,
  renderCategorySidebar,
  renderPostMeta,
  sortPosts,
  updateCategorySidebarState
} = require("../blog.js");

test("renders the homepage as an always-open learning notebook", () => {
  const homepage = renderedHtml.find(html => html.includes('class="hero"'));

  assert.match(homepage, /<h1>언제나 펼쳐볼 수 있는 노트 같은 공간<\/h1>/);
  assert.match(homepage, /<p class="hero-intro">배우고 공부한 것들을 기록합니다\.<\/p>/);
});

const categorizedPosts = [
  {title: "Parent", description: "", content: "", category: "Systems", subcategory: "", tags: []},
  {title: "Linux", description: "", content: "", category: "Systems", subcategory: "Linux", tags: []},
  {title: "Unity", description: "", content: "", category: "Games", subcategory: "Unity", tags: []}
];

test("homepage paginates notes and resets the page when searching", () => {
  const nodes = new Map();
  const node = selector => {
    if (!nodes.has(selector)) nodes.set(selector, {
      innerHTML: "", handlers: {},
      addEventListener(type, handler) { this.handlers[type] = handler; },
      querySelector() { return null; },
      querySelectorAll() { return []; }
    });
    return nodes.get(selector);
  };
  const app = {innerHTML: "", querySelector: node};
  require("../blog.js").bootstrap({
    BLOG_POSTS: Array.from({length: 23}, (_, i) => ({
      slug: `note-${i}`, title: `Note ${i}`, date: "2026-10-26",
      category: "Notes", tags: [], description: "", content: ""
    })), location: {search: ""}
  }, {getElementById: () => app, querySelector: () => null});
  const count = () => (node(".post-list").innerHTML.match(/class="post-card"/g) || []).length;
  assert.equal(count(), 10);
  node(".pagination").handlers.click({target: {closest: () => ({dataset: {page: "3"}})}});
  assert.equal(count(), 3);
  assert.match(node(".pagination").innerHTML, /aria-current="page"[^>]*>3</);
  node(".search").handlers.input({target: {value: "Note 22"}});
  assert.equal(count(), 1);
  assert.equal(node(".pagination").innerHTML, "");
});

test("sorts browser posts newest first and same-date posts by title", () => {
  assert.equal(typeof sortPosts, "function");
  const posts = sortPosts([
    {slug: "ten", title: "언리얼 공부 10", date: "2026-10-05"},
    {slug: "six", title: "언리얼 공부 6", date: "2026-10-05"},
    {slug: "newest", title: "새 글", date: "2026-10-06"},
    {slug: "four", title: "언리얼 공부 4", date: "2026-10-05"},
    {slug: "five", title: "언리얼 공부 5", date: "2026-10-05"}
  ]);

  assert.deepEqual(
    posts.map(post => post.slug),
    ["newest", "four", "five", "six", "ten"]
  );
});

test("sorts browser posts by descending same-date order before title fallbacks", () => {
  const posts = sortPosts([
    {slug: "unordered-z", title: "Zeta", date: "2026-10-05"},
    {slug: "second", title: "Alpha", date: "2026-10-05", order: 2},
    {slug: "first", title: "Zulu", date: "2026-10-05", order: 1},
    {slug: "unordered-a", title: "Alpha", date: "2026-10-05"},
    {slug: "newer", title: "Newest", date: "2026-10-06", order: 99}
  ]);

  assert.deepEqual(
    posts.map(post => post.slug),
    ["newer", "second", "first", "unordered-a", "unordered-z"]
  );
});

test("renders Next from the row above and Prev from the row below", () => {
  const posts = [
    {slug: "top", title: "Top note"},
    {slug: "middle", title: "Middle note"},
    {slug: "bottom", title: "Bottom note"}
  ];

  const output = renderArticleNavigation(posts, posts[1]);

  assert.match(output, /href="\?post=top"[\s\S]*?NEXT NOTE →[\s\S]*?Top note/);
  assert.match(output, /href="\?post=bottom"[\s\S]*?← PREV NOTE[\s\S]*?Bottom note/);
});

test("hides article navigation links at the list boundaries", () => {
  const posts = [
    {slug: "top", title: "Top note"},
    {slug: "bottom", title: "Bottom note"}
  ];

  const topOutput = renderArticleNavigation(posts, posts[0]);
  assert.doesNotMatch(topOutput, /NEXT NOTE/);
  assert.match(topOutput, /PREV NOTE/);

  const bottomOutput = renderArticleNavigation(posts, posts[1]);
  assert.match(bottomOutput, /NEXT NOTE/);
  assert.doesNotMatch(bottomOutput, /PREV NOTE/);

  assert.equal(renderArticleNavigation([posts[0]], posts[0]), "");
});

test("lays out article navigation side by side and stacks it on mobile", async () => {
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");

  assert.match(css, /\.article-navigation \{[^}]*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /\.article-nav:only-child \{[^}]*grid-column: 1 \/ -1/);
  assert.match(css, /@media \(max-width: 760px\)[\s\S]*?\.article-navigation \{ grid-template-columns: 1fr;/);
});

test("derives a two-level tree and formats category paths", () => {
  assert.equal(typeof deriveCategoryTree, "function");
  assert.equal(typeof formatCategoryPath, "function");
  assert.deepEqual(deriveCategoryTree(categorizedPosts), [
    {name: "Systems", children: [{name: "Linux"}]},
    {name: "Games", children: [{name: "Unity"}]}
  ]);
  assert.equal(formatCategoryPath(categorizedPosts[0]), "Systems");
  assert.equal(formatCategoryPath(categorizedPosts[1]), "Systems / Linux");
});

test("derives two-level category navigation with post counts", () => {
  assert.equal(typeof deriveCategoryNavigation, "function");
  assert.deepEqual(deriveCategoryNavigation(categorizedPosts), [
    {name: "Systems", count: 2, children: [{name: "Linux", count: 1}]},
    {name: "Games", count: 1, children: [{name: "Unity", count: 1}]}
  ]);
});

test("reads only valid category selections from a shareable URL", () => {
  assert.equal(typeof categorySelectionFromSearch, "function");
  const categories = deriveCategoryNavigation(categorizedPosts);
  assert.deepEqual(
    categorySelectionFromSearch("?category=Systems&subcategory=Linux", categories),
    {category: "Systems", subcategory: "Linux"}
  );
  assert.deepEqual(
    categorySelectionFromSearch("?category=Systems&subcategory=Unity", categories),
    {category: "Systems", subcategory: ""}
  );
  assert.deepEqual(
    categorySelectionFromSearch("?category=Unknown&subcategory=Linux", categories),
    {category: "", subcategory: ""}
  );
});

test("renders escaped category links with counts and active state", () => {
  assert.equal(typeof categoryHref, "function");
  assert.equal(
    categoryHref("C++", "Effective C++"),
    "?category=C%2B%2B&subcategory=Effective%20C%2B%2B#writing"
  );
  const output = renderCategorySidebar([
    {name: "C++", count: 3, children: [{name: "Effective <C++>", count: 2}]}
  ], {category: "C++", subcategory: "Effective <C++>"}, 3);
  assert.match(output, /class="category-sidebar"/);
  assert.match(output, /C\+\+<span>3<\/span>/);
  assert.match(output, /Effective &lt;C\+\+&gt;<span>2<\/span>/);
  assert.match(output, /aria-current="page"/);
  assert.doesNotMatch(output, /Effective <C\+\+>/);
});

test("updates the active category on existing links without replacing them", () => {
  assert.equal(typeof updateCategorySidebarState, "function");
  const link = (category, subcategory, current = false) => ({
    dataset: {category, subcategory},
    current,
    setAttribute(name, value) { if (name === "aria-current") this.current = value; },
    removeAttribute(name) { if (name === "aria-current") this.current = false; }
  });
  const links = [link("", "", "page"), link("Study", ""), link("Study", "Game Server")];
  const selectedLink = links[2];
  const root = {querySelectorAll: () => links};

  updateCategorySidebarState(root, {category: "Study", subcategory: "Game Server"});

  assert.equal(links[0].current, false);
  assert.equal(links[1].current, false);
  assert.equal(links[2].current, "page");
  assert.strictEqual(links[2], selectedLink);
});

test("moves category navigation above posts before tablet cards become too narrow", async () => {
  const css = await readFile(new URL("../styles.css", import.meta.url), "utf8");
  assert.match(css, /@media \(max-width: 980px\)[\s\S]*?\.writing-layout \{ grid-template-columns: 1fr;/);
  assert.match(css, /@media \(max-width: 980px\)[\s\S]*?\.category-sidebar-shell \{ grid-row: 1;/);
});

test("parent filters include direct and descendant posts while child filters are exact", () => {
  assert.equal(typeof filterPosts, "function");
  assert.deepEqual(
    filterPosts(categorizedPosts, {category: "Systems", subcategory: "", query: ""}).map(post => post.title),
    ["Parent", "Linux"]
  );
  assert.deepEqual(
    filterPosts(categorizedPosts, {category: "Systems", subcategory: "Linux", query: ""}).map(post => post.title),
    ["Linux"]
  );
  assert.deepEqual(
    filterPosts([
      ...categorizedPosts,
      {title: "Lowercase", description: "", content: "", category: "systems", subcategory: "linux", tags: []}
    ], {category: "Systems", subcategory: "Linux", query: ""}).map(post => post.title),
    ["Linux", "Lowercase"]
  );
});

test("search includes parent and child category names", () => {
  assert.deepEqual(
    filterPosts(categorizedPosts, {category: "", subcategory: "", query: "linux"}).map(post => post.title),
    ["Linux"]
  );
});

test("escapes parent and child category metadata", () => {
  assert.equal(typeof renderPostMeta, "function");
  const output = renderPostMeta({
    category: "<img src=x>",
    subcategory: "<script>x</script>",
    date: "2026-09-26",
    readingTime: "1 min read"
  });
  assert.match(output, /&lt;img src=x&gt; \/ &lt;script&gt;x&lt;\/script&gt;/);
  assert.doesNotMatch(output, /<img|<script>/i);
});

const adsenseConfig = {
  client: "ca-pub-1234567890123456",
  articleTopSlot: "1234567890"
};

test("omits the article ad until valid AdSense IDs are configured", () => {
  assert.equal(typeof renderArticleAd, "function");
  assert.equal(renderArticleAd(), "");
  assert.equal(renderArticleAd({client: "", articleTopSlot: ""}), "");
  assert.equal(renderArticleAd({client: "ca-pub-bad", articleTopSlot: "123"}), "");
});

test("renders a labeled responsive article-top ad with account IDs", () => {
  const output = renderArticleAd(adsenseConfig);
  assert.match(output, /aria-label="광고"/);
  assert.match(output, /data-ad-client="ca-pub-1234567890123456"/);
  assert.match(output, /data-ad-slot="1234567890"/);
  assert.match(output, /data-ad-format="auto"/);
  assert.match(output, /data-full-width-responsive="true"/);
});

test("loads AdSense once and queues the rendered ad", () => {
  let script;
  const appended = [];
  const ad = {dataset: {adClient: adsenseConfig.client, adSlot: adsenseConfig.articleTopSlot}};
  const page = {
    head: {appendChild(node) { appended.push(node); }},
    createElement(tagName) { assert.equal(tagName, "script"); script = {dataset: {}}; return script; },
    querySelector(selector) {
      if (selector === ".adsbygoogle") return ad;
      if (selector === "script[data-adsense-loader]") return null;
      return null;
    }
  };
  const browser = {};

  assert.equal(typeof mountAdSense, "function");
  mountAdSense(browser, page, adsenseConfig);

  assert.equal(appended.length, 1);
  assert.equal(script.async, true);
  assert.equal(script.crossOrigin, "anonymous");
  assert.equal(script.src, "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456");
  assert.deepEqual(browser.adsbygoogle, [{}]);
});

test("creates only safe workers.dev admin edit URLs", () => {
  assert.equal(createAdminUrl("https://jh-log.example.workers.dev", "safe-post"), "https://jh-log.example.workers.dev/?edit=safe-post");
  for (const value of ["", "javascript:alert(1)", "http://bad.workers.dev", "https://example.com"]) assert.equal(createAdminUrl(value, "safe-post"), "");
  assert.equal(createAdminUrl("https://jh-log.example.workers.dev", "../bad"), "");
});

after(() => {
  delete global.window;
  delete global.document;
});

const completeConfig = {
  repo: "2jeonghoon/2jeonghoon.github.io",
  repoId: "R_testRepo",
  category: "Blog Comments",
  categoryId: "DIC_testCategory"
};

function commentFixture() {
  const status = {
    textContent: "",
    removed: false,
    remove() {
      this.removed = true;
    }
  };
  let script;
  const ownerDocument = {
    createElement(tagName) {
      assert.equal(tagName, "script");
      script = {dataset: {}};
      return script;
    }
  };
  const container = {
    ownerDocument,
    textContent: "previous",
    children: [{old: true}],
    appended: [],
    replaceChildren() {
      this.children = [];
      this.textContent = "";
    },
    querySelector(selector) {
      assert.equal(selector, ".comments-status");
      return status;
    },
    appendChild(node) {
      this.appended.push(node);
    },
    set innerHTML(value) {
      this._innerHTML = value;
      this.textContent = value;
    },
    get innerHTML() {
      return this._innerHTML ?? "";
    }
  };
  return {container, status, get script() { return script; }};
}

test("shows the exact disclosure for Agent-generated posts", () => {
  assert.match(
    renderAiDisclosure({aiGenerated: true}),
    /이 글은 Agent가 제공된 정보를 기반으로 작성했습니다\./
  );
  assert.equal(renderAiDisclosure({aiGenerated: false}), "");
});

test("escapes front matter before inserting it into HTML", () => {
  assert.equal(
    escapeHtml('<img src=x onerror="alert(1)"> & notes'),
    "&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; notes"
  );
});

test("renders an accessible comments shell", () => {
  const output = renderCommentsShell();
  assert.match(output, /data-comments/);
  assert.match(output, /댓글/);
});

test("maps Giscus to the immutable slug", () => {
  const fixture = commentFixture();
  mountGiscus(fixture.container, {slug: "stable-slug"}, completeConfig);
  const {script} = fixture;
  assert.equal(script.dataset.mapping, "specific");
  assert.equal(script.dataset.term, "stable-slug");
  assert.equal(script.dataset.lang, "ko");
});

test("sets the complete Giscus contract and clears a previous widget", () => {
  const fixture = commentFixture();
  mountGiscus(fixture.container, {slug: "post"}, completeConfig);
  const {script, container} = fixture;
  assert.deepEqual(script.dataset, {
    repo: "2jeonghoon/2jeonghoon.github.io",
    repoId: "R_testRepo",
    category: "Blog Comments",
    categoryId: "DIC_testCategory",
    mapping: "specific",
    term: "post",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "top",
    theme: "light",
    lang: "ko",
    loading: "lazy"
  });
  assert.equal(script.src, "https://giscus.app/client.js");
  assert.equal(script.crossOrigin, "anonymous");
  assert.equal(script.async, true);
  assert.equal(container.children.length, 0);
  assert.deepEqual(container.appended, [script]);
});

test("shows setup status when public IDs are absent", () => {
  const fixture = commentFixture();
  mountGiscus(
    fixture.container,
    {slug: "post"},
    {...completeConfig, repoId: "", categoryId: ""}
  );
  assert.match(
    fixture.container.textContent,
    /댓글 설정이 아직 완료되지 않았습니다/
  );
  assert.equal(fixture.script, undefined);
});

test("shows load failure without removing article content", () => {
  const fixture = commentFixture();
  mountGiscus(fixture.container, {slug: "post"}, completeConfig);
  fixture.script.onerror();
  assert.match(fixture.status.textContent, /댓글을 불러오지 못했습니다/);
});

test("removes the loading status after Giscus loads", () => {
  const fixture = commentFixture();
  mountGiscus(fixture.container, {slug: "post"}, completeConfig);
  fixture.script.onload();
  assert.equal(fixture.status.removed, true);
});

function lazyBrowser(responses, search = "") {
  const requested = [];
  return {
    requested,
    browser: {
      location: {search},
      BLOG_SEARCH_INDEX_URL: "post-content/search.abc.json",
      BLOG_POSTS: [
        {slug: "alpha", title: "Alpha", date: "2026-10-26", category: "Notes", tags: [], description: "", contentUrl: "post-content/alpha.abc.json"},
        {slug: "beta", title: "Beta", date: "2026-10-25", category: "Notes", tags: [], description: "", contentUrl: "post-content/beta.abc.json"}
      ],
      async fetch(url) {
        requested.push(url);
        const body = responses[url];
        return body === undefined
          ? {ok: false, status: 404, json: async () => null}
          : {ok: true, json: async () => body};
      }
    }
  };
}

function fakePage() {
  const nodes = new Map();
  const node = selector => {
    if (!nodes.has(selector)) nodes.set(selector, {
      innerHTML: "", handlers: {}, attributes: {},
      addEventListener(type, handler) { this.handlers[type] = handler; },
      setAttribute(name, value) { this.attributes[name] = value; },
      removeAttribute(name) { delete this.attributes[name]; },
      replaceChildren() {}, appendChild() {}, ownerDocument: {createElement: () => ({dataset: {}})},
      querySelector() { return null; },
      querySelectorAll() { return []; }
    });
    return nodes.get(selector);
  };
  const app = {innerHTML: "", querySelector: node};
  return {app, node, page: {getElementById: () => app, querySelector: () => null}};
}

const settle = () => new Promise(resolve => setImmediate(resolve));

test("home page does not download post bodies or the search index until searching", async () => {
  const {browser, requested} = lazyBrowser({
    "post-content/search.abc.json": [{slug: "beta", text: "deep io_uring internals"}]
  });
  const {node, page} = fakePage();
  require("../blog.js").bootstrap(browser, page);
  await settle();
  assert.deepEqual(requested, []);
  assert.equal((node(".post-list").innerHTML.match(/class="post-card"/g) || []).length, 2);

  node(".search").handlers.input({target: {value: "io_uring"}});
  assert.match(node(".post-list").innerHTML, /조건에 맞는 기록이 없습니다/);
  await settle();
  assert.deepEqual(requested, ["post-content/search.abc.json"]);
  assert.match(node(".post-list").innerHTML, /\?post=beta/);
  assert.doesNotMatch(node(".post-list").innerHTML, /\?post=alpha/);
  node(".search").handlers.focus();
  assert.equal(requested.length, 1);
});

test("article page fetches only its own body", async () => {
  const {browser, requested} = lazyBrowser({
    "post-content/alpha.abc.json": {slug: "alpha", content: "<p>Alpha body</p>"}
  }, "?post=alpha");
  const {app, node, page} = fakePage();
  require("../blog.js").bootstrap(browser, page);
  assert.match(app.innerHTML, /본문을 불러오는 중/);
  assert.equal(node(".article-body").attributes["aria-busy"], "true");
  await settle();
  assert.deepEqual(requested, ["post-content/alpha.abc.json"]);
  assert.equal(node(".article-body").innerHTML, "<p>Alpha body</p>");
  assert.equal(node(".article-body").attributes["aria-busy"], undefined);
});

test("article page explains a failed body download", async () => {
  const {browser} = lazyBrowser({}, "?post=alpha");
  const {node, page} = fakePage();
  require("../blog.js").bootstrap(browser, page);
  await settle();
  assert.match(node(".article-body").innerHTML, /본문을 불러오지 못했습니다/);
});

test("rejects a body file that belongs to another post", async () => {
  const {loadPostContent} = require("../blog.js");
  const post = {slug: "alpha", contentUrl: "post-content/alpha.abc.json"};
  const browser = {fetch: async () => ({ok: true, json: async () => ({slug: "beta", content: "<p>x</p>"})})};
  await assert.rejects(loadPostContent(browser, post), /unexpected content/);
  assert.equal(post.content, undefined);
});
