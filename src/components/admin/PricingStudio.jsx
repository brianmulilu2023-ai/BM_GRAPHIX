import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Tag,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Save,
  DollarSign,
  Sparkles,
  Layers,
  Clock,
  RotateCcw,
  CheckCircle2,
  Eye,
  EyeOff
} from 'lucide-react';
import { contentService } from '../../services/contentService';
import { useProjects } from '../../context/ProjectContext';

const PRICING_CATEGORIES = [
  'Social Media Design',
  'Logo Design and Branding',
  'Posters and Flyers',
  'Banners and Billboards',
  'Business Stationery',
  'Motion Graphics',
  'Custom Design Packages'
];

export default function PricingStudio() {
  const { showToast } = useProjects();
  const [content, setContent] = useState(() => contentService.getAllContent());
  const [packages, setPackages] = useState(content.pricingPackages || []);

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingPackage, setEditingPackage] = useState(null);
  const [inclusionInput, setInclusionInput] = useState('');

  const handleSaveAll = () => {
    const updated = {
      ...content,
      pricingPackages: packages
    };
    contentService.saveAllContent(updated);
    setContent(updated);
    showToast('Pricing packages saved successfully!', 'gold');
  };

  const handleOpenModal = (pkg = null) => {
    if (pkg) {
      setEditingPackage({ ...pkg });
    } else {
      setEditingPackage({
        id: `pkg-${Date.now()}`,
        name: '',
        category: selectedCategory !== 'All' ? selectedCategory : 'Posters and Flyers',
        price: 15000,
        currency: 'KES',
        billingType: 'one-time',
        description: '',
        includedServices: ['Master High-Resolution Artwork', 'Commercial Usage License'],
        revisionsCount: '3 Revision Rounds',
        deliveryTimeframe: '3-4 Business Days',
        isFeatured: false,
        isAvailable: true,
        displayOrder: packages.length + 1
      });
    }
    setInclusionInput('');
  };

  const handleSaveModal = () => {
    if (!editingPackage.name.trim()) {
      showToast('Package Name is required', 'error');
      return;
    }
    let updated;
    const exists = packages.some(p => p.id === editingPackage.id);
    if (exists) {
      updated = packages.map(p => p.id === editingPackage.id ? editingPackage : p);
    } else {
      updated = [...packages, editingPackage];
    }
    setPackages(updated);
    setEditingPackage(null);
    showToast('Package applied to draft. Click "Save All Changes" to persist.', 'gold');
  };

  const handleDelete = (id) => {
    if (window.confirm('Delete this pricing package?')) {
      const updated = packages.filter(p => p.id !== id);
      setPackages(updated);
    }
  };

  const handleToggleAvailable = (id) => {
    const updated = packages.map(p => p.id === id ? { ...p, isAvailable: !p.isAvailable } : p);
    setPackages(updated);
  };

  const handleAddInclusion = () => {
    if (!inclusionInput.trim()) return;
    const curr = editingPackage.includedServices || [];
    setEditingPackage({ ...editingPackage, includedServices: [...curr, inclusionInput.trim()] });
    setInclusionInput('');
  };

  const handleRemoveInclusion = (idx) => {
    const curr = [...(editingPackage.includedServices || [])];
    curr.splice(idx, 1);
    setEditingPackage({ ...editingPackage, includedServices: curr });
  };

  const filteredPackages = packages.filter(p => {
    if (selectedCategory === 'All') return true;
    return p.category === selectedCategory;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner & Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-white/10 bg-[#121212]/90">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#E2AA00]/15 text-[#F5D77A] border border-[#E2AA00]/30 mb-2">
            <Tag className="w-3.5 h-3.5 text-[#E2AA00]" />
            <span>Commercial Rates & Service Tiers</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
            Pricing Packages Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1">
            Configure transparent rates, deliverable checklists, revision allowances, and "Request a Quote" packages.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleOpenModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-white/10 hover:bg-white/20 text-white transition active:scale-95"
          >
            <Plus className="w-4 h-4 text-[#E2AA00]" />
            <span>New Package</span>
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

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {['All', ...PRICING_CATEGORIES].map(cat => {
          const count = cat === 'All' ? packages.length : packages.filter(p => p.category === cat).length;
          return (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                selectedCategory === cat
                  ? 'bg-[#E2AA00] text-black font-bold shadow'
                  : 'bg-white/5 text-[#A0A0A0] hover:text-white hover:bg-white/10 border border-white/5'
              }`}
            >
              {cat} ({count})
            </button>
          );
        })}
      </div>

      {/* Packages Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPackages.map(pkg => (
          <div
            key={pkg.id}
            className={`p-6 rounded-2xl glass-card border flex flex-col justify-between transition ${
              pkg.isFeatured
                ? 'border-[#E2AA00]/60 bg-gradient-to-b from-[#E2AA00]/10 via-[#141414] to-[#101010] shadow-lg shadow-[#E2AA00]/10'
                : 'border-white/10 bg-[#141414]/90'
            }`}
          >
            <div>
              {/* Header Badges */}
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-white/5 border border-white/5 text-[#F5D77A]">
                  {pkg.category}
                </span>

                <div className="flex items-center gap-1">
                  {pkg.isFeatured && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E2AA00] text-black">
                      Popular
                    </span>
                  )}
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full ${pkg.isAvailable ? 'text-emerald-400 bg-emerald-500/15' : 'text-zinc-500 bg-zinc-800'}`}>
                    {pkg.isAvailable ? 'Available' : 'Paused'}
                  </span>
                </div>
              </div>

              {/* Title & Price */}
              <h3 className="font-display font-bold text-lg text-white">
                {pkg.name}
              </h3>
              <p className="text-xs text-[#A0A0A0] mt-1 line-clamp-2">
                {pkg.description}
              </p>

              <div className="mt-4 pb-4 border-b border-white/10 flex items-baseline gap-1.5">
                {pkg.price !== null && pkg.price !== undefined ? (
                  <>
                    <span className="text-xs font-mono font-bold text-[#E2AA00]">{pkg.currency || 'KES'}</span>
                    <span className="text-3xl font-display font-extrabold text-white tracking-tight">
                      {Number(pkg.price).toLocaleString()}
                    </span>
                    <span className="text-[11px] text-[#8A8A8A]">/ {pkg.billingType}</span>
                  </>
                ) : (
                  <span className="text-xl font-display font-bold text-[#F5D77A]">
                    Request a Quote
                  </span>
                )}
              </div>

              {/* Inclusions */}
              <div className="mt-4 space-y-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#737373]">
                  Included Deliverables
                </span>
                <ul className="space-y-1.5">
                  {(pkg.includedServices || []).slice(0, 4).map((inc, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[#C5C5C5]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E2AA00] flex-shrink-0 mt-0.5" />
                      <span>{inc}</span>
                    </li>
                  ))}
                  {(pkg.includedServices || []).length > 4 && (
                    <li className="text-[11px] text-[#8A8A8A] pl-5">
                      +{(pkg.includedServices || []).length - 4} more deliverables
                    </li>
                  )}
                </ul>
              </div>

              {/* Meta info */}
              <div className="mt-4 pt-3 border-t border-white/5 grid grid-cols-2 gap-2 text-[11px] text-[#A0A0A0]">
                <div>
                  <span className="text-[#737373] block text-[10px]">Turnaround:</span>
                  <strong className="text-white">{pkg.deliveryTimeframe}</strong>
                </div>
                <div>
                  <span className="text-[#737373] block text-[10px]">Revisions:</span>
                  <strong className="text-white">{pkg.revisionsCount}</strong>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="mt-6 pt-3 border-t border-white/5 flex items-center justify-between">
              <button
                onClick={() => handleToggleAvailable(pkg.id)}
                className={`text-[11px] font-medium transition ${pkg.isAvailable ? 'text-[#8A8A8A] hover:text-white' : 'text-emerald-400 font-bold'}`}
              >
                {pkg.isAvailable ? 'Pause Package' : 'Enable Package'}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => handleOpenModal(pkg)}
                  className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#F5D77A] hover:bg-white/5"
                  title="Edit Package"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(pkg.id)}
                  className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-red-400 hover:bg-white/5"
                  title="Delete Package"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* ============================================================
          MODAL: EDIT / CREATE PACKAGE
          ============================================================ */}
      <AnimatePresence>
        {editingPackage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl p-6 rounded-2xl glass-card border border-white/10 bg-[#161616] text-white space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="font-display font-bold text-lg text-white">
                  {editingPackage.id ? 'Edit Pricing Package' : 'New Pricing Package'}
                </h3>
                <button onClick={() => setEditingPackage(null)} className="p-1 text-[#8A8A8A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Category *</label>
                <select
                  value={editingPackage.category}
                  onChange={e => setEditingPackage({ ...editingPackage, category: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                >
                  {PRICING_CATEGORIES.map(c => (
                    <option key={c} value={c} className="bg-[#121212] text-white">{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Package Name *</label>
                <input
                  type="text"
                  value={editingPackage.name}
                  placeholder="e.g. Concert & Tour Key Art Suite"
                  onChange={e => setEditingPackage({ ...editingPackage, name: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Price (Blank for Quote)</label>
                  <input
                    type="number"
                    value={editingPackage.price === null || editingPackage.price === undefined ? '' : editingPackage.price}
                    placeholder="e.g. 25000"
                    onChange={e => setEditingPackage({ ...editingPackage, price: e.target.value === '' ? null : Number(e.target.value) })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Currency</label>
                  <input
                    type="text"
                    value={editingPackage.currency || 'KES'}
                    placeholder="KES"
                    onChange={e => setEditingPackage({ ...editingPackage, currency: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Billing Model</label>
                  <select
                    value={editingPackage.billingType || 'one-time'}
                    onChange={e => setEditingPackage({ ...editingPackage, billingType: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  >
                    <option value="one-time" className="bg-[#121212]">One-time</option>
                    <option value="per-month" className="bg-[#121212]">Per month</option>
                    <option value="per-project" className="bg-[#121212]">Per project</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Short Description</label>
                <textarea
                  rows={2}
                  value={editingPackage.description || ''}
                  placeholder="Who is this package for and what problem does it solve?"
                  onChange={e => setEditingPackage({ ...editingPackage, description: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              {/* Inclusions tags */}
              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Deliverable Features Checklist</label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="text"
                    value={inclusionInput}
                    placeholder="e.g. Print-Ready 300 DPI PDF with Bleed"
                    onChange={e => setInclusionInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddInclusion(); } }}
                    className="flex-1 p-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddInclusion}
                    className="px-3 py-2 rounded-xl bg-[#E2AA00] text-black font-bold text-xs"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(editingPackage.includedServices || []).map((inc, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 text-xs text-white"
                    >
                      <span>{inc}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveInclusion(i)}
                        className="text-[#8A8A8A] hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Turnaround Delivery Time</label>
                  <input
                    type="text"
                    value={editingPackage.deliveryTimeframe || ''}
                    placeholder="e.g. 3-5 Business Days"
                    onChange={e => setEditingPackage({ ...editingPackage, deliveryTimeframe: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Revisions Allowance</label>
                  <input
                    type="text"
                    value={editingPackage.revisionsCount || ''}
                    placeholder="e.g. 3 Revision Rounds"
                    onChange={e => setEditingPackage({ ...editingPackage, revisionsCount: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="pkgFeatured"
                    checked={editingPackage.isFeatured}
                    onChange={e => setEditingPackage({ ...editingPackage, isFeatured: e.target.checked })}
                    className="w-4 h-4 rounded text-[#E2AA00] focus:ring-0"
                  />
                  <label htmlFor="pkgFeatured" className="text-xs text-white cursor-pointer">
                    Highlight as "Popular / Best Value"
                  </label>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="pkgAvailable"
                    checked={editingPackage.isAvailable}
                    onChange={e => setEditingPackage({ ...editingPackage, isAvailable: e.target.checked })}
                    className="w-4 h-4 rounded text-[#E2AA00] focus:ring-0"
                  />
                  <label htmlFor="pkgAvailable" className="text-xs text-white cursor-pointer">
                    Available for Booking
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingPackage(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A0A0A0] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveModal}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#E2AA00] text-black"
                >
                  Apply Package
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
