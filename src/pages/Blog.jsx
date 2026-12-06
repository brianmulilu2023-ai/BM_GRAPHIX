import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Search,
  ArrowRight,
  MessageCircle,
  Calendar,
  Clock,
  User,
  Tag,
  BookOpen,
  ChevronLeft,
  Share2,
  Filter,
  Eye
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useTheme } from '../context/ThemeContext';
import { contentService } from '../services/contentService';
import { getOptimizedImageUrl, getImageSrcSet } from '../utils/imageOptimizer';

// Simple markdown-ish renderer
function renderContent(raw) {
  if (!raw) return null;
  const lines = raw.trim().split('\n');
  const elements = [];
  let listBuffer = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      elements.push(
        <ul key={`ul-${elements.length}`} className="list-disc list-inside space-y-1 my-3 text-sm leading-relaxed" style={{ color: 'var(--bm-body, #C5C5C5)' }}>
          {listBuffer.map((li, i) => <li key={i}>{li}</li>)}
        </ul>
      );
      listBuffer = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) { flushList(); elements.push(<div key={`br-${i}`} className="h-3" />); continue; }
    if (trimmed === '---') { flushList(); elements.push(<hr key={`hr-${i}`} className="my-6 border-t" style={{ borderColor: 'rgba(226,170,0,0.15)' }} />); continue; }
    if (trimmed.startsWith('### ')) { flushList(); elements.push(<h4 key={`h4-${i}`} className="font-display font-bold text-base mt-6 mb-2" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>{trimmed.slice(4)}</h4>); continue; }
    if (trimmed.startsWith('## ')) { flushList(); elements.push(<h3 key={`h3-${i}`} className="font-display font-bold text-lg sm:text-xl mt-8 mb-3" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>{trimmed.slice(3)}</h3>); continue; }
    if (trimmed.startsWith('# ')) { flushList(); elements.push(<h2 key={`h2-${i}`} className="font-display font-extrabold text-xl sm:text-2xl mt-8 mb-4" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>{trimmed.slice(2)}</h2>); continue; }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) { listBuffer.push(trimmed.slice(2)); continue; }
    if (/^\d+\.\s/.test(trimmed)) { listBuffer.push(trimmed.replace(/^\d+\.\s/, '')); continue; }

    flushList();
    // Handle bold and italic inline
    const html = trimmed
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:var(--bm-heading,#FFFFFF)">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
    elements.push(<p key={`p-${i}`} className="text-sm leading-relaxed my-1" style={{ color: 'var(--bm-body, #C5C5C5)' }} dangerouslySetInnerHTML={{ __html: html }} />);
  }
  flushList();
  return elements;
}

export default function Blog({ navigate, currentPath }) {
  const { isDark } = useTheme();
  const { extendedContent } = useProjects();

  const publishedPosts = useMemo(() =>
    (extendedContent?.blogPosts || []).filter(p => p.isPublished),
    [extendedContent?.blogPosts]
  );
  const blogCategories = extendedContent?.blogCategories || [];

  // Determine if we're viewing a single article
  const normalizedPath = (currentPath || '').toLowerCase().replace(/\/$/, '');
  const slugMatch = normalizedPath.startsWith('/blog/') ? currentPath.replace(/^\/blog\//i, '').replace(/\/$/, '') : null;

  if (slugMatch) {
    return <ArticleView slug={slugMatch} navigate={navigate} isDark={isDark} publishedPosts={publishedPosts} />;
  }

  return <BlogLanding navigate={navigate} isDark={isDark} publishedPosts={publishedPosts} blogCategories={blogCategories} />;
}

// ══════════════════════════════════════════════════════════════
// BLOG LANDING PAGE
// ══════════════════════════════════════════════════════════════
function BlogLanding({ navigate, isDark, publishedPosts, blogCategories }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [visibleCount, setVisibleCount] = useState(6);

  const featuredPost = publishedPosts.find(p => p.isFeatured) || publishedPosts[0];

  const filtered = useMemo(() => {
    let result = publishedPosts;
    if (activeCategory !== 'All') {
      result = result.filter(p => p.category === activeCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.title?.toLowerCase().includes(q) ||
        p.excerpt?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [publishedPosts, activeCategory, searchQuery]);

  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  return (
    <div className="relative z-10 pt-28 sm:pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ── HERO ── */}
      <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-widest mb-4 border"
          style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.12)' : 'rgba(226,170,0,0.15)', borderColor: 'var(--bm-border, rgba(226,170,0,0.35))', color: 'var(--bm-primary, #E2AA00)' }}
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>The Creative Journal</span>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1]"
          style={{ color: 'var(--bm-heading, #FFFFFF)' }}
        >
          Ideas. Creativity.{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r"
            style={{ backgroundImage: isDark
              ? 'linear-gradient(135deg, var(--bm-accent, #FECD00), var(--bm-primary, #E2AA00))'
              : 'linear-gradient(135deg, var(--bm-secondary, #8C5800), var(--bm-accent, #C38C00))'
            }}
          >
            Inspiration.
          </span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto"
          style={{ color: 'var(--bm-secondary-text, #A0A0A0)' }}
        >
          Deep dives into design methodology, branding psychology, typographic mastery, and the creative vision driving BM Graphix.
        </motion.p>
      </div>

      {/* ── FEATURED ARTICLE BANNER ── */}
      {featuredPost && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
          onClick={() => { navigate(`/blog/${featuredPost.slug}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className={`relative rounded-3xl overflow-hidden mb-16 cursor-pointer group border transition-all duration-300 ${
            isDark
              ? 'bg-[#141414]/90 border-white/10 hover:border-[#E2AA00]/40 shadow-[0_15px_40px_rgba(0,0,0,0.5)]'
              : 'bg-white border-[#8C5800]/20 hover:border-[#8C5800]/50 shadow-xl'
          }`}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-stretch">
            {/* Image side - fitted with ambient backdrop blur */}
            <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[360px] lg:min-h-[440px] bg-black/60 overflow-hidden flex items-center justify-center">
              {featuredPost.coverImage && (
                <>
                  <img
                    src={getOptimizedImageUrl(featuredPost.coverImage, 'mobile')}
                    alt=""
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover filter blur-2xl opacity-40 scale-110 select-none pointer-events-none"
                  />
                  <img
                    src={getOptimizedImageUrl(featuredPost.coverImage)}
                    srcSet={getImageSrcSet(featuredPost.coverImage)}
                    sizes="(max-width: 1024px) 95vw, 55vw"
                    alt={featuredPost.title}
                    decoding="async"
                    className="relative z-10 w-full h-full max-h-[440px] object-contain p-2 sm:p-4 transition-transform duration-700 group-hover:scale-[1.02]"
                  />
                </>
              )}
              <span
                className="absolute top-4 left-4 z-20 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shadow-lg"
                style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
              >
                <Sparkles className="w-3 h-3" /> Featured Article
              </span>
            </div>

            {/* Content side */}
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
              <div>
                <span
                  className="inline-block text-[11px] font-mono uppercase tracking-wider font-bold mb-3"
                  style={{ color: 'var(--bm-primary, #E2AA00)' }}
                >
                  {featuredPost.category}
                </span>

                <h2
                  className="font-display font-extrabold text-xl sm:text-2xl lg:text-3xl leading-snug mb-3 group-hover:underline underline-offset-4"
                  style={{ color: 'var(--bm-heading, #FFFFFF)' }}
                >
                  {featuredPost.title}
                </h2>

                <p
                  className="text-xs sm:text-sm leading-relaxed line-clamp-3 sm:line-clamp-4 mb-6"
                  style={{ color: 'var(--bm-body, #A0A0A0)' }}
                >
                  {featuredPost.excerpt}
                </p>
              </div>

              <div
                className="pt-4 border-t flex items-center justify-between text-xs"
                style={{ borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)' }}
              >
                <div className="flex items-center gap-2.5">
                  {featuredPost.authorAvatar ? (
                    <img src={featuredPost.authorAvatar} alt={featuredPost.authorName} className="w-8 h-8 rounded-full object-cover border border-[#E2AA00]/40" />
                  ) : (
                    <div className="w-8 h-8 rounded-full flex items-center justify-center bg-[#E2AA00]/20 text-[#E2AA00]">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                  <div>
                    <span className="font-bold block text-xs" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>{featuredPost.authorName}</span>
                    <span className="text-[10px]" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>{featuredPost.readingTime}</span>
                  </div>
                </div>

                <span
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--bm-primary, #E2AA00)' }}
                >
                  Read Story <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* ── SEARCH + CATEGORY FILTERS ── */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
        <div className="flex flex-wrap items-center gap-2">
          <Filter className="w-4 h-4 mr-1 flex-shrink-0" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }} />
          {['All', ...blogCategories].map(cat => (
            <button key={cat} onClick={() => { setActiveCategory(cat); setVisibleCount(6); }}
              className="px-3 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all whitespace-nowrap"
              style={activeCategory === cat
                ? { backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }
                : { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)', color: 'var(--bm-heading, #E0E0E0)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }
              }
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }} />
          <input type="text" placeholder="Search articles…" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full sm:w-56 pl-10 pr-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 transition"
            style={{ backgroundColor: isDark ? '#0D0D0D' : '#F9F6F0', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', color: 'var(--bm-heading, #FFFFFF)', '--tw-ring-color': 'var(--bm-primary, #E2AA00)' }}
          />
        </div>
      </div>

      {/* ── ARTICLES GRID ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {visible.map((post, idx) => (
          <motion.article key={post.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.08 }}
            onClick={() => { navigate(`/blog/${post.slug}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className={`rounded-2xl overflow-hidden cursor-pointer group transition-all ${
              isDark ? 'bg-[#121212]/90 border border-white/10 hover:border-[#E2AA00]/30' : 'bg-white border border-[#8C5800]/15 shadow-sm hover:shadow-lg'
            }`}
          >
            {post.coverImage && (
              <div className="relative h-56 sm:h-60 overflow-hidden bg-black/60 flex items-center justify-center">
                {/* Ambient blur backdrop */}
                <img
                  src={getOptimizedImageUrl(post.coverImage, 'mobile')}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover filter blur-xl opacity-40 scale-110 select-none pointer-events-none"
                />
                {/* Crisp fitted image */}
                <img
                  src={getOptimizedImageUrl(post.coverImage, 'mobile')}
                  srcSet={getImageSrcSet(post.coverImage)}
                  sizes="(max-width: 768px) 95vw, (max-width: 1024px) 48vw, 31vw"
                  alt={post.title}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 w-full h-full object-contain p-2 transition-transform duration-500 group-hover:scale-105"
                />
                <span
                  className="absolute top-3 left-3 z-20 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider shadow-md"
                  style={{
                    backgroundColor: isDark ? 'rgba(0,0,0,0.80)' : 'rgba(255,255,255,0.95)',
                    color: 'var(--bm-primary, #E2AA00)',
                    backdropFilter: 'blur(8px)',
                    border: '1px solid rgba(226,170,0,0.35)'
                  }}
                >
                  {post.category}
                </span>
              </div>
            )}

            <div className="p-5">
              <h3 className="font-display font-bold text-sm sm:text-base leading-snug mb-2 line-clamp-2 group-hover:underline underline-offset-2"
                style={{ color: 'var(--bm-heading, #FFFFFF)' }}
              >
                {post.title}
              </h3>
              <p className="text-xs leading-relaxed mb-4 line-clamp-2" style={{ color: 'var(--bm-body, #A0A0A0)' }}>
                {post.excerpt}
              </p>
              <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>
                <span className="flex items-center gap-1"><User className="w-3 h-3" /> {post.authorName}</span>
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readingTime}</span>
              </div>
            </div>
          </motion.article>
        ))}
      </div>

      {visible.length === 0 && (
        <div className="text-center py-16">
          <BookOpen className="w-10 h-10 mx-auto mb-4 opacity-20" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
          <p className="text-sm" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>No articles found. Try adjusting your search or filter.</p>
        </div>
      )}

      {/* Load More */}
      {hasMore && (
        <div className="text-center mb-16">
          <button onClick={() => setVisibleCount(c => c + 6)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all border hover:scale-105 active:scale-95"
            style={{ borderColor: 'var(--bm-border, rgba(226,170,0,0.4))', color: 'var(--bm-heading, #FFFFFF)', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
          >
            Load More Articles
          </button>
        </div>
      )}

      {/* ── CTA BANNER ── */}
      <motion.div initial={{ opacity: 0, scale: 0.98 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
        className="p-8 sm:p-12 rounded-3xl relative overflow-hidden text-center border shadow-2xl"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, rgba(226,170,0,0.12) 0%, rgba(18,18,18,0.95) 100%)'
            : 'linear-gradient(135deg, rgba(226,170,0,0.2) 0%, rgba(255,255,255,0.98) 100%)',
          borderColor: 'var(--bm-border, rgba(226,170,0,0.4))'
        }}
      >
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <span className="text-xs font-mono uppercase tracking-widest font-bold block" style={{ color: 'var(--bm-primary, #E2AA00)' }}>
            Inspired by What You Read?
          </span>
          <h3 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>
            Let's Turn Your Vision Into Reality
          </h3>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={() => { navigate('/contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="w-full sm:w-auto px-7 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg active:scale-95 flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => { navigate('/services'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all border flex items-center justify-center gap-2"
              style={{ borderColor: 'var(--bm-border, rgba(226,170,0,0.4))', color: 'var(--bm-heading, #FFFFFF)', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
            >
              <Sparkles className="w-4 h-4" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
              <span>View Services</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
// SINGLE ARTICLE VIEW
// ══════════════════════════════════════════════════════════════
function ArticleView({ slug, navigate, isDark, publishedPosts }) {
  const post = useMemo(() => contentService.getBlogPostBySlug(slug), [slug]);

  useEffect(() => {
    if (post?.seoTitle) {
      document.title = post.seoTitle;
    } else if (post?.title) {
      document.title = `${post.title} | BM Graphix`;
    }
    return () => { document.title = 'BM GRAPHIX | Designs That Move People'; };
  }, [post]);

  if (!post) {
    return (
      <div className="relative z-10 pt-28 sm:pt-32 pb-24 max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-20" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
        <h2 className="font-display font-bold text-xl mb-2" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>Article Not Found</h2>
        <p className="text-sm mb-6" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>The article you're looking for doesn't exist or has been unpublished.</p>
        <button onClick={() => { navigate('/blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider"
          style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
        >
          <ChevronLeft className="w-4 h-4" /> Back to Journal
        </button>
      </div>
    );
  }

  const relatedPosts = publishedPosts.filter(p => p.id !== post.id && p.category === post.category).slice(0, 3);
  const publishedDate = post.publishedAt ? new Date(post.publishedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '';

  const handleShare = () => {
    const url = window.location.origin + '/blog/' + post.slug;
    if (navigator.share) {
      navigator.share({ title: post.title, text: post.excerpt, url });
    } else {
      navigator.clipboard.writeText(url);
    }
  };

  return (
    <div className="relative z-10 pt-28 sm:pt-32 pb-24 max-w-4xl mx-auto px-4 sm:px-6">
      {/* Back button */}
      <motion.button initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
        onClick={() => { navigate('/blog'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
        className="inline-flex items-center gap-1.5 mb-8 text-xs font-mono uppercase tracking-wider font-bold transition-colors"
        style={{ color: 'var(--bm-primary, #E2AA00)' }}
      >
        <ChevronLeft className="w-4 h-4" /> Back to Journal
      </motion.button>

      {/* Cover image - fitted without cropping */}
      {post.coverImage && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className={`relative rounded-3xl overflow-hidden mb-8 min-h-[300px] max-h-[580px] sm:max-h-[640px] flex items-center justify-center bg-black/60 ${
            isDark ? 'border border-white/10' : 'border border-[#8C5800]/15 shadow-xl'
          }`}
        >
          {/* Ambient blurred backdrop to fill entire space */}
          <img
            src={getOptimizedImageUrl(post.coverImage, 'mobile')}
            alt=""
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover filter blur-2xl opacity-40 scale-110 select-none pointer-events-none"
          />
          {/* Sharp main image fitted perfectly */}
          <img
            src={getOptimizedImageUrl(post.coverImage)}
            srcSet={getImageSrcSet(post.coverImage)}
            sizes="(max-width: 1024px) 95vw, 850px"
            alt={post.title}
            decoding="async"
            className="relative z-10 max-h-[580px] sm:max-h-[640px] w-auto max-w-full object-contain mx-auto p-2 sm:p-4 rounded-2xl shadow-2xl transition-transform duration-500"
          />
        </motion.div>
      )}

      {/* Article header */}
      <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="mb-8">
        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-4"
          style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.12)' : 'rgba(226,170,0,0.15)', color: 'var(--bm-primary, #E2AA00)', border: `1px solid ${isDark ? 'rgba(226,170,0,0.2)' : 'rgba(226,170,0,0.3)'}` }}
        >
          <Tag className="w-3 h-3" /> {post.category}
        </span>

        <h1 className="font-display font-extrabold text-2xl sm:text-3xl lg:text-4xl leading-tight mb-3"
          style={{ color: 'var(--bm-heading, #FFFFFF)' }}
        >
          {post.title}
        </h1>

        {post.subtitle && (
          <p className="text-sm sm:text-base leading-relaxed mb-4" style={{ color: 'var(--bm-secondary-text, #A0A0A0)' }}>
            {post.subtitle}
          </p>
        )}

        {/* Author + meta row */}
        <div className="flex flex-wrap items-center gap-4 pt-4 border-t" style={{ borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}>
          <div className="flex items-center gap-2.5">
            {post.authorAvatar ? (
              <img src={post.authorAvatar} alt={post.authorName} className="w-9 h-9 rounded-full object-cover border" style={{ borderColor: 'var(--bm-border, #6B3E00)' }} />
            ) : (
              <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.15)' : 'rgba(226,170,0,0.2)', color: 'var(--bm-primary, #E2AA00)' }}>
                <User className="w-4 h-4" />
              </div>
            )}
            <div>
              <span className="font-bold text-sm block" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>{post.authorName}</span>
              <span className="text-xs" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>{post.authorRole}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs ml-auto" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>
            {publishedDate && <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {publishedDate}</span>}
            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {post.readingTime}</span>
            <button onClick={handleShare} className="flex items-center gap-1 hover:opacity-70 transition">
              <Share2 className="w-3 h-3" /> Share
            </button>
          </div>
        </div>
      </motion.div>

      {/* Article body */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.2 }}
        className="mb-16"
      >
        {renderContent(post.content)}
      </motion.div>

      {/* Tags */}
      {post.tags && post.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-12 pt-6 border-t" style={{ borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}>
          {post.tags.map((tag, i) => (
            <span key={i} className="px-3 py-1 rounded-lg text-[11px] font-medium"
              style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)', color: 'var(--bm-secondary-text, #8A8A8A)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}` }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Related Articles */}
      {relatedPosts.length > 0 && (
        <div className="mb-16">
          <h3 className="font-display font-bold text-lg mb-6" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>Related Articles</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {relatedPosts.map(rp => (
              <div key={rp.id}
                onClick={() => { navigate(`/blog/${rp.slug}`); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                className={`rounded-2xl overflow-hidden cursor-pointer group transition-all ${
                  isDark ? 'bg-[#121212]/90 border border-white/10 hover:border-[#E2AA00]/30' : 'bg-white border border-[#8C5800]/15 shadow-sm hover:shadow-md'
                }`}
              >
                {rp.coverImage && (
                  <div className="relative h-40 overflow-hidden bg-black/50 flex items-center justify-center">
                    <img src={getOptimizedImageUrl(rp.coverImage, 'mobile')} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover filter blur-lg opacity-35 scale-110 select-none pointer-events-none" />
                    <img src={getOptimizedImageUrl(rp.coverImage, 'mobile')} alt={rp.title} loading="lazy" decoding="async" className="relative z-10 w-full h-full object-contain p-1.5 transition-transform duration-500 group-hover:scale-105" />
                  </div>
                )}
                <div className="p-4">
                  <h4 className="font-display font-bold text-sm leading-snug line-clamp-2 mb-1 group-hover:underline underline-offset-2"
                    style={{ color: 'var(--bm-heading, #FFFFFF)' }}
                  >
                    {rp.title}
                  </h4>
                  <span className="text-[11px]" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>{rp.readingTime}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className={`p-6 sm:p-8 rounded-2xl text-center ${isDark ? 'bg-[#121212]/90 border border-white/10' : 'bg-white border border-[#8C5800]/15 shadow-sm'}`}>
        <span className="text-xs font-mono uppercase tracking-widest font-bold block mb-2" style={{ color: 'var(--bm-primary, #E2AA00)' }}>
          Ready to Bring Your Brand to Life?
        </span>
        <h4 className="font-display font-bold text-lg sm:text-xl mb-4" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>
          Let's discuss your next creative project.
        </h4>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button onClick={() => { navigate('/contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all active:scale-95 flex items-center gap-2"
            style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
          >
            Get in Touch <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => { navigate('/services'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all border flex items-center gap-2"
            style={{ borderColor: 'var(--bm-border, rgba(226,170,0,0.4))', color: 'var(--bm-heading, #FFFFFF)', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
          >
            Explore Services
          </button>
        </div>
      </div>
    </div>
  );
}
