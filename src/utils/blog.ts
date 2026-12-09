/**
 * Small helpers shared by the home-page Blog section and the static /blog pages.
 * Must stay free of browser-only APIs: they also run at build time in Node.
 */

export const SITE_URL = 'https://www.abdulsamadtariq.me';

export function blogPostPath(slug: string): string {
  return `/blog/${slug}/`;
}

export function formatArticleDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function estimateReadTime(text: string | null | undefined): string {
  const words = (text ?? '').trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

/**
 * Many posts start with "# <same title>". The post page already shows the title
 * as its <h1>, so drop that duplicate first heading to keep one <h1> per page.
 */
export function stripLeadingTitle(markdown: string, title: string): string {
  const match = markdown.match(/^\s*#\s+(.+?)\s*(?:\r?\n|$)/);
  if (!match) return markdown;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');
  return norm(match[1]) === norm(title) ? markdown.slice(match[0].length) : markdown;
}
