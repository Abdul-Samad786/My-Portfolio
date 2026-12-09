import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import BlogLayout from './BlogLayout';
import MarkdownRenderer from '../../components/MarkdownRenderer';
import { formatArticleDate } from '../../utils/blog';

export interface BlogPostData {
  slug: string;
  title: string;
  content: string;
  badge?: string | null;
  tags: string[];
  cover_image?: string | null;
  published_at?: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  read_time: string;
}

/** Static /blog/<slug>/ page, rendered to HTML at build time. */
export default function BlogPost({ post }: { post: BlogPostData }) {
  const published = post.published_at || post.created_at;
  const dateLabel = formatArticleDate(published);

  return (
    <BlogLayout>
      <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <a href="/blog/" className="inline-flex items-center gap-2 text-sm font-medium text-teal hover:text-cyan transition-colors mb-8">
          <ArrowLeft size={16} aria-hidden="true" />
          All articles
        </a>

        <header className="mb-10 pb-8 border-b border-white/10">
          {post.badge && (
            <span className="inline-block px-3 py-1 mb-5 text-xs font-semibold text-teal bg-teal/10 border border-teal/30 rounded-full">
              {post.badge.toLowerCase()}
            </span>
          )}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight tracking-tight mb-5">
            {post.title}
          </h1>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-teal">
            {dateLabel && published && (
              <span className="flex items-center gap-1.5">
                <Calendar size={14} aria-hidden="true" />
                <time dateTime={published}>{dateLabel}</time>
              </span>
            )}
            <span className="flex items-center gap-1.5">
              <Clock size={14} aria-hidden="true" />
              {post.read_time}
            </span>
          </div>
          {post.cover_image && (
            <img
              src={post.cover_image}
              alt=""
              className="mt-8 w-full h-auto rounded-xl border border-white/10"
              loading="eager"
            />
          )}
        </header>

        <MarkdownRenderer content={post.content} />

        {post.tags.length > 0 && (
          <footer className="mt-12 pt-6 border-t border-white/10 flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 text-xs font-semibold text-slate-300 bg-slate-700/50 border border-white/10 rounded-lg"
              >
                {tag}
              </span>
            ))}
          </footer>
        )}

        <div className="mt-12">
          <a href="/blog/" className="btn-secondary text-sm inline-flex">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>Back to all articles</span>
          </a>
        </div>
      </article>
    </BlogLayout>
  );
}
