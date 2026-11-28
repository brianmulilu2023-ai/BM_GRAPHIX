import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Quote,
  Plus,
  Trash2,
  Edit3,
  Star,
  CheckCircle2,
  Clock,
  Save,
  X,
  Upload,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Eye,
  EyeOff
} from 'lucide-react';
import { contentService } from '../../services/contentService';
import { useProjects } from '../../context/ProjectContext';
import { compressImage } from '../../utils/imageCompressor';

export default function TestimonialsStudio() {
  const { showToast } = useProjects();
  const [content, setContent] = useState(() => contentService.getAllContent());
  const [testimonials, setTestimonials] = useState(content.testimonials || []);

  const [filter, setFilter] = useState('all'); // 'all' | 'approved' | 'pending' | 'featured'
  const [editingItem, setEditingItem] = useState(null);
  const [isUploading, setIsUploading] = useState(false);

  const pendingCount = testimonials.filter(t => !t.isApproved).length;
  const approvedCount = testimonials.filter(t => t.isApproved).length;
  const featuredCount = testimonials.filter(t => t.isApproved && t.isFeatured).length;

  const handleSaveAll = () => {
    const updated = {
      ...content,
      testimonials
    };
    contentService.saveAllContent(updated);
    setContent(updated);
    showToast('Testimonials updated and saved successfully!', 'gold');
  };

  const handleOpenModal = (item = null) => {
    if (item) {
      setEditingItem({ ...item });
    } else {
      setEditingItem({
        id: `test-${Date.now()}`,
        clientName: '',
        clientRole: '',
        company: '',
        avatarUrl: '',
        serviceReceived: 'Graphic Design & Key Visuals',
        content: '',
        rating: 5,
        isFeatured: false,
        isApproved: true,
        displayOrder: testimonials.length + 1,
        submittedAt: new Date().toISOString()
      });
    }
  };

  const handleSaveModal = () => {
    if (!editingItem.clientName.trim() || !editingItem.content.trim()) {
      showToast('Client Name and Feedback Content are required', 'error');
      return;
    }
    let updated;
    const exists = testimonials.some(t => t.id === editingItem.id);
    if (exists) {
      updated = testimonials.map(t => t.id === editingItem.id ? editingItem : t);
    } else {
      updated = [editingItem, ...testimonials];
    }
    setTestimonials(updated);
    setEditingItem(null);
    showToast('Testimonial applied. Remember to click "Save All Changes" to persist.', 'gold');
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this testimonial permanently?')) {
      const updated = testimonials.filter(t => t.id !== id);
      setTestimonials(updated);
    }
  };

  const handleToggleApproved = (id) => {
    const updated = testimonials.map(t => t.id === id ? { ...t, isApproved: !t.isApproved } : t);
    setTestimonials(updated);
  };

  const handleToggleFeatured = (id) => {
    const updated = testimonials.map(t => t.id === id ? { ...t, isFeatured: !t.isFeatured } : t);
    setTestimonials(updated);
  };

  const handleAvatarFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const compressed = await compressImage(file, { maxWidth: 300, maxHeight: 300, quality: 0.85 });
      setEditingItem({ ...editingItem, avatarUrl: compressed });
      showToast('Client avatar compressed and loaded', 'gold');
    } catch (err) {
      showToast('Could not process avatar image', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const filteredItems = testimonials.filter(t => {
    if (filter === 'approved') return t.isApproved;
    if (filter === 'pending') return !t.isApproved;
    if (filter === 'featured') return t.isApproved && t.isFeatured;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-white/10 bg-[#121212]/90">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#E2AA00]/15 text-[#F5D77A] border border-[#E2AA00]/30 mb-2">
            <Quote className="w-3.5 h-3.5 text-[#E2AA00]" />
            <span>Reputation & Client Reviews</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
            Testimonials Manager
          </h2>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1">
            Review incoming feedback, verify authenticity, feature standout quotes, and moderate public visibility.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleOpenModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#E2AA00]" />
            <span>Add Review</span>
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
          <span className="text-[11px] font-mono text-[#8A8A8A]">Total Reviews</span>
          <p className="text-2xl font-display font-bold text-white mt-1">{testimonials.length}</p>
        </div>
        <div className="p-4 rounded-xl glass-card border border-white/10 bg-[#161616]/90">
          <span className="text-[11px] font-mono text-emerald-400">Published Active</span>
          <p className="text-2xl font-display font-bold text-emerald-300 mt-1">{approvedCount}</p>
        </div>
        <div className="p-4 rounded-xl glass-card border border-white/10 bg-[#161616]/90">
          <span className="text-[11px] font-mono text-amber-400">Featured On Site</span>
          <p className="text-2xl font-display font-bold text-[#F5D77A] mt-1">{featuredCount}</p>
        </div>
        <div className="p-4 rounded-xl glass-card border border-white/10 bg-[#161616]/90">
          <span className="text-[11px] font-mono text-orange-400">Pending Review</span>
          <p className="text-2xl font-display font-bold text-orange-300 mt-1">{pendingCount}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10 max-w-lg">
        {[
          { id: 'all', label: `All (${testimonials.length})` },
          { id: 'approved', label: `Published (${approvedCount})` },
          { id: 'featured', label: `Featured (${featuredCount})` },
          { id: 'pending', label: `Pending (${pendingCount})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition ${
              filter === tab.id
                ? 'bg-[#E2AA00] text-black font-bold shadow'
                : 'text-[#A0A0A0] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Testimonials Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredItems.map(item => (
          <div
            key={item.id}
            className={`p-5 rounded-2xl glass-card border flex flex-col justify-between transition ${
              item.isApproved
                ? item.isFeatured
                  ? 'border-[#E2AA00]/50 bg-gradient-to-b from-[#E2AA00]/10 to-[#121212]'
                  : 'border-white/10 bg-[#141414]/90'
                : 'border-orange-500/40 bg-orange-950/15'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10 border border-white/10 overflow-hidden flex items-center justify-center flex-shrink-0">
                    {item.avatarUrl ? (
                      <img src={item.avatarUrl} alt={item.clientName} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-xs font-bold font-display text-[#E2AA00]">
                        {item.clientName.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-sm text-white leading-tight">
                      {item.clientName}
                    </h4>
                    <p className="text-[11px] text-[#A0A0A0]">
                      {item.clientRole}{item.company ? ` • ${item.company}` : ''}
                    </p>
                  </div>
                </div>

                {/* Rating stars */}
                <div className="flex items-center gap-0.5 text-[#E2AA00]">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < (item.rating || 5) ? 'fill-[#E2AA00]' : 'text-zinc-600'}`}
                    />
                  ))}
                </div>
              </div>

              {/* Service badge */}
              <div className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-white/5 border border-white/5 text-[#F5D77A] mb-2.5">
                {item.serviceReceived || 'Graphic Design'}
              </div>

              {/* Quote */}
              <p className="text-xs text-[#C5C5C5] italic leading-relaxed line-clamp-4">
                "{item.content}"
              </p>
            </div>

            {/* Bottom Actions */}
            <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleToggleApproved(item.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                    item.isApproved
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                  }`}
                  title={item.isApproved ? 'Click to unpublish' : 'Click to approve'}
                >
                  {item.isApproved ? 'Approved' : 'Pending'}
                </button>

                <button
                  onClick={() => handleToggleFeatured(item.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-semibold transition ${
                    item.isFeatured
                      ? 'bg-[#E2AA00]/25 text-[#F5D77A] border border-[#E2AA00]/40'
                      : 'bg-white/5 text-[#8A8A8A]'
                  }`}
                  title="Toggle homepage featured status"
                >
                  {item.isFeatured ? '★ Featured' : 'Normal'}
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenModal(item)}
                  className="p-1.5 text-[#8A8A8A] hover:text-[#F5D77A]"
                  title="Edit Testimonial"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="p-1.5 text-[#8A8A8A] hover:text-red-400"
                  title="Delete Testimonial"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <div className="p-12 text-center rounded-2xl glass-card border border-white/10 bg-[#141414]/90 text-[#8A8A8A]">
          <Quote className="w-8 h-8 text-[#E2AA00]/40 mx-auto mb-3" />
          <p className="text-sm">No testimonials match the active filter.</p>
        </div>
      )}

      {/* ============================================================
          MODAL: EDIT / CREATE TESTIMONIAL
          ============================================================ */}
      <AnimatePresence>
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl p-6 rounded-2xl glass-card border border-white/10 bg-[#161616] text-white space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="font-display font-bold text-lg text-white">
                  {editingItem.id ? 'Edit Testimonial' : 'Add Client Review'}
                </h3>
                <button onClick={() => setEditingItem(null)} className="p-1 text-[#8A8A8A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Client Full Name *</label>
                  <input
                    type="text"
                    value={editingItem.clientName}
                    placeholder="e.g. Kevin Mwangi"
                    onChange={e => setEditingItem({ ...editingItem, clientName: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Role / Title</label>
                  <input
                    type="text"
                    value={editingItem.clientRole}
                    placeholder="e.g. Creative Director"
                    onChange={e => setEditingItem({ ...editingItem, clientRole: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Company / Organization</label>
                  <input
                    type="text"
                    value={editingItem.company}
                    placeholder="e.g. Royal Media Services / Aura"
                    onChange={e => setEditingItem({ ...editingItem, company: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Service Provided</label>
                  <input
                    type="text"
                    value={editingItem.serviceReceived}
                    placeholder="e.g. Concert Key Art"
                    onChange={e => setEditingItem({ ...editingItem, serviceReceived: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              {/* Avatar Upload */}
              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Client Photo / Avatar</label>
                <div className="flex items-center gap-3 mt-1.5">
                  <div className="w-12 h-12 rounded-full bg-white/10 border border-white/10 overflow-hidden flex items-center justify-center flex-shrink-0">
                    {editingItem.avatarUrl ? (
                      <img src={editingItem.avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <Upload className="w-4 h-4 text-[#8A8A8A]" />
                    )}
                  </div>
                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/*"
                      id="avatarUpload"
                      onChange={handleAvatarFile}
                      className="hidden"
                    />
                    <label
                      htmlFor="avatarUpload"
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-white font-medium cursor-pointer"
                    >
                      <Upload className="w-3.5 h-3.5 text-[#E2AA00]" />
                      <span>{isUploading ? 'Compressing...' : 'Upload Avatar'}</span>
                    </label>
                    <input
                      type="text"
                      placeholder="Or paste image URL"
                      value={editingItem.avatarUrl}
                      onChange={e => setEditingItem({ ...editingItem, avatarUrl: e.target.value })}
                      className="w-full mt-1.5 p-2 rounded-xl bg-white/5 border border-white/10 text-[11px] text-white"
                    />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Testimonial Feedback *</label>
                <textarea
                  rows={4}
                  value={editingItem.content}
                  placeholder="Paste or write the client's quote..."
                  onChange={e => setEditingItem({ ...editingItem, content: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white leading-relaxed"
                />
              </div>

              {/* Rating selection */}
              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Star Rating (1 - 5)</label>
                <div className="flex items-center gap-2 mt-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setEditingItem({ ...editingItem, rating: star })}
                      className={`p-1.5 rounded-lg transition ${
                        (editingItem.rating || 5) >= star ? 'text-[#E2AA00]' : 'text-zinc-600'
                      }`}
                    >
                      <Star className="w-5 h-5 fill-current" />
                    </button>
                  ))}
                  <span className="text-xs text-[#A0A0A0] ml-2">
                    {editingItem.rating || 5} of 5 Stars
                  </span>
                </div>
              </div>

              {/* Toggles */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="approvedToggle"
                    checked={editingItem.isApproved}
                    onChange={e => setEditingItem({ ...editingItem, isApproved: e.target.checked })}
                    className="w-4 h-4 rounded text-[#E2AA00] focus:ring-0"
                  />
                  <label htmlFor="approvedToggle" className="text-xs text-white cursor-pointer">
                    Approved for Public Viewing
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="featuredToggle"
                    checked={editingItem.isFeatured}
                    onChange={e => setEditingItem({ ...editingItem, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-[#E2AA00] focus:ring-0"
                  />
                  <label htmlFor="featuredToggle" className="text-xs text-white cursor-pointer">
                    Feature on Homepage & Top Strip
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A0A0A0] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveModal}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#E2AA00] text-black"
                >
                  Apply Review
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
