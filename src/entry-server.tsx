/**
 * Build-time only. `vite build --ssr` bundles this file for Node, and
 * scripts/build-blog.mjs calls these functions to turn React components into
 * static HTML for /blog/ and /blog/<slug>/. It never runs in the browser.
 */
import { renderToString } from 'react-dom/server';
import BlogIndex from './pages/blog/BlogIndex';
import BlogPost, { type BlogPostData } from './pages/blog/BlogPost';
import type { BlogCardPost } from './components/BlogCard';

// Re-exported so the build script uses exactly the same rules as the app.
export { stripLeadingTitle, estimateReadTime } from './utils/blog';

export function renderBlogIndex(posts: BlogCardPost[]): string {
  return renderToString(<BlogIndex posts={posts} />);
}

export function renderBlogPost(post: BlogPostData): string {
  return renderToString(<BlogPost post={post} />);
}
