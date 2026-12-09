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
      className="group relative block h-full bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 shadow-sm hover:shadow-2xl transition-all duration-500 border border-white/10 hover:border-teal/30 cursor-pointer overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan to-teal opacity-0 group-hover:opacity-5 transition-opacity duration-500" />
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-cyan to-teal rounded-t-2xl" />
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-cyan to-teal opacity-5 rounded-bl-full" />

      <div className={`relative inline-flex p-4 rounded-xl bg-gradient-to-r ${gradient} mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300 ring-2 ring-white/20`}>
        <Icon className="text-white drop-shadow-sm" size={28} />
      </div>

      {badge && (
        <span className="relative block w-fit px-4 py-1.5 text-xs font-bold text-teal bg-gradient-to-r from-teal/10 to-cyan/10 border border-teal/30 rounded-full mb-5 shadow-sm capitalize">
          {post.badge}
        </span>
      )}

      <h3 className="relative text-2xl sm:text-3xl font-bold text-white mb-4 group-hover:text-teal transition-colors leading-tight">
        {post.title}
      </h3>

      <p className="relative text-slate-300 text-base mb-6 line-clamp-3 leading-relaxed">{post.excerpt}</p>

      <div className="relative flex items-center gap-6 text-sm text-slate-400 mb-5 pb-5 border-b border-white/10">
        {dateLabel && (
          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-teal-500" />
            <span className="font-medium">{dateLabel}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Clock size={16} className="text-cyan-500" />
          <span className="font-medium">{post.read_time}</span>
        </div>
      </div>

      {displayTags.length > 0 && (
        <div className="relative flex flex-wrap gap-2 mb-6">
          {displayTags.map((tag) => (
            <span key={tag} className="px-3 py-1.5 text-xs font-semibold text-slate-300 bg-slate-700/50 border border-white/10 rounded-lg hover:bg-teal/20 hover:border-teal/30 hover:text-teal transition-colors">
              {tag}
            </span>
          ))}
          {post.tags.length > displayTags.length && (
            <span className="px-3 py-1.5 text-xs font-semibold text-slate-500">+{post.tags.length - displayTags.length}</span>
          )}
        </div>
      )}

      <div className="relative flex items-center text-teal font-bold text-sm group-hover:text-teal-light bg-gradient-to-r from-teal/10 to-cyan/10 px-4 py-2 rounded-lg border border-teal/30 w-fit">
        <span>Read Full Article</span>
        <ArrowRight size={18} className="ml-2 group-hover:translate-x-2 transition-transform duration-300" />
      </div>
    </a>
  );
}
