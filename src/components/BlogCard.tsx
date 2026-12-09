import type { ComponentType } from 'react';
import { Calendar, Clock, ArrowRight, Code, Zap, Brain, Cpu, Server } from 'lucide-react';
import { blogPostPath, formatArticleDate } from '../utils/blog';

/** The fields a card needs. Matches the entries in the build-time /blog/posts.json. */
export interface BlogCardPost {
  slug: string;
  title: string;
  excerpt: string;
  badge?: string | null;
  tags: string[];
  published_at?: string | null;
  created_at?: string | null;
  read_time: string;
}

const CARD_GRADIENTS = [
  'from-teal to-cyan',
  'from-cyan to-teal',
  'from-sky-500 to-teal',
  'from-teal to-sky-400',
] as const;

const CARD_ICONS: ComponentType<{ className?: string; size?: number }>[] = [Code, Zap, Brain, Cpu, Server];

/**
 * A blog card that is a real link to /blog/<slug>/, so it works as plain HTML
 * (static pages, no JavaScript) and search engines can follow it.
 */
export default function BlogCard({ post, index }: { post: BlogCardPost; index: number }) {
  const gradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length];
  const Icon = CARD_ICONS[index % CARD_ICONS.length];
  const badge = post.badge?.toLowerCase() || '';
  const dateLabel = formatArticleDate(post.published_at || post.created_at);
  const displayTags = post.tags.slice(0, 4);

  return (
    <a
      href={blogPostPath(post.slug)}
      className="group relative flex flex-col h-full bg-slate-900/70 backdrop-blur-sm rounded-2xl p-6 sm:p-7 shadow-lg hover:shadow-2xl transition-all duration-500 border border-teal/25 hover:border-teal/50 overflow-hidden hover:-translate-y-2"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-[0.06] transition-opacity duration-500`} />
      <div className={`absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r ${gradient}`} />
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-teal/10 rounded-full blur-3xl opacity-40 pointer-events-none" />

      <div className="relative flex items-center gap-3 mb-5">
        <div className={`inline-flex p-2.5 rounded-xl bg-gradient-to-br ${gradient} shadow-md ring-1 ring-white/15 group-hover:scale-105 transition-transform duration-300`}>
          <Icon className="text-white" size={20} />
        </div>
        {badge && (
          <span className="px-3 py-1 text-xs font-semibold text-teal bg-teal/10 border border-teal/30 rounded-full">
            {badge}
          </span>
        )}
      </div>

      <h3 className="relative text-xl sm:text-2xl font-bold text-white mb-3 leading-snug line-clamp-2 group-hover:bg-gradient-to-r group-hover:from-teal group-hover:to-cyan group-hover:bg-clip-text group-hover:text-transparent transition-colors duration-300">
        {post.title}
      </h3>

      <p className="relative text-slate-400 text-sm mb-5 line-clamp-3 leading-relaxed flex-1">{post.excerpt}</p>

      <div className="relative flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-teal mb-4 pb-4 border-b border-white/10">
        {dateLabel && (
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="opacity-90" />
            <span className="font-medium">{dateLabel}</span>
          </div>
        )}
        <div className="flex items-center gap-1.5">
          <Clock size={14} className="opacity-90" />
          <span className="font-medium">{post.read_time}</span>
        </div>
      </div>

      {displayTags.length > 0 && (
        <div className="relative flex flex-wrap gap-2 mb-5">
          {displayTags.map((tag) => (
            <span key={tag} className="px-2.5 py-1 text-xs font-medium text-slate-300 bg-slate-800/80 border border-white/10 rounded-full">
              {tag}
            </span>
          ))}
          {post.tags.length > displayTags.length && (
            <span className="px-2.5 py-1 text-xs font-medium text-slate-500">+{post.tags.length - displayTags.length}</span>
          )}
        </div>
      )}

      <div className="relative mt-auto inline-flex items-center gap-2 text-teal font-semibold text-sm px-4 py-2 rounded-lg border border-teal/40 bg-teal/5 w-fit group-hover:bg-teal/10 group-hover:border-teal/60 transition-colors duration-300">
        <span>Read Full Article</span>
        <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform duration-300" />
      </div>
    </a>
  );
}
