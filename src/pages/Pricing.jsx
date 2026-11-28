import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
  Star,
  Clock,
  RotateCcw,
  Filter,
  Crown,
  Zap,
  HelpCircle
} from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { useTheme } from '../context/ThemeContext';

export default function Pricing({ navigate }) {
  const { isDark } = useTheme();
  const { extendedContent } = useProjects();

  const allPackages = (extendedContent?.pricingPackages || []).filter(p => p.isAvailable);
  const categories = ['All', ...new Set(allPackages.map(p => p.category))];

  const [activeCategory, setActiveCategory] = useState('All');

  const filtered = activeCategory === 'All'
    ? allPackages
    : allPackages.filter(p => p.category === activeCategory);

  const formatPrice = (pkg) => {
    if (pkg.price === null || pkg.price === undefined || pkg.price === '') {
      return null; // Show "Request a Quote"
    }
    const formatted = new Intl.NumberFormat('en-KE').format(pkg.price);
    return `${pkg.currency || 'KES'} ${formatted}`;
  };

  const billingLabel = (type) => {
    switch (type) {
      case 'per-month': return '/month';
      case 'per-package': return '/package';
      case 'per-project': return '/project';
      default: return '';
    }
  };

  return (
    <div className="relative z-10 pt-28 sm:pt-32 pb-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* ── HERO ── */}
      <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
        <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-mono font-bold uppercase tracking-widest mb-4 border"
          style={{ backgroundColor: isDark ? 'rgba(226,170,0,0.12)' : 'rgba(226,170,0,0.15)', borderColor: 'var(--bm-border, rgba(226,170,0,0.35))', color: 'var(--bm-primary, #E2AA00)' }}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Investment Guide</span>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
          className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.1]"
          style={{ color: 'var(--bm-heading, #FFFFFF)' }}
        >
          Creative Solutions.{' '}
          <span className="bg-clip-text text-transparent bg-gradient-to-r"
            style={{ backgroundImage: isDark
              ? 'linear-gradient(135deg, var(--bm-accent, #FECD00), var(--bm-primary, #E2AA00))'
              : 'linear-gradient(135deg, var(--bm-secondary, #8C5800), var(--bm-accent, #C38C00))'
            }}
          >
            Transparent Pricing.
          </span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-sm sm:text-base lg:text-lg leading-relaxed max-w-2xl mx-auto"
          style={{ color: 'var(--bm-secondary-text, #A0A0A0)' }}
        >
          Every design package is engineered to deliver cinematic-grade results. Choose a package that matches your vision, or request a custom quote for bespoke requirements.
        </motion.p>
      </div>

      {/* ── CATEGORY FILTER ── */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-12">
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)}
            className="px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all"
            style={activeCategory === cat
              ? { backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }
              : { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)', color: 'var(--bm-heading, #E0E0E0)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {/* ── PRICING CARDS ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-20">
        {filtered.map((pkg, idx) => {
          const priceDisplay = formatPrice(pkg);
          const isQuote = !priceDisplay;

          return (
            <motion.div key={pkg.id} initial={{ opacity: 0, y: 25 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className={`relative p-6 sm:p-7 rounded-3xl flex flex-col justify-between transition-all group ${
                pkg.isFeatured
                  ? isDark
                    ? 'bg-[#181818] border-2 border-[#E2AA00]/50 shadow-[0_15px_40px_rgba(226,170,0,0.15)]'
                    : 'bg-white border-2 border-[#8C5800]/40 shadow-xl shadow-[#8C5800]/10'
                  : isDark
                  ? 'bg-[#121212]/90 border border-white/10 hover:border-[#E2AA00]/30'
                  : 'bg-white/80 border border-[#8C5800]/15 hover:border-[#8C5800]/40 shadow-sm'
              }`}
            >
              {/* Featured Badge */}
              {pkg.isFeatured && (
                <div className="absolute -top-3 left-6 flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
                  style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
                >
                  <Crown className="w-3 h-3" /> Most Popular
                </div>
              )}

              <div>
                {/* Category Label */}
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold block mb-2"
                  style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}
                >
                  {pkg.category}
                </span>

                {/* Package Name */}
                <h3 className="font-display font-bold text-lg sm:text-xl leading-snug mb-3"
                  style={{ color: 'var(--bm-heading, #FFFFFF)' }}
                >
                  {pkg.name}
                </h3>

                {/* Price */}
                <div className="mb-4">
                  {isQuote ? (
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
                      <span className="font-display font-bold text-lg" style={{ color: 'var(--bm-primary, #E2AA00)' }}>Request a Quote</span>
                    </div>
                  ) : (
                    <div className="flex items-baseline gap-1">
                      <span className="font-display font-extrabold text-2xl sm:text-3xl" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>
                        {priceDisplay}
                      </span>
                      {billingLabel(pkg.billingType) && (
                        <span className="text-xs font-mono" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>
                          {billingLabel(pkg.billingType)}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Description */}
                <p className="text-xs sm:text-sm leading-relaxed mb-5" style={{ color: 'var(--bm-body, #C5C5C5)' }}>
                  {pkg.description}
                </p>

                {/* Included Services */}
                {pkg.includedServices && pkg.includedServices.length > 0 && (
                  <div className="space-y-2 mb-5">
                    {pkg.includedServices.map((service, sIdx) => (
                      <div key={sIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 flex-shrink-0" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
                        <span className="text-xs leading-relaxed" style={{ color: 'var(--bm-body, #C5C5C5)' }}>{service}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer: Delivery + Revisions + CTA */}
              <div>
                <div className="flex items-center justify-between text-xs font-mono mb-4 pt-3 border-t"
                  style={{ borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)' }}
                >
                  <span className="flex items-center gap-1" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>
                    <Clock className="w-3 h-3" /> {pkg.deliveryTimeframe}
                  </span>
                  <span className="flex items-center gap-1" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>
                    <RotateCcw className="w-3 h-3" /> {pkg.revisionsCount}
                  </span>
                </div>

                <button
                  onClick={() => {
                    const msg = isQuote
                      ? `Hello Brian, I am interested in the "${pkg.name}" package. Can I get a custom quote?`
                      : `Hello Brian, I am interested in the "${pkg.name}" package (${priceDisplay}). Let's discuss my project.`;
                    window.open(`https://wa.me/254798405726?text=${encodeURIComponent(msg)}`, '_blank');
                  }}
                  className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all active:scale-95 flex items-center justify-center gap-2"
                  style={pkg.isFeatured
                    ? { backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }
                    : { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)', color: 'var(--bm-heading, #E0E0E0)', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'}` }
                  }
                >
                  {isQuote ? (
                    <><MessageCircle className="w-4 h-4" /> Request a Quote</>
                  ) : (
                    <><Zap className="w-4 h-4" /> Get Started</>
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 mb-16">
          <Star className="w-10 h-10 mx-auto mb-4 opacity-20" style={{ color: 'var(--bm-primary, #E2AA00)' }} />
          <p className="text-sm" style={{ color: 'var(--bm-secondary-text, #8A8A8A)' }}>No packages found in this category.</p>
        </div>
      )}

      {/* ── CUSTOM PROJECT CTA ── */}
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
            Need Something Unique?
          </span>
          <h3 className="font-display font-extrabold text-2xl sm:text-4xl leading-tight" style={{ color: 'var(--bm-heading, #FFFFFF)' }}>
            Let's Build a Custom Package Together
          </h3>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--bm-body, #C5C5C5)' }}>
            Every project is unique. If none of these packages match your exact needs, let's discuss a bespoke solution tailored to your brand.
          </p>
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={() => { navigate('/contact'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              className="w-full sm:w-auto px-7 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-lg active:scale-95 flex items-center justify-center gap-2"
              style={{ backgroundColor: 'var(--bm-shape-btn, #E2AA00)', color: 'var(--bm-btn-text, #250C00)' }}
            >
              <span>Discuss My Project</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a href="https://wa.me/254798405726?text=Hello%20Brian,%20I%20need%20a%20custom%20design%20package.%20Let%27s%20discuss." target="_blank" rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-full text-xs font-bold uppercase tracking-wider transition-all border flex items-center justify-center gap-2"
              style={{ borderColor: 'var(--bm-border, rgba(226,170,0,0.4))', color: 'var(--bm-heading, #FFFFFF)', backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)' }}
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>WhatsApp Brian</span>
            </a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
