import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Milestone,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Compass,
  Search,
  Lightbulb,
  Layers,
  SlidersHorizontal,
  CheckCircle2,
  HelpCircle,
  ShieldCheck,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Save
} from 'lucide-react';
import { contentService } from '../../services/contentService';
import { useProjects } from '../../context/ProjectContext';

const ICON_MAP = {
  Compass,
  Search,
  Lightbulb,
  Layers,
  SlidersHorizontal,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Milestone
};

export default function ProcessStudio() {
  const { showToast } = useProjects();
  const [content, setContent] = useState(() => contentService.getAllContent());
  const [stages, setStages] = useState(content.processStages || []);
  const [principles, setPrinciples] = useState(content.creativePrinciples || []);
  const [faqs, setFaqs] = useState(content.processFaqs || []);

  const [activeSubTab, setActiveSubTab] = useState('stages'); // 'stages' | 'principles' | 'faqs'

  // Modal states
  const [editingStage, setEditingStage] = useState(null);
  const [editingPrinciple, setEditingPrinciple] = useState(null);
  const [editingFaq, setEditingFaq] = useState(null);

  // Deliverable tag input for stage modal
  const [tagInput, setTagInput] = useState('');

  const handleSaveAll = () => {
    const updated = {
      ...content,
      processStages: stages,
      creativePrinciples: principles,
      processFaqs: faqs
    };
    contentService.saveAllContent(updated);
    setContent(updated);
    showToast('Process stages, principles & FAQs saved successfully!', 'gold');
  };

  // --- STAGE ACTIONS ---
  const handleOpenStageModal = (stage = null) => {
    if (stage) {
      setEditingStage({ ...stage });
    } else {
      setEditingStage({
        id: `step-${Date.now()}`,
        stageNumber: stages.length + 1,
        title: '',
        tagline: '',
        description: '',
        deliverables: [],
        icon: 'Sparkles',
        estimatedTime: 'Day 1 — 3',
        displayOrder: stages.length + 1,
        isActive: true
      });
    }
    setTagInput('');
  };

  const handleSaveStageModal = () => {
    if (!editingStage.title.trim()) {
      showToast('Stage title is required', 'error');
      return;
    }
    let updated;
    const exists = stages.some(s => s.id === editingStage.id);
    if (exists) {
      updated = stages.map(s => s.id === editingStage.id ? editingStage : s);
    } else {
      updated = [...stages, editingStage];
    }
    setStages(updated);
    setEditingStage(null);
    showToast('Stage updated in draft. Click "Save All Changes" to persist.', 'gold');
  };

  const handleDeleteStage = (id) => {
    if (window.confirm('Are you sure you want to delete this stage?')) {
      const updated = stages.filter(s => s.id !== id);
      setStages(updated);
    }
  };

  const handleMoveStage = (index, direction) => {
    const newIdx = direction === 'up' ? index - 1 : index + 1;
    if (newIdx < 0 || newIdx >= stages.length) return;
    const updated = [...stages];
    const temp = updated[index];
    updated[index] = updated[newIdx];
    updated[newIdx] = temp;
    // Re-assign stage numbers
    updated.forEach((s, idx) => {
      s.stageNumber = idx + 1;
      s.displayOrder = idx + 1;
    });
    setStages(updated);
  };

  const handleAddDeliverable = () => {
    if (!tagInput.trim()) return;
    const curr = editingStage.deliverables || [];
    setEditingStage({ ...editingStage, deliverables: [...curr, tagInput.trim()] });
    setTagInput('');
  };

  const handleRemoveDeliverable = (idx) => {
    const curr = [...(editingStage.deliverables || [])];
    curr.splice(idx, 1);
    setEditingStage({ ...editingStage, deliverables: curr });
  };

  // --- PRINCIPLE ACTIONS ---
  const handleOpenPrincipleModal = (principle = null) => {
    if (principle) {
      setEditingPrinciple({ ...principle });
    } else {
      setEditingPrinciple({
        id: `cp-${Date.now()}`,
        title: '',
        description: '',
        icon: 'ShieldCheck',
        displayOrder: principles.length + 1
      });
    }
  };

  const handleSavePrincipleModal = () => {
    if (!editingPrinciple.title.trim()) {
      showToast('Principle title is required', 'error');
      return;
    }
    let updated;
    const exists = principles.some(p => p.id === editingPrinciple.id);
    if (exists) {
      updated = principles.map(p => p.id === editingPrinciple.id ? editingPrinciple : p);
    } else {
      updated = [...principles, editingPrinciple];
    }
    setPrinciples(updated);
    setEditingPrinciple(null);
  };

  const handleDeletePrinciple = (id) => {
    if (window.confirm('Delete this creative principle?')) {
      setPrinciples(principles.filter(p => p.id !== id));
    }
  };

  // --- FAQ ACTIONS ---
  const handleOpenFaqModal = (faq = null) => {
    if (faq) {
      setEditingFaq({ ...faq });
    } else {
      setEditingFaq({
        id: `faq-${Date.now()}`,
        question: '',
        answer: '',
        category: 'General',
        isActive: true
      });
    }
  };

  const handleSaveFaqModal = () => {
    if (!editingFaq.question.trim() || !editingFaq.answer.trim()) {
      showToast('Question and answer are required', 'error');
      return;
    }
    let updated;
    const exists = faqs.some(f => f.id === editingFaq.id);
    if (exists) {
      updated = faqs.map(f => f.id === editingFaq.id ? editingFaq : f);
    } else {
      updated = [...faqs, editingFaq];
    }
    setFaqs(updated);
    setEditingFaq(null);
  };

  const handleDeleteFaq = (id) => {
    if (window.confirm('Delete this FAQ?')) {
      setFaqs(faqs.filter(f => f.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl glass-card border border-white/10 bg-[#121212]/90">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#E2AA00]/15 text-[#F5D77A] border border-[#E2AA00]/30 mb-2">
            <Milestone className="w-3.5 h-3.5 text-[#E2AA00]" />
            <span>Workflow & Philosophy Architecture</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-display font-bold text-white">
            Our Process Studio
          </h2>
          <p className="text-xs sm:text-sm text-[#A0A0A0] mt-1">
            Manage the 6 creative stages, artistic principles, project delivery timelines, and client FAQs.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveAll}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider bg-gradient-to-r from-[#E2AA00] via-[#FECD00] to-[#E2AA00] text-black shadow-lg shadow-[#E2AA00]/25 hover:brightness-110 active:scale-95 transition"
          >
            <Save className="w-4 h-4" />
            <span>Save All Changes</span>
          </button>
        </div>
      </div>

      {/* Sub-Tabs Navigation */}
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10 max-w-md">
        {[
          { id: 'stages', label: `Creative Stages (${stages.length})` },
          { id: 'principles', label: `Principles (${principles.length})` },
          { id: 'faqs', label: `Client FAQs (${faqs.length})` }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id)}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition ${
              activeSubTab === tab.id
                ? 'bg-[#E2AA00] text-black font-bold shadow'
                : 'text-[#A0A0A0] hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ============================================================
          TAB 1: CREATIVE STAGES
          ============================================================ */}
      {activeSubTab === 'stages' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#A0A0A0]">
              The 6 foundational stages displayed on the public <span className="text-[#F5D77A] font-mono">/process</span> page.
            </p>
            <button
              onClick={() => handleOpenStageModal()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#E2AA00]" />
              <span>Add Stage</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {stages.map((stage, idx) => {
              const IconComponent = ICON_MAP[stage.icon] || Sparkles;
              return (
                <div
                  key={stage.id}
                  className="p-5 rounded-2xl glass-card border border-white/10 bg-[#141414]/90 flex flex-col justify-between hover:border-[#E2AA00]/40 transition group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-[#E2AA00]/20 border border-[#E2AA00]/30 text-[#F5D77A] font-display font-bold text-xs flex items-center justify-center">
                          0{stage.stageNumber || idx + 1}
                        </span>
                        <div className="p-1.5 rounded-lg bg-white/5 text-[#E2AA00]">
                          <IconComponent className="w-4 h-4" />
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleMoveStage(idx, 'up')}
                          disabled={idx === 0}
                          className="p-1 text-[#8A8A8A] hover:text-white disabled:opacity-30"
                          title="Move Up"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleMoveStage(idx, 'down')}
                          disabled={idx === stages.length - 1}
                          className="p-1 text-[#8A8A8A] hover:text-white disabled:opacity-30"
                          title="Move Down"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenStageModal(stage)}
                          className="p-1 text-[#8A8A8A] hover:text-[#F5D77A]"
                          title="Edit Stage"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteStage(stage.id)}
                          className="p-1 text-[#8A8A8A] hover:text-red-400"
                          title="Delete Stage"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-display font-bold text-base text-white">
                      {stage.title}
                    </h3>
                    <p className="text-[11px] font-mono text-[#E2AA00] mt-0.5">
                      {stage.tagline}
                    </p>
                    <p className="text-xs text-[#A0A0A0] mt-2 line-clamp-3">
                      {stage.description}
                    </p>

                    {/* Deliverables tags */}
                    {stage.deliverables && stage.deliverables.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {stage.deliverables.slice(0, 3).map((item, dIdx) => (
                          <span
                            key={dIdx}
                            className="px-2 py-0.5 rounded-md bg-white/5 border border-white/5 text-[10px] text-[#C5C5C5]"
                          >
                            {item}
                          </span>
                        ))}
                        {stage.deliverables.length > 3 && (
                          <span className="px-1.5 py-0.5 text-[10px] text-[#8A8A8A]">
                            +{stage.deliverables.length - 3} more
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] text-[#737373]">
                    <span>Timeline: <strong className="text-white">{stage.estimatedTime}</strong></span>
                    <span className={stage.isActive ? 'text-emerald-400' : 'text-zinc-500'}>
                      {stage.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 2: CREATIVE PRINCIPLES
          ============================================================ */}
      {activeSubTab === 'principles' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#A0A0A0]">
              The core artistic ethos and standards that differentiate BM Graphix.
            </p>
            <button
              onClick={() => handleOpenPrincipleModal()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#E2AA00]" />
              <span>Add Principle</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {principles.map((pr) => (
              <div
                key={pr.id}
                className="p-5 rounded-2xl glass-card border border-white/10 bg-[#141414]/90 flex items-start justify-between gap-4"
              >
                <div>
                  <h4 className="font-display font-bold text-base text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#E2AA00]" />
                    <span>{pr.title}</span>
                  </h4>
                  <p className="text-xs text-[#A0A0A0] mt-2 leading-relaxed">
                    {pr.description}
                  </p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleOpenPrincipleModal(pr)}
                    className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#F5D77A] hover:bg-white/5"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeletePrinciple(pr.id)}
                    className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-red-400 hover:bg-white/5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 3: CLIENT FAQS
          ============================================================ */}
      {activeSubTab === 'faqs' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#A0A0A0]">
              Frequently Asked Questions addressing onboarding, file formats, revisions, and payment terms.
            </p>
            <button
              onClick={() => handleOpenFaqModal()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-white/10 hover:bg-white/20 text-white transition"
            >
              <Plus className="w-3.5 h-3.5 text-[#E2AA00]" />
              <span>Add FAQ</span>
            </button>
          </div>

          <div className="space-y-3">
            {faqs.map((f) => (
              <div
                key={f.id}
                className="p-4 rounded-xl glass-card border border-white/10 bg-[#141414]/90 flex items-start justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="inline-block px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#E2AA00]/15 text-[#E2AA00]">
                    {f.category}
                  </div>
                  <h4 className="font-bold text-sm text-white">
                    {f.question}
                  </h4>
                  <p className="text-xs text-[#A0A0A0] leading-relaxed">
                    {f.answer}
                  </p>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    onClick={() => handleOpenFaqModal(f)}
                    className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-[#F5D77A] hover:bg-white/5"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteFaq(f.id)}
                    className="p-1.5 rounded-lg text-[#8A8A8A] hover:text-red-400 hover:bg-white/5"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          MODAL: EDIT / CREATE STAGE
          ============================================================ */}
      <AnimatePresence>
        {editingStage && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl p-6 rounded-2xl glass-card border border-white/10 bg-[#161616] text-white space-y-4 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="font-display font-bold text-lg text-white">
                  {editingStage.id ? 'Edit Creative Stage' : 'New Creative Stage'}
                </h3>
                <button onClick={() => setEditingStage(null)} className="p-1 text-[#8A8A8A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Stage Number</label>
                  <input
                    type="number"
                    value={editingStage.stageNumber || 1}
                    onChange={e => setEditingStage({ ...editingStage, stageNumber: Number(e.target.value) })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-[#A0A0A0]">Estimated Time</label>
                  <input
                    type="text"
                    value={editingStage.estimatedTime || ''}
                    placeholder="e.g. Day 1 — 2"
                    onChange={e => setEditingStage({ ...editingStage, estimatedTime: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Stage Title *</label>
                <input
                  type="text"
                  value={editingStage.title || ''}
                  placeholder="e.g. Discovery & Consultation"
                  onChange={e => setEditingStage({ ...editingStage, title: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Stage Tagline / Subtitle</label>
                <input
                  type="text"
                  value={editingStage.tagline || ''}
                  placeholder="e.g. Unpacking the Vision"
                  onChange={e => setEditingStage({ ...editingStage, tagline: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Detailed Description</label>
                <textarea
                  rows={3}
                  value={editingStage.description || ''}
                  placeholder="Explain what happens in this stage..."
                  onChange={e => setEditingStage({ ...editingStage, description: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              {/* Deliverables list */}
              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Key Deliverables</label>
                <div className="flex gap-2 mt-1">
                  <input
                    type="text"
                    value={tagInput}
                    placeholder="e.g. Brand Archetype Document"
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddDeliverable(); } }}
                    className="flex-1 p-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddDeliverable}
                    className="px-3 py-2 rounded-xl bg-[#E2AA00] text-black font-bold text-xs"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {(editingStage.deliverables || []).map((d, dIdx) => (
                    <span
                      key={dIdx}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/10 text-xs text-white"
                    >
                      <span>{d}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveDeliverable(dIdx)}
                        className="text-[#8A8A8A] hover:text-red-400"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="stageActive"
                  checked={editingStage.isActive}
                  onChange={e => setEditingStage({ ...editingStage, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-[#E2AA00] focus:ring-0"
                />
                <label htmlFor="stageActive" className="text-xs text-white font-medium cursor-pointer">
                  Display this stage on the live public website
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => setEditingStage(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A0A0A0] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveStageModal}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#E2AA00] text-black"
                >
                  Apply Stage
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================
          MODAL: EDIT / CREATE PRINCIPLE
          ============================================================ */}
      <AnimatePresence>
        {editingPrinciple && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md p-6 rounded-2xl glass-card border border-white/10 bg-[#161616] text-white space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="font-display font-bold text-base text-white">
                  {editingPrinciple.id ? 'Edit Principle' : 'New Principle'}
                </h3>
                <button onClick={() => setEditingPrinciple(null)} className="p-1 text-[#8A8A8A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Principle Title *</label>
                <input
                  type="text"
                  value={editingPrinciple.title}
                  placeholder="e.g. Intentional Precision"
                  onChange={e => setEditingPrinciple({ ...editingPrinciple, title: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Description *</label>
                <textarea
                  rows={3}
                  value={editingPrinciple.description}
                  placeholder="Explain this artistic rule..."
                  onChange={e => setEditingPrinciple({ ...editingPrinciple, description: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  onClick={() => setEditingPrinciple(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A0A0A0]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSavePrincipleModal}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#E2AA00] text-black"
                >
                  Apply Principle
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================
          MODAL: EDIT / CREATE FAQ
          ============================================================ */}
      <AnimatePresence>
        {editingFaq && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg p-6 rounded-2xl glass-card border border-white/10 bg-[#161616] text-white space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="font-display font-bold text-base text-white">
                  {editingFaq.id ? 'Edit FAQ' : 'New FAQ Question'}
                </h3>
                <button onClick={() => setEditingFaq(null)} className="p-1 text-[#8A8A8A] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Category</label>
                <input
                  type="text"
                  value={editingFaq.category}
                  placeholder="e.g. Timelines, Deliverables, Payments"
                  onChange={e => setEditingFaq({ ...editingFaq, category: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Question *</label>
                <input
                  type="text"
                  value={editingFaq.question}
                  placeholder="e.g. How long does a project take?"
                  onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-[#A0A0A0]">Answer *</label>
                <textarea
                  rows={4}
                  value={editingFaq.answer}
                  placeholder="Write clear, reassuring answer..."
                  onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  className="w-full mt-1 p-2.5 rounded-xl bg-white/5 border border-white/10 text-xs text-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-white/10">
                <button
                  onClick={() => setEditingFaq(null)}
                  className="px-4 py-2 rounded-xl text-xs text-[#A0A0A0]"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveFaqModal}
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-[#E2AA00] text-black"
                >
                  Apply FAQ
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
