#!/usr/bin/env node
/**
 * Static blog generator — runs after `vite build` (see "build" in package.json).
 *
 * 1. Fetches every published post from the backend API (with timeout + retries).
 * 2. Validates the response. Anything suspicious => exit 1, so the hosting
 *    platform (Vercel) marks the build as failed and keeps the last successful
 *    deployment live. We never ship an empty or half-built blog.
 * 3. Renders /blog/index.html and /blog/<slug>/index.html with React on the server.
 * 4. Writes /blog/posts.json (used by the home-page Blog section),
 *    /sitemap.xml and /robots.txt.
 *
 * Env vars (all optional):
 *   BLOG_API_URL      backend base URL      (default https://api.abdulsamadtariq.me)
 *   SITE_URL          public site URL       (default https://www.abdulsamadtariq.me)
 *   ALLOW_EMPTY_BLOG  "1" to allow 0 posts  (default: 0 posts fails the build)
 *   VITE_GA_MEASUREMENT_ID  adds Google Analytics to blog pages if set
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const API_URL = (process.env.BLOG_API_URL || 'https://api.abdulsamadtariq.me').replace(/\/+$/, '');
const SITE_URL = (process.env.SITE_URL || 'https://www.abdulsamadtariq.me').replace(/\/+$/, '');
const ALLOW_EMPTY = process.env.ALLOW_EMPTY_BLOG === '1';
const GA_ID = process.env.VITE_GA_MEASUREMENT_ID || '';

const TIMEOUT_MS = 15_000;
const MAX_ATTEMPTS = 3;
const PAGE_LIMIT = 100; // backend caps limit at 100
const MAX_PAGES = 100;
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SSR_ENTRY = path.join(ROOT, 'dist-ssr', 'entry-server.js');

function fail(message) {
  console.error(`\n✖ BLOG BUILD FAILED: ${message}`);
  console.error('  Aborting the build so the last successful deployment stays live.\n');
  process.exit(1);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** GET JSON with a hard timeout and retries (2s, 4s backoff). 4xx is not retried. */
async function fetchJson(url) {
  let lastError;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) {
        const err = new Error(`HTTP ${res.status} ${res.statusText}`);
        err.noRetry = res.status >= 400 && res.status < 500;
        throw err;
      }
      return await res.json();
    } catch (err) {
      lastError = err.name === 'AbortError' ? new Error(`timed out after ${TIMEOUT_MS / 1000}s`) : err;
      console.warn(`  attempt ${attempt}/${MAX_ATTEMPTS} for ${url} failed: ${lastError.message}`);
      if (err.noRetry || attempt === MAX_ATTEMPTS) break;
      await sleep(2000 * attempt);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}

async function fetchAllPublishedPosts() {
  const posts = [];
  let expectedTotal = null;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const url = `${API_URL}/api/blogs?page=${page}&limit=${PAGE_LIMIT}`;
    let body;
    try {
      body = await fetchJson(url);
    } catch (err) {
      fail(`could not fetch ${url} (${err.message}). Is the backend API up?`);
    }
    const data = body?.data;
    if (body?.success !== true || !data || !Array.isArray(data.blogs) || typeof data.total !== 'number' || typeof data.pages !== 'number') {
      fail(`unexpected response shape from ${url}: ${JSON.stringify(body).slice(0, 200)}`);
    }
    if (expectedTotal === null) expectedTotal = data.total;
    posts.push(...data.blogs);
    if (page >= data.pages || data.blogs.length === 0) break;
  }
  if (posts.length !== expectedTotal) {
    fail(`API reported ${expectedTotal} posts but ${posts.length} were received (incomplete pagination).`);
  }
  return posts;
}

/** Older records may store "\n" as literal backslash-n. Same rule as src/utils/markdown.ts. */
function normalizeMarkdown(content) {
  if (content.includes('\n') || !content.includes('\\n')) return content;
  return content.replace(/\\r\\n/g, '\n').replace(/\\n/g, '\n').replace(/\\t/g, '\t').replace(/\\"/g, '"').replace(/\\'/g, "'");
}

function validDate(v) {
  return typeof v === 'string' && !Number.isNaN(new Date(v).getTime()) ? v : null;
}

/** Keep only posts that are safe to publish; skip (with a warning) anything broken. */
function sanitizePosts(raw, helpers) {
  const seen = new Set();
  const good = [];
  for (const p of raw) {
    const label = `"${p?.title ?? '(no title)'}" [slug: ${p?.slug ?? '(none)'}]`;
    const problems = [];
    if (!p || typeof p !== 'object') problems.push('not an object');
    else {
      if (typeof p.slug !== 'string' || !SLUG_RE.test(p.slug)) problems.push('missing/invalid slug (allowed: a-z, 0-9, single hyphens)');
      else if (seen.has(p.slug)) problems.push('duplicate slug');
      if (typeof p.title !== 'string' || !p.title.trim()) problems.push('missing title');
      if (typeof p.content !== 'string' || !p.content.trim()) problems.push('missing content');
      if (p.status !== 'published') problems.push(`status is "${p.status}"`);
    }
    if (problems.length) {
      console.warn(`  ⚠ skipping post ${label}: ${problems.join('; ')}`);
      continue;
    }
    seen.add(p.slug);
    const content = helpers.stripLeadingTitle(normalizeMarkdown(p.content), p.title);
    const tags = Array.isArray(p.tags) ? p.tags.filter((t) => typeof t === 'string' && t.trim()) : [];
    good.push({
      slug: p.slug,
      title: p.title.trim(),
      excerpt: typeof p.excerpt === 'string' ? p.excerpt.trim() : '',
      badge: typeof p.badge === 'string' ? p.badge : null,
      tags,
      cover_image: typeof p.cover_image === 'string' && /^https?:\/\//.test(p.cover_image) ? p.cover_image : null,
      published_at: validDate(p.published_at),
      created_at: validDate(p.created_at),
      updated_at: validDate(p.updated_at),
      content,
      read_time: helpers.estimateReadTime(content),
    });
  }
  // newest first, same as the API
  good.sort((a, b) => (b.published_at || b.created_at || '').localeCompare(a.published_at || a.created_at || ''));
  return good;
}

// ---------- HTML helpers ----------
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const jsonLd = (obj) => JSON.stringify(obj).replace(/</g, '\\u003c');

function plainText(markdown, max = 160) {
  const text = markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > max ? `${text.slice(0, max - 1).replace(/\s+\S*$/, '')}…` : text;
}

/** Pull the hashed CSS bundle + font links out of Vite's built index.html. */
async function readAssetTags() {
  const html = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
  const tags = html.match(/<link\b[^>]*rel=["'](?:stylesheet|preconnect)["'][^>]*>/g) || [];
  if (!tags.some((t) => /\/assets\/[^"']+\.css/.test(t))) {
    fail('could not find the built CSS bundle in dist/index.html (did `vite build` run first?).');
  }
  return tags.join('\n    ');
}

function gaSnippet() {
  if (!/^G-[A-Z0-9]+$/.test(GA_ID)) return '';
  return `<script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}');</script>`;
}

function pageHtml({ title, description, canonical, ogType, image, structuredData, assetTags, body, extraHead = '' }) {
  const img = image || `${SITE_URL}/Abdul-pic.png`;
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <meta name="author" content="Abdul Samad Tariq" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${esc(canonical)}" />
    <link rel="icon" type="image/png" href="/Abdul-pic.png" />
    <link rel="apple-touch-icon" href="/Abdul-pic.png" />
    <meta name="theme-color" content="#0ea5e9" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:site_name" content="Abdul Samad Tariq" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:url" content="${esc(canonical)}" />
    <meta property="og:image" content="${esc(img)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${esc(img)}" />
    ${extraHead}
    <script type="application/ld+json">${jsonLd(structuredData)}</script>
    ${assetTags}
    ${gaSnippet()}
  </head>
  <body>
    <div id="root">${body}</div>
  </body>
</html>
`;
}

async function writeFile(rel, contents) {
  const file = path.join(DIST, rel);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, contents);
}

// ---------- main ----------
async function main() {
  console.log(`\n▶ Static blog: fetching published posts from ${API_URL}`);

  let ssr;
  try {
    ssr = await import(pathToFileURL(SSR_ENTRY).href);
  } catch (err) {
    fail(`could not load ${path.relative(ROOT, SSR_ENTRY)} (${err.message}). Run "vite build --ssr src/entry-server.tsx --outDir dist-ssr" first.`);
  }

  const raw = await fetchAllPublishedPosts();
  const posts = sanitizePosts(raw, ssr);
  console.log(`  received ${raw.length} post(s), ${posts.length} valid`);

  if (raw.length > 0 && posts.length === 0) fail('every post from the API failed validation.');
  if (posts.length === 0 && !ALLOW_EMPTY) {
    fail('the API returned 0 published posts. Refusing to publish an empty blog. Set ALLOW_EMPTY_BLOG=1 if that is intentional.');
  }

  const assetTags = await readAssetTags();
  const cards = posts.map(({ content: _content, updated_at: _u, cover_image: _c, ...card }) => card);

  // /blog/
  const indexDesc = 'Articles by Abdul Samad Tariq on machine learning, AI systems, and Python backend development.';
  await writeFile(
    'blog/index.html',
    pageHtml({
      title: 'Technical Blog | Abdul Samad Tariq',
      description: indexDesc,
      canonical: `${SITE_URL}/blog/`,
      ogType: 'website',
      assetTags,
      body: ssr.renderBlogIndex(cards),
      structuredData: {
        '@context': 'https://schema.org',
        '@type': 'Blog',
        name: 'Abdul Samad Tariq — Technical Blog',
        url: `${SITE_URL}/blog/`,
        description: indexDesc,
        author: { '@type': 'Person', name: 'Abdul Samad Tariq', url: SITE_URL },
        blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: `${SITE_URL}/blog/${p.slug}/` })),
      },
    }),
  );

  // /blog/<slug>/
  for (const post of posts) {
    const canonical = `${SITE_URL}/blog/${post.slug}/`;
    const description = post.excerpt || plainText(post.content);
    const published = post.published_at || post.created_at;
    const extraHead = [
      published && `<meta property="article:published_time" content="${esc(published)}" />`,
      post.updated_at && `<meta property="article:modified_time" content="${esc(post.updated_at)}" />`,
      ...post.tags.map((t) => `<meta property="article:tag" content="${esc(t)}" />`),
    ]
      .filter(Boolean)
      .join('\n    ');
    await writeFile(
      `blog/${post.slug}/index.html`,
      pageHtml({
        title: `${post.title} | Abdul Samad Tariq`,
        description,
        canonical,
        ogType: 'article',
        image: post.cover_image,
        assetTags,
        extraHead,
        body: ssr.renderBlogPost(post),
        structuredData: {
          '@context': 'https://schema.org',
          '@type': 'BlogPosting',
          headline: post.title,
          description,
          url: canonical,
          mainEntityOfPage: canonical,
          datePublished: published || undefined,
          dateModified: post.updated_at || published || undefined,
          keywords: post.tags.join(', ') || undefined,
          image: post.cover_image || `${SITE_URL}/Abdul-pic.png`,
          author: { '@type': 'Person', name: 'Abdul Samad Tariq', url: SITE_URL },
        },
      }),
    );
  }

  // Data for the home-page Blog section (no full content, keeps it small)
  await writeFile('blog/posts.json', JSON.stringify({ generated_at: new Date().toISOString(), posts: cards }));

  // sitemap.xml + robots.txt
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    { loc: `${SITE_URL}/`, lastmod: today },
    { loc: `${SITE_URL}/blog/`, lastmod: (posts[0]?.updated_at || today).slice(0, 10) },
    ...posts.map((p) => ({ loc: `${SITE_URL}/blog/${p.slug}/`, lastmod: (p.updated_at || p.published_at || today).slice(0, 10) })),
  ];
  await writeFile(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
      .map((u) => `  <url><loc>${esc(u.loc)}</loc><lastmod>${u.lastmod}</lastmod></url>`)
      .join('\n')}\n</urlset>\n`,
  );
  await writeFile('robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${SITE_URL}/sitemap.xml\n`);

  console.log(`✔ Static blog: wrote /blog/ + ${posts.length} post page(s), posts.json, sitemap.xml (${urls.length} URLs), robots.txt\n`);
}

main().catch((err) => fail(err?.stack || String(err)));
