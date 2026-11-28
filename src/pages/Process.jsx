import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Compass,
  Search,
  Lightbulb,
  Layers,
  SlidersHorizontal,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Target,
  Smartphone,
  Crown,
  ChevronDown,
  ArrowRight,
  Clock,
  MessageCircle,
  HelpCircle
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useTheme } from '../context/ThemeContext';

const ICON_MAP = {
  Compass,
  Search,
  Lightbulb,
  Layers,
  SlidersHorizontal,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Target,
  Smartphone,
  Crown
};

export default function Process({ navigate }) {
  const { isDark } = useTheme();
  const { extendedContent } = useProjects();

  const stages = extendedContent?.processStages?.filter(s => s.isActive) || [];
  const principles = extendedContent?.creativePrinciples || [];
  const faqs = extendedContent?.processFaqs || [];

  const [activeFaq, setActiveFaq] = useState(null);
  const [activeStageId, setActiveStageId] = useState(stages[0]?.id || null);

  const toggleFaq = (id) => {
    setActiveFaq(activeFaq === id ? null : id);
  };

  return (
    <div className="relative z-10 pt-28 sm:pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ── 1. HERO SECTION ── */}
      <div className="text-center max-w-3xl mx-auto mb-20 sm:mb-24">
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-widest mb-4 border"
          style={{
            backgroundColor: isDark ? 'rgba(226, 170, 0, 0.12)' : 'rgba(226, 170, 0, 0.15)',
            borderColor: 'var(--bm-border, rgba(226, 170, 0, 0.35))',
            color: 'var(--bm-primary, #E2AA00)'
          }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>The BM Graphix Methodology</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1]"
          style={{ color: 'var(--bm-heading, #FFFFFF)' }}
        >
          From Vision to{' '}
          <span
            className="bg-clip-text text-transparent bg-gradient-to-r"
            style={{
              backgroundImage: isDark
                ? 'linear-gradient(135deg, var(--bm-accent, #FECD00), var(--bm-primary, #E2AA00))'
                : 'linear-gradient(135deg, var(--bm-secondary, #8C5800), var(--bm-accent, #C38C00))'
            }}
          >
            Visual Excellence.
          </span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto"
          style={{ color: 'var(--bm-secondary-text, #A0A0A0)' }}
        >
          Great design is never an accident. It is the result of disciplined inquiry, strategic research, and cinema-grade execution. Here is how we engineer unforgettable brand assets for East Africa and the world.
        </motion.p>
      </div>

      {/* ── 2. THE 6 CREATIVE STAGES (CHRONOLOGICAL TIMELINE) ── */}
      <div className="mb-28">
        <div className="flex items-center justify-between mb-10">
          <div>
            <span
              className="text-xs font-mono font-bold uppercase tracking-wider block"
              style={{ color: 'var(--bm-primary, #E2AA00)' }}
            >
              Stage By Stage
            </span>
            <h2
              className="text-2xl sm:text-3xl font-display font-bold mt-1"
              style={{ color: 'var(--bm-heading, #FFFFFF)' }}
            >
              The 6 Creative Milestones
            </h2>
          </div>
          <span
            className="hidden sm:inline-block text-xs font-mono px-3 py-1 rounded-full border"
            style={{
              borderColor: 'var(--bm-border, rgba(226, 170, 0, 0.3))',
              color: 'var(--bm-secondary-text, #8A8A8A)'
            }}
          >
            Surgical Precision Workflow
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stages.map((stage, idx) => {
            const IconComponent = ICON_MAP[stage.icon] || Sparkles;
            const isSelected = activeStageId === stage.id;

            return (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                onClick={() => setActiveStageId(stage.id)}
                className={`relative p-6 sm:p-7 rounded-3xl transition-all duration-300 cursor-pointer flex flex-col justify-between group ${
                  isDark
                    ? isSelected
                      ? 'bg-[#181818] border-2 border-[#E2AA00] shadow-[0_15px_40px_rgba(226,170,0,0.18)]'
                      : 'bg-[#121212]/90 border border-white/10 hover:border-[#E2AA00]/40'
                    : isSelected
                    ? 'bg-white border-2 border-[#8C5800] shadow-xl shadow-[#8C5800]/10'
                    : 'bg-white/80 border border-[#8C5800]/20 hover:border-[#8C5800]/50'
                }`}
              >
                <div>
                  {/* Top Bar with Number & Icon */}
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className="text-2xl sm:text-3xl font-display font-black tracking-tight"
                      style={{ color: 'var(--bm-primary, #E2AA00)' }}
                    >
                      0{stage.stageNumber || idx + 1}
                    </span>

                    <div
                      className="w-10 h-10 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-110"
                      style={{
                        backgroundColor: isDark ? 'rgba(226, 170, 0, 0.15)' : 'rgba(226, 170, 0, 0.2)',
                        color: 'var(--bm-primary, #E2AA00)'
                      }}
                    >
                      <IconComponent className="w-5 h-5" />
                    </div>
                  </div>

                  <span
                    className="text-[11px] font-mono uppercase tracking-wider font-bold block mb-1"
                    style={{ color: 'var(--bm-secondary-text, #A0A0A0)' }}
                  >
                    {stage.tagline}
                  </span>

                  <h3
                    className="font-display font-bold text-lg sm:text-xl leading-snug"
                    style={{ color: 'var(--bm-heading, #FFFFFF)' }}
                  >
                    {stage.title}
                  </h3>

                  <p
                    className="text-xs sm:text-sm mt-3 leading-relaxed"
                    style={{ color: 'var(--bm-body, #C5C5C5)' }}
                  >
                    {stage.description}
                  </p>

                  {/* Deliverables tags */}
                  {stage.deliverables && stage.deliverables.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/5 space-y-2">
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#737373] block">
                        Key Deliverables:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {stage.deliverables.map((item, dIdx) => (
                          <span
                            key={dIdx}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition"
                            style={{
                              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)',
                              color: 'var(--bm-heading, #E0E0E0)',
                              border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`
                            }}
                          >
                            <CheckCircle2 className="w-3 h-3 text-[#E2AA00] flex-shrink-0" />
                            <span>{item}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div
                  className="mt-6 pt-3 border-t flex items-center justify-between text-xs font-mono"
                  style={{ borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}
                >
                  <span style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>Turnaround:</span>
                  <span className="font-bold" style={{ color: 'var(--bm-primary, #E2AA00)' }}>
                    {stage.estimatedTime}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── 3. CREATIVE PRINCIPLES ── */}
      <div className="mb-28">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span
            className="text-xs font-mono font-bold uppercase tracking-wider"
            style={{ color: 'var(--bm-primary, #E2AA00)' }}
          >
            Artistic Philosophy
          </span>
          <h2
            className="text-2xl sm:text-4xl font-display font-bold mt-1"
            style={{ color: 'var(--bm-heading, #FFFFFF)' }}
          >
            Four Non-Negotiable Standards
          </h2>
          <p
            className="text-xs sm:text-sm mt-3"
            style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}
          >
            These core principles guide every single keyframe, typography choice, and lighting pass at BM Graphix.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {principles.map((pr, idx) => {
            const IconComponent = ICON_MAP[pr.icon] || ShieldCheck;
            return (
              <motion.div
                key={pr.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`p-6 rounded-2xl flex flex-col justify-between transition-all ${
                  isDark
                    ? 'bg-[#121212]/90 border border-white/10 hover:border-[#E2AA00]/40'
                    : 'bg-white border border-[#8C5800]/20 shadow-sm'
                }`}
              >
                <div>
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center mb-4"
                    style={{
                      backgroundColor: isDark ? 'rgba(226, 170, 0, 0.15)' : 'rgba(226, 170, 0, 0.2)',
                      color: 'var(--bm-primary, #E2AA00)'
                    }}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                  <h4
                    className="font-display font-bold text-base sm:text-lg leading-snug"
                    style={{ color: 'var(--bm-heading, #FFFFFF)' }}
                  >
                    {pr.title}
                  </h4>
                  <p
                    className="text-xs sm:text-sm mt-2.5 leading-relaxed"
                    style={{ color: 'var(--bm-body, #A0A0A0)' }}
                  >
                    {pr.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* ── 4. FREQUENTLY ASKED QUESTIONS (ACCORDION) ── */}
      <div className="mb-24 max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <span
            className="text-xs font-mono font-bold uppercase tracking-wider"
            style={{ color: 'var(--bm-primary, #E2AA00)' }}
          >
            Clear Answers
          </span>
          <h2
            className="text-2xl sm:text-3xl font-display font-bold mt-1"
            style={{ color: 'var(--bm-heading, #FFFFFF)' }}
          >
            Frequently Asked Questions
          </h2>
        </div>

        <div className="space-y-3">
          {faqs.map((faq) => {
            const isOpen = activeFaq === faq.id;
            return (
              <div
                key={faq.id}
                className={`rounded-2xl transition-colors border overflow-hidden ${
                  isDark
                    ? 'bg-[#131313]/90 border-white/10'
                    : 'bg-white border-[#8C5800]/20 shadow-sm'
                }`}
              >
                <button
                  onClick={() => toggleFaq(faq.id)}
                  className="w-full p-5 text-left flex items-center justify-between gap-4 focus:outline-none"
                >
                  <span
                    className="font-display font-bold text-sm sm:text-base leading-snug"
                    style={{ color: 'var(--bm-heading, #FFFFFF)' }}
                  >
                    {faq.question}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform duration-300 flex-shrink-0 ${
                      isOpen ? 'rotate-180 bg-[#E2AA00] text-black' : 'bg-white/5 text-[#8A8A8A]'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                <AnimatePresence>
                  {isOpen && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="px-5 pb-5 text-xs sm:text-sm leading-relaxed"
                      style={{ color: 'var(--bm-body, #A0A0A0)' }}
                    >
                      <div className="pt-2 border-t border-black/5 dark:border-white/5">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── 5. START YOUR PROJECT CTA BANNER ── */}
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="p-8 sm:p-12 rounded-3xl relative overflow-hidden text-center border shadow-2xl"
        style={{
          background: isDark
            ? 'linear-gradient(135deg, rgba(226, 170, 0, 0.12) 0%, rgba(18, 18, 18, 0.95) 100%)'
            : 'linear-gradient(135deg, rgba(226, 170, 0, 0.2) 0%, rgba(255, 255, 255, 0.98) 100%)',
          borderColor: 'var(--bm-border, rgba(226, 170, 0, 0.4))'
        }}
      >
        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          <span
            className="text-xs font-mono uppercase tracking-widest font-bold block"
            style={{ color: 'var(--bm-primary, #E2AA00)' }}
          >
            Ready For Cinema-Grade Excellence?
          </span>

          <h3
            className="font-display font-extrabold text-2xl sm:text-4xl leading-tight"
            style={{ color: 'var(--bm-heading, #FFFFFF)' }}
          >
            Let's Engineer Your Next Visual Masterpiece
          </h3>

          <p
            className="text-xs sm:text-sm leading-relaxed"
            style={{ color: 'var(--bm-body, #C5C5C5)' }}
          >
            From high-converting concert posters to broadcast motion packages, we bring surgical intentionality to your brand.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              onClick={() => {
                navigate('/contact');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="w-full sm:w-auto px-7 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg active:scale-95 flex items-center justify-center gap-2"
              style={{
                backgroundColor: 'var(--bm-shape-btn, #E2AA00)',
                color: 'var(--bm-btn-text, #250C00)'
              }}
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href="https://wa.me/254798405726?text=Hello%20Brian,%20I%20am%20ready%20to%20discuss%20my%20design%20project"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all border flex items-center justify-center gap-2"
              style={{
                borderColor: 'var(--bm-border, rgba(226, 170, 0, 0.4))',
                color: 'var(--bm-heading, #FFFFFF)',
                backgroundColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.04)'
              }}
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>Direct WhatsApp Chat</span>
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
