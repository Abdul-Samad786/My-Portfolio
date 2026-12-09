import BlogLayout from './BlogLayout';
import BlogCard, { type BlogCardPost } from '../../components/BlogCard';

/** Static /blog/ listing page, rendered to HTML at build time. */
export default function BlogIndex({ posts }: { posts: BlogCardPost[] }) {
  return (
    <BlogLayout>
      <section className="relative overflow-hidden py-14 lg:py-20">
        <div className="absolute top-1/4 right-0 w-96 h-96 bg-gradient-to-r from-teal/20 to-cyan/20 rounded-full blur-[120px] opacity-30 -z-0" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12 sm:mb-16">
            <span className="inline-block px-4 py-1.5 text-sm font-semibold text-teal bg-gradient-to-r from-teal/10 to-cyan/10 border border-teal/30 rounded-full mb-4 shadow-sm">
              Technical Insights
            </span>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 tracking-tight text-white">
              Technical <span className="bg-gradient-to-r from-teal via-cyan to-teal bg-clip-text text-transparent">Blog</span>
            </h1>
            <p className="text-slate-400 text-base sm:text-lg mb-6 max-w-2xl mx-auto leading-relaxed">
              Notes on machine learning, AI systems, and Python backend development — from model pipelines to production APIs
            </p>
            <div className="w-24 h-1.5 bg-gradient-to-r from-teal-500 via-cyan-500 to-teal-500 rounded-full mx-auto shadow-lg" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {posts.map((post, index) => (
              <article key={post.slug}>
                <BlogCard post={post} index={index} />
              </article>
            ))}
          </div>
        </div>
      </section>
    </BlogLayout>
  );
}
