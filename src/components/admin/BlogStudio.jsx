import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Search,
  ExternalLink,
  Eye,
  EyeOff,
  Clock,
  Sparkles,
  Upload,
  Save,
  X,
  FileText,
  Tag,
  Calendar,
  Layers,
  Globe,
  Share2
} from 'lucide-react';
import { contentService, DEFAULT_BLOG_CATEGORIES } from '../../services/contentService';
import { useProjects } from '../../context/ProjectContext';
import { compressImage } from '../../utils/imageCompressor';

export default function BlogStudio({ navigate }) {
  const { showToast } = useProjects();
  const [content, setContent] = useState(() => contentService.getAllContent());
  const [posts, setPosts] = useState(content.blogPosts || []);
  const [categories, setCategories] = useState(content.blogCategories || DEFAULT_BLOG_CATEGORIES);

  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('All');
  const [editingPost, setEditingPost] = useState(null);
  const [editorTab, setEditorTab] = useState('write'); // 'write' | 'preview'
  const [isUploading, setIsUploading] = useState(false);

  const publishedCount = posts.filter(p => p.isPublished).length;
  const draftCount = posts.filter(p => !p.isPublished).length;

  const handleSaveAll = () => {
    const updated = {
      ...content,
      blogPosts: posts,
      blogCategories: categories
    };
    contentService.saveAllContent(updated);
    setContent(updated);
    showToast('The Creative Journal articles saved successfully!', 'gold');
  };

  const handleOpenEditor = (post = null) => {
    if (post) {
      setEditingPost({ ...post });
    } else {
      setEditingPost({
        id: `post-${Date.now()}`,
        slug: `new-article-${Date.now().toString().slice(-4)}`,
        title: '',
        subtitle: '',
        excerpt: '',
        content: `## Introduction\n\nWrite your thoughts here...\n\n### Key Takeaway\n\n- Point 1\n- Point 2`,
        coverImage: '/assets/projects/zenia.jpeg',
        category: 'Graphic Design',
        tags: ['Creative Design', 'BM Graphix'],
        authorName: 'Brian Mulilu',
        authorRole: 'Founder & Lead Creative Director',
        authorAvatar: '/assets/brian-mulilu.jpg',
        readingTime: '4 min read',
        isPublished: true,
        isFeatured: false,
        viewsCount: 0,
        seoTitle: '',
        seoDescription: '',
        publishedAt: new Date().toISOString()
      });
    }
    setEditorTab('write');
  };

  const handleTitleChange = (val) => {
    const updated = { ...editingPost, title: val };
    // Auto-generate slug if it's a new post or matches previous slug pattern
    if (!editingPost.id.startsWith('blog-') || editingPost.slug.startsWith('new-article-')) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
      if (generatedSlug) updated.slug = generatedSlug;
    }
    setEditingPost(updated);
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const compressed = await compressImage(file, { maxWidth: 1400, maxHeight: 900, quality: 0.85 });
      setEditingPost({ ...editingPost, coverImage: compressed });
      showToast('Article cover image compressed and attached', 'gold');
    } catch (err) {
      showToast('Could not process cover image', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSaveEditor = () => {
    if (!editingPost.title.trim()) {
      showToast('Article Title is required', 'error');
      return;
    }
    if (!editingPost.slug.trim()) {
      showToast('Article URL Slug is required', 'error');
      return;
    }
    // Calculate reading time roughly: 200 words per minute
    const words = (editingPost.content || '').split(/\s+/).length;
    const mins = Math.max(1, Math.round(words / 180));
    const finalPost = {
      ...editingPost,
      readingTime: `${mins} min read`,
      seoTitle: editingPost.seoTitle || editingPost.title,
      seoDescription: editingPost.seoDescription || editingPost.excerpt
    };

    let updated;
    const exists = posts.some(p => p.id === finalPost.id);
    if (exists) {
      updated = posts.map(p => p.id === finalPost.id ? finalPost : p);
    } else {
      updated = [finalPost, ...posts];
    }
    setPosts(updated);
    setEditingPost(null);
    showToast('Article draft applied. Remember to click "Save All Changes" to persist.', 'gold');
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this article permanently?')) {
      const updated = posts.filter(p => p.id !== id);
      setPosts(updated);
    }
  };

  const handleTogglePublish = (id) => {
    const updated = posts.map(p => p.id === id ? { ...p, isPublished: !p.isPublished } : p);
    setPosts(updated);
  };

  const filteredPosts = posts.filter(p => {
    const matchCat = selectedCat === 'All' || p.category === selectedCat;
    const matchSearch =
      (p.title || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.excerpt || '').toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-white/10 bg-[#121212]/90">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#E2AA00]/15 text-[#F5D77A] border border-[#E2AA00]/30 mb-2">
            <BookOpen className="w-3.5 h-3.5 text-[#E2AA00]" />
            <span>THE CREATIVE JOURNAL • Ideas. Creativity. Inspiration.</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
            Editorial Blog Manager
          </h2>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1">
            Write thought-leadership essays, design case studies, tutorials, and trend analyses with clean readable URLs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleOpenEditor()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#E2AA00]" />
            <span>Write Article</span>
          </button>

          <button
            onClick={handleSaveAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-[#E2AA00] via-[#FECD00] to-[#E2AA00] text-black shadow-lg shadow-[#E2AA00]/25 hover:brightness-110 active:scale-95 transition"
          >
            <Save className="w-4 h-4" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl glass-card border border-white/10 bg-[#161616]/90">
          <span className="text-[11px] font-mono text-[#8A8A8A]">Total Articles</span>
          <p className="text-2xl font-display font-bold text-white mt-1">{posts.length}</p>
        </div>
        <div className="p-4 rounded-xl glass-card border border-white/10 bg-[#161616]/90">
          <span className="text-[11px] font-mono text-emerald-400">Published Live</span>
          <p className="text-2xl font-display font-bold text-emerald-300 mt-1">{publishedCount}</p>
        </div>
        <div className="p-4 rounded-xl glass-card border border-white/10 bg-[#161616]/90">
          <span className="text-[11px] font-mono text-amber-400">Drafts</span>
          <p className="text-2xl font-display font-bold text-[#F5D77A] mt-1">{draftCount}</p>
        </div>
        <div className="p-4 rounded-xl glass-card border border-white/10 bg-[#161616]/90">
          <span className="text-[11px] font-mono text-[#A0A0A0]">Active Categories</span>
          <p className="text-2xl font-display font-bold text-white mt-1">{categories.length}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none flex-1">
          {['All', ...categories].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCat(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCat === cat
                  ? 'bg-[#E2AA00] text-black font-bold shadow'
                  : 'bg-white/5 text-[#A0A0A0] hover:text-white border border-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64 flex-shrink-0">
          <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search articles..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-[#737373]"
          />
        </div>
      </div>

      {/* Articles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredPosts.map(post => (
          <div
            key={post.id}
            className="p-4 rounded-2xl glass-card border border-white/10 bg-[#141414]/90 flex flex-col justify-between hover:border-[#E2AA00]/40 transition group"
          >
            <div>
              {/* Cover Image Thumbnail */}
              <div className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-black/50 mb-3 border border-white/5">
                <img
                  src={post.coverImage || '/assets/projects/zenia.jpeg'}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-2 left-2 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-black/75 backdrop-blur-md text-[#F5D77A] border border-[#E2AA00]/30">
                  {post.category}
                </span>
                <span className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold ${post.isPublished ? 'bg-emerald-500 text-black' : 'bg-zinc-800 text-zinc-300'}`}>
                  {post.isPublished ? 'Published' : 'Draft'}
                </span>
              </div>

              {/* Title & Excerpt */}
              <h3 className="font-display font-bold text-base text-white line-clamp-2 leading-snug group-hover:text-[#F5D77A] transition-colors">
                {post.title}
              </h3>
              <p className="text-xs text-[#A0A0A0] mt-1.5 line-clamp-2 leading-relaxed">
                {post.excerpt}
              </p>

              {/* Meta */}
              <div className="mt-3 flex items-center gap-3 text-[11px] text-[#737373]">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#E2AA00]" />
                  <span>{post.readingTime}</span>
                </span>
                <span>•</span>
                <span className="truncate">/{post.slug}</span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleTogglePublish(post.id)}
                  className={`text-[11px] font-medium transition ${post.isPublished ? 'text-[#8A8A8A] hover:text-white' : 'text-emerald-400 font-bold'}`}
                >
                  {post.isPublished ? 'Unpublish' : 'Publish Live'}
                </button>
                {post.isFeatured && (
                  <span className="text-[10px] text-[#E2AA00] font-mono font-bold">
                    ★ Featured
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    if (navigate) navigate(`/blog/${post.slug}`);
                    else window.open(`/blog/${post.slug}`, '_blank');
                  }}
                  className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#F5D77A] hover:bg-white/5"
                  title="View Public Article"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleOpenEditor(post)}
                  className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#F5D77A] hover:bg-white/5"
                  title="Edit Article"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-red-400 hover:bg-white/5"
                  title="Delete Article"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredPosts.length === 0 && (
        <div className="p-12 text-center rounded-2xl glass-card border border-white/10 bg-[#141414]/90 text-[#8A8A8A]">
          <BookOpen className="w-8 h-8 text-[#E2AA00]/40 mx-auto mb-3" />
          <p className="text-sm">No articles found matching "{search}".</p>
        </div>
      )}

      {/* ============================================================
          DRAWER / MODAL: ARTICLE WRITER & SEO EDITOR
          ============================================================ */}
      <AnimatePresence>
        {editingPost && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-4xl p-6 rounded-2xl glass-card border border-white/10 bg-[#161616] text-white space-y-4 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div>
                  <h3 className="font-display font-bold text-lg text-white">
                    {editingPost.id ? 'Edit Journal Article' : 'Write New Article'}
                  </h3>
                  <p className="text-xs text-[#8A8A8A] font-mono mt-0.5">
                    URL: <span className="text-[#F5D77A]">/blog/{editingPost.slug || 'slug'}</span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button onClick={() => setEditingPost(null)} className="p-1 text-[#8A8A8A] hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Row 1: Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Article Title *</label>
                  <input
                    type="text"
                    value={editingPost.title}
                    placeholder="e.g. The Psychology of Gold in Luxury Branding"
                    onChange={e => handleTitleChange(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-sm font-bold text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Category</label>
                  <select
                    value={editingPost.category}
                    onChange={e => setEditingPost({ ...editingPost, category: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  >
                    {categories.map(c => (
                      <option key={c} value={c} className="bg-[#121212] text-white">{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: URL Slug & Subtitle */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">URL Slug (Unique Clean URL) *</label>
                  <input
                    type="text"
                    value={editingPost.slug}
                    placeholder="e.g. the-psychology-of-gold"
                    onChange={e => setEditingPost({ ...editingPost, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-[#F5D77A]"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Subtitle / Tagline</label>
                  <input
                    type="text"
                    value={editingPost.subtitle || ''}
                    placeholder="e.g. Decoding how color perception establishes prestige"
                    onChange={e => setEditingPost({ ...editingPost, subtitle: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              {/* Row 3: Cover Image */}
              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Cover Image</label>
                <div className="flex items-center gap-3 mt-1.5">
                  <div className="w-24 h-14 rounded-lg bg-black/40 border border-white/10 overflow-hidden flex-shrink-0 flex items-center justify-center">
                    <img src={editingPost.coverImage} alt="Cover" className="w-full h-full object-contain" />
                  </div>
                  <div className="flex-1 flex gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      id="coverUpload"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="coverUpload"
                      className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-white font-medium cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#E2AA00]" />
                      <span>{isUploading ? 'Compressing...' : 'Upload Image'}</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Or paste image URL"
                      value={editingPost.coverImage}
                      onChange={e => setEditingPost({ ...editingPost, coverImage: e.target.value })}
                      className="flex-1 p-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Row 4: Excerpt */}
              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Short Summary / Excerpt</label>
                <textarea
                  rows={2}
                  value={editingPost.excerpt}
                  placeholder="2-3 sentence overview that appears on cards and search previews..."
                  onChange={e => setEditingPost({ ...editingPost, excerpt: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              {/* Row 5: Content Editor with Write & Preview Tabs */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Article Body Content (Markdown supported)</label>
                  <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/5 border border-white/10">
                    <button
                      type="button"
                      onClick={() => setEditorTab('write')}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition ${editorTab === 'write' ? 'bg-[#E2AA00] text-black' : 'text-[#8A8A8A]'}`}
                    >
                      Write
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab('preview')}
                      className={`px-2.5 py-1 rounded text-[10px] font-bold transition ${editorTab === 'preview' ? 'bg-[#E2AA00] text-black' : 'text-[#8A8A8A]'}`}
                    >
                      Preview
                    </button>
                  </div>
                </div>

                {editorTab === 'write' ? (
                  <textarea
                    rows={10}
                    value={editingPost.content}
                    placeholder="# Headline\n\nParagraph text...\n\n## Subheading\n\n- Bullet item"
                    onChange={e => setEditingPost({ ...editingPost, content: e.target.value })}
                    className="w-full p-3.5 rounded-xl bg-[#0F0F0F] border border-white/10 text-xs font-mono text-[#E0E0E0] leading-relaxed"
                  />
                ) : (
                  <div className="p-4 rounded-xl bg-[#0F0F0F] border border-white/10 min-h-[220px] max-h-[350px] overflow-y-auto prose prose-invert prose-xs text-xs text-[#C5C5C5] leading-relaxed">
                    <div dangerouslySetInnerHTML={{ __html: (editingPost.content || '').replace(/\n/g, '<br/>') }} />
                  </div>
                )}
              </div>

              {/* Row 6: SEO Metadata Accordion */}
              <div className="p-3.5 rounded-xl bg-white/5 border border-white/5 space-y-2.5">
                <span className="text-[11px] font-mono text-[#F5D77A] font-bold flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-[#E2AA00]" />
                  <span>Search Engine Optimization (SEO Metadata)</span>
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-[#8A8A8A]">Meta Title</label>
                    <input
                      type="text"
                      value={editingPost.seoTitle || ''}
                      placeholder={editingPost.title || 'SEO Title'}
                      onChange={e => setEditingPost({ ...editingPost, seoTitle: e.target.value })}
                      className="w-full mt-1 p-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-[#8A8A8A]">Meta Description</label>
                    <input
                      type="text"
                      value={editingPost.seoDescription || ''}
                      placeholder={editingPost.excerpt || 'Meta Description'}
                      onChange={e => setEditingPost({ ...editingPost, seoDescription: e.target.value })}
                      className="w-full mt-1 p-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Row 7: Toggles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="postPublished"
                    checked={editingPost.isPublished}
                    onChange={e => setEditingPost({ ...editingPost, isPublished: e.target.checked })}
                    className="w-4 h-4 rounded text-[#E2AA00] focus:ring-0"
                  />
                  <label htmlFor="postPublished" className="text-xs text-white cursor-pointer font-medium">
                    Published Live to Readers
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="postFeatured"
                    checked={editingPost.isFeatured}
                    onChange={e => setEditingPost({ ...editingPost, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-[#E2AA00] focus:ring-0"
                  />
                  <label htmlFor="postFeatured" className="text-xs text-white cursor-pointer font-medium">
                    Feature on Blog Hero Banner
                  </label>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingPost(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A0A0A0] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveEditor}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#E2AA00] text-black"
                >
                  Apply Article
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
