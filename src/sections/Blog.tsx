import { motion } from 'framer-motion';
import { useInView } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { ArrowRight, Loader2 } from 'lucide-react';
import BlogCard, { type BlogCardPost } from '../components/BlogCard';
import { getBlogCards } from '../api/articles';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.4, 0, 0.2, 1] as const,
    },
  },
};

export default function Blog() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  const [posts, setPosts] = useState<BlogCardPost[]>([]);
  const [postsLoading, setPostsLoading] = useState(true);
  const [postsError, setPostsError] = useState(false);

  useEffect(() => {
    // initial state is already "loading", so just fetch once on mount
    getBlogCards()
      .then((cards) => {
        if (cards === null) {
          setPostsError(true);
          setPosts([]);
        } else {
          setPosts(cards);
        }
      })
      .finally(() => setPostsLoading(false));
  }, []);

  return (
    <section id="blog" ref={ref} className="relative bg-slate-800/30 py-16 lg:py-20 overflow-hidden">
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-gradient-to-r from-teal/20 to-cyan/20 rounded-full blur-[120px] opacity-30 -z-0" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8, ease: [0.4, 0, 0.2, 1] }}
          className="text-center mb-12 sm:mb-16"
        >
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="inline-block px-4 py-1.5 text-sm font-semibold text-teal bg-gradient-to-r from-teal/10 to-cyan/10 border border-teal/30 rounded-full mb-4 shadow-sm"
          >
            Technical Insights
          </motion.span>
          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 tracking-tight text-white">
            Technical <span className="bg-gradient-to-r from-teal via-cyan to-teal bg-clip-text text-transparent">Blog</span>
          </h2>
          <p className="text-slate-400 text-base sm:text-lg mb-6 max-w-2xl mx-auto leading-relaxed">
            Notes on machine learning, AI systems, and Python backend development — from model pipelines to production APIs
          </p>
          <div className="w-24 h-1.5 bg-gradient-to-r from-teal-500 via-cyan-500 to-teal-500 rounded-full mx-auto shadow-lg" />
        </motion.div>

        {postsLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-teal-500 animate-spin" />
          </div>
        ) : postsError ? (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg">Couldn't load articles right now. Please try again later.</p>
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-slate-400 text-lg">No articles published yet — check back soon.</p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Featured Articles
              </h3>
              <a
                href="/blog/"
                className="inline-flex items-center gap-2 text-sm font-semibold text-teal hover:text-cyan transition-colors"
              >
                <span>View all articles</span>
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {posts.map((post, index) => (
                <motion.article key={post.slug} variants={cardVariants} className="h-full">
                  <BlogCard post={post} index={index} />
                </motion.article>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
