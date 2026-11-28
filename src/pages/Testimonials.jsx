import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Quote,
  Sparkles,
  ArrowRight,
  MessageCircle,
  User,
  Send,
  X,
  CheckCircle2,
  Briefcase,
  Filter
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useTheme } from '../context/ThemeContext';
import { contentService } from '../services/contentService';

export default function Testimonials({ navigate }) {
  const { isDark } = useTheme();
  const { extendedContent } = useProjects();

  const allTestimonials = (extendedContent?.testimonials || []).filter(t => t.isApproved);
  const featured = allTestimonials.filter(t => t.isFeatured);
  const services = [...new Set(allTestimonials.map(t => t.serviceReceived).filter(Boolean))];

  const [activeFilter, setActiveFilter] = useState('All');
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitForm, setSubmitForm] = useState({ clientName: '', clientRole: '', company: '', serviceReceived: '', content: '', rating: 5 });
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const filtered = activeFilter === 'All'
    ? allTestimonials
    : allTestimonials.filter(t => t.serviceReceived === activeFilter);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!submitForm.clientName.trim() || !submitForm.content.trim()) return;
    contentService.addTestimonial({ ...submitForm, isApproved: false, isFeatured: false });
    setSubmitSuccess(true);
    setTimeout(() => { setShowSubmitModal(false); setSubmitSuccess(false); setSubmitForm({ clientName: '', clientRole: '', company: '', serviceReceived: '', content: '', rating: 5 }); }, 2500);
  };

  const renderStars = (rating) => (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} className={`w-3.5 h-3.5 ${i <= rating ? 'fill-current' : ''}`}
          style={{ color: i <= rating ? 'var(--bm-primary, #E2AA00)' : (isDark ? '#333' : '#D0D0D0') }}
        />
      ))}
    </div>
  );

  return (
    <div className="relative z-10 pt-28 sm:pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ── HERO ── */}
      <div className="text-center max-w-3xl mx-auto mb-20">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-widest mb-4 border"
          style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.12)' : 'rgba(226,170,0,0.15)', borderColor: 'var(--bm-border, rgba(226,170,0,0.35))', color: 'var(--bm-primary, #E2AA00)' }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Client Success Stories</span>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1]"
          style={{ color: 'var(--bm-heading, #FFFFFF)' }}
        >
          What Our{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r"
            style={{ backgroundImage: isDark
              ? 'linear-gradient(135deg, var(--bm-accent, #FECD00), var(--bm-primary, #E2AA00))'
              : 'linear-gradient(135deg, var(--bm-secondary, #8C5800), var(--bm-accent, #C38C00))'
            }}
          >
            Clients Say.
          </span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto"
          style={{ color: 'var(--bm-secondary-text, #A0A0A0)' }}
        >
          Real feedback from real clients. Every testimonial here represents a partnership built on trust, precision, and a relentless pursuit of creative excellence.
        </motion.p>
      </div>

      {/* ── FEATURED TESTIMONIALS ── */}
      {featured.length > 0 && (
        <div className="mb-20">
          <div className="flex items-center gap-3 mb-8">
            <span className="text-xs font-mono font-bold uppercase tracking-wider" style={{ color: 'var(--bm-primary, #E2AA00)' }}>Featured Reviews</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((t, idx) => (
              <motion.div key={t.id} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className={`relative p-7 rounded-3xl border-2 flex flex-col justify-between ${
                  isDark ? 'bg-[#181818] border-[#E2AA00]/30 shadow-[0_15px_40px_rgba(226,170,0,0.1)]' : 'bg-white border-[#8C5800]/30 shadow-xl shadow-[#8C5800]/5'
                }`}
              >
                <div className="absolute top-5 right-5">
                  <Quote className="w-8 h-8 opacity-15" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
                </div>

                <div>
                  {renderStars(t.rating)}
                  <p className="mt-4 text-sm leading-relaxed italic" style={{ color: 'var(--bm-body, #C5C5C5)' }}>
                    "{t.content}"
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t flex items-center gap-3" style={{ borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}>
                  {t.avatarUrl ? (
                    <img src={t.avatarUrl} alt={t.clientName} className="w-10 h-10 rounded-full object-cover border" style={{ borderColor: 'var(--bm-border, #6B3E00)' }} />
                  ) : (
                    <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.15)' : 'rgba(226,170,0,0.2)', color: 'var(--bm-primary, #E2AA00)' }}>
                      <User className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <span className="font-display font-bold text-sm block" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>{t.clientName}</span>
                    <span className="text-xs" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>
                      {t.clientRole}{t.company ? `, ${t.company}` : ''}
                    </span>
                  </div>
                </div>

                {t.serviceReceived && (
                  <span className="mt-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium self-start"
                    style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.1)' : 'rgba(226,170,0,0.12)', color: 'var(--bm-primary, #E2AA00)', border: `1px solid ${isDark ? 'rgba(226,170,0,0.2)' : 'rgba(226,170,0,0.3)'}` }}
                  >
                    <Briefcase className="w-3 h-3" /> {t.serviceReceived}
                  </span>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ── FILTER PILLS ── */}
      {services.length > 1 && (
        <div className="flex flex-wrap items-center gap-2 mb-10">
          <Filter className="w-4 h-4 mr-1" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }} />
          {['All', ...services].map(svc => (
            <button key={svc} onClick={() => setActiveFilter(svc)}
              className="px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all"
              style={activeFilter === svc
                ? { backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }
                : { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)', color: 'var(--bm-heading, #E0E0E0)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }
              }
            >
              {svc}
            </button>
          ))}
        </div>
      )}

      {/* ── ALL TESTIMONIALS GRID ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-20">
        {filtered.map((t, idx) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.5, delay: idx * 0.06 }}
            className={`p-6 rounded-2xl transition-all ${isDark ? 'bg-[#121212]/90 border border-white/10 hover:border-[#E2AA00]/30' : 'bg-white border border-[#8C5800]/15 shadow-sm hover:shadow-md'}`}
          >
            <div className="flex items-start justify-between mb-3">
              {renderStars(t.rating)}
              <Quote className="w-5 h-5 opacity-15 flex-shrink-0" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
            </div>

            <p className="text-sm leading-relaxed mb-5" style={{ color: 'var(--bm-body, #C5C5C5)' }}>
              "{t.content}"
            </p>

            <div className="flex items-center gap-3">
              {t.avatarUrl ? (
                <img src={t.avatarUrl} alt={t.clientName} className="w-9 h-9 rounded-full object-cover border" style={{ borderColor: 'var(--bm-border, #6B3E00)' }} />
              ) : (
                <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.12)' : 'rgba(226,170,0,0.15)', color: 'var(--bm-primary, #E2AA00)' }}>
                  <User className="w-4 h-4" />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <span className="font-display font-bold text-sm block truncate" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>{t.clientName}</span>
                <span className="text-xs truncate block" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>
                  {t.clientRole}{t.company ? ` · ${t.company}` : ''}
                </span>
              </div>
              {t.serviceReceived && (
                <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider"
                  style={{ backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)', color: 'var(--bm-secondary-text, #8A8A8A)' }}
                >
                  {t.serviceReceived}
                </span>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <Quote className="w-10 h-10 mx-auto mb-4 opacity-20" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
          <p className="text-sm" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>No testimonials found for this filter.</p>
        </div>
      )}

      {/* ── SUBMIT YOUR TESTIMONIAL ── */}
      <div className="text-center mb-16">
        <button onClick={() => setShowSubmitModal(true)}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all border hover:scale-105 active:scale-95"
          style={{ borderColor: 'var(--bm-border, rgba(226,170,0,0.4))', color: 'var(--bm-heading, #FFFFFF)', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
        >
          <Send className="w-4 h-4" /> Share Your Experience
        </button>
      </div>

      {/* ── SUBMIT MODAL ── */}
      <AnimatePresence>
        {showSubmitModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)' }}
            onClick={(e) => { if (e.target === e.currentTarget) setShowSubmitModal(false); }}
          >
            <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className={`w-full max-w-lg rounded-3xl p-6 sm:p-8 border ${isDark ? 'bg-[#141414] border-white/10' : 'bg-white border-[#8C5800]/20'}`}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-display font-bold text-lg" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>Share Your Experience</h3>
                <button onClick={() => setShowSubmitModal(false)} className="p-1 rounded-lg hover:bg-white/10 transition"><X className="w-5 h-5" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }} /></button>
              </div>

              {submitSuccess ? (
                <div className="text-center py-10">
                  <CheckCircle2 className="w-12 h-12 mx-auto mb-3" style={{ color: '#25D366' }} />
                  <p className="font-display font-bold text-base" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>Thank You!</p>
                  <p className="text-xs mt-1" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>Your testimonial has been submitted for review.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" placeholder="Your Name *" value={submitForm.clientName} onChange={e => setSubmitForm(p => ({ ...p, clientName: e.target.value }))} required
                      className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2"
                      style={{ backgroundColor: isDark ? '#0D0D0D' : '#F9F6F0', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', color: 'var(--bm-heading, #FFFFFF)', '--tw-ring-color': 'var(--bm-primary, #E2AA00)' }}
                    />
                    <input type="text" placeholder="Your Role" value={submitForm.clientRole} onChange={e => setSubmitForm(p => ({ ...p, clientRole: e.target.value }))}
                      className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2"
                      style={{ backgroundColor: isDark ? '#0D0D0D' : '#F9F6F0', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', color: 'var(--bm-heading, #FFFFFF)', '--tw-ring-color': 'var(--bm-primary, #E2AA00)' }}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="text" placeholder="Company / Organization" value={submitForm.company} onChange={e => setSubmitForm(p => ({ ...p, company: e.target.value }))}
                      className="px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2"
                      style={{ backgroundColor: isDark ? '#0D0D0D' : '#F9F6F0', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', color: 'var(--bm-heading, #FFFFFF)', '--tw-ring-color': 'var(--bm-primary, #E2AA00)' }}
                    />
                    <input type="text" placeholder="Service Received" value={submitForm.serviceReceived} onChange={e => setSubmitForm(p => ({ ...p, serviceReceived: e.target.value }))}
                      className="px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2"
                      style={{ backgroundColor: isDark ? '#0D0D0D' : '#F9F6F0', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', color: 'var(--bm-heading, #FFFFFF)', '--tw-ring-color': 'var(--bm-primary, #E2AA00)' }}
                    />
                  </div>
                  <textarea placeholder="Tell us about your experience with BM Graphix *" value={submitForm.content} onChange={e => setSubmitForm(p => ({ ...p, content: e.target.value }))} required rows={4}
                    className="w-full px-4 py-2.5 rounded-xl text-sm border focus:outline-none focus:ring-2 resize-none"
                    style={{ backgroundColor: isDark ? '#0D0D0D' : '#F9F6F0', borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', color: 'var(--bm-heading, #FFFFFF)', '--tw-ring-color': 'var(--bm-primary, #E2AA00)' }}
                  />
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider mb-2 block" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>Rating</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(i => (
                        <button key={i} type="button" onClick={() => setSubmitForm(p => ({ ...p, rating: i }))} className="transition-transform hover:scale-110">
                          <Star className={`w-6 h-6 ${i <= submitForm.rating ? 'fill-current' : ''}`}
                            style={{ color: i <= submitForm.rating ? 'var(--bm-primary, #E2AA00)' : (isDark ? '#333' : '#D0D0D0') }}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px]" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>Your testimonial will be reviewed before being published.</p>
                  <button type="submit"
                    className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-95"
                    style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
                  >
                    Submit Testimonial
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
            Ready to Become Our Next Success Story?
          </span>
          <h3 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>
            Let's Create Something Extraordinary Together
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--bm-body, #C5C5C5)' }}>
            Join our growing roster of satisfied clients across East Africa and beyond.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={() => { navigate('/contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="w-full sm:w-auto px-7 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg active:scale-95 flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a href="https://wa.me/254798405726?text=Hello%20Brian,%20I%20would%20like%20to%20discuss%20a%20design%20project" target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all border flex items-center justify-center gap-2"
              style={{ borderColor: 'var(--bm-border, rgba(226,170,0,0.4))', color: 'var(--bm-heading, #FFFFFF)', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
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
