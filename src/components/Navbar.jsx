import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowUpRight, ChevronDown } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { useTheme } from '../context/ThemeContext';
import { getOptimizedImageUrl } from '../utils/imageOptimizer';

export default function Navbar({ currentPath, navigate }) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef(null);
  const { isDark } = useTheme();

  const textPrimary    = 'var(--bm-nav-link, ' + (isDark ? '#FFFFFF' : '#250C00') + ')';
  const textSecondary  = 'var(--bm-nav-link, ' + (isDark ? '#FFFFFF' : '#250C00') + ')';
  const navActiveColor = 'var(--bm-nav-active, ' + (isDark ? '#E2AA00' : '#8C5800') + ')';
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(e.target)) {
        setMoreMenuOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setMoreMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const primaryNavLinks = [
    { label: 'Home', path: '/' },
    { label: 'Work', path: '/work' },
    { label: 'Services', path: '/services' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  const moreNavLinks = [
    { label: 'Our Process', path: '/process' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'Reviews', path: '/testimonials' },
    { label: 'Blog', path: '/blog' },
  ];

  const allNavLinks = [
    { label: 'Home', path: '/' },
    { label: 'Work', path: '/work' },
    { label: 'Process', path: '/process' },
    { label: 'Services', path: '/services' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'Reviews', path: '/testimonials' },
    { label: 'Blog', path: '/blog' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ];

  const isPathActive = (path) =>
    currentPath === path || (path === '/blog' && currentPath?.startsWith('/blog'));

  const isMoreActive = moreNavLinks.some((link) => isPathActive(link.path));

  const handleNavClick = (path) => {
    navigate(path);
    setMobileMenuOpen(false);
    setMoreMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          isScrolled
            ? 'navbar-scrolled py-2.5'
            : 'navbar-top py-3.5 border-b border-black/5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-6 xl:gap-10">
            {/* Brand Logo - Clean Lockup Without Glow */}
            <motion.button
              onClick={() => handleNavClick('/')}
              className="flex items-center gap-3 group text-left focus:outline-none relative select-none flex-shrink-0"
              aria-label="BM Graphix Home"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {/* Emblem Container */}
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 flex-shrink-0 flex items-center justify-center">
                {/* Inner Glass Disc */}
                <div
                  className="relative w-full h-full rounded-full backdrop-blur-md p-1.5 flex items-center justify-center transition-colors"
                  style={{
                    background: isDark ? 'rgba(14,14,14,0.90)' : 'rgba(255,249,232,0.96)',
                    border: '1px solid var(--bm-border, ' + (isDark ? '#6B3E00' : '#C38C00') + ')',
                  }}
                >
                  <img
                    src={getOptimizedImageUrl('/assets/logo/BM_OFFICIAL_LOGO.png', 'mobile')}
                    alt="BM Graphix Logo"
                    decoding="async"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>

              {/* Brand Typography */}
              <div className="flex flex-col justify-center">
                <span
                  className="font-display font-extrabold text-base sm:text-lg md:text-xl tracking-wider bg-clip-text text-transparent group-hover:brightness-110 transition-all duration-300 leading-none whitespace-nowrap"
                  style={{
                    backgroundImage: isDark
                      ? 'linear-gradient(135deg, var(--bm-accent, #FECD00), var(--bm-primary, #E2AA00), var(--bm-secondary, #C38C00))'
                      : 'linear-gradient(135deg, var(--bm-secondary, #8C5800), var(--bm-accent, #C38C00), var(--bm-heading, #250C00))',
                  }}
                >
                  BM GRAPHIX
                </span>
                <div className="flex items-center gap-1.5 mt-1">
                  <motion.span
                    animate={{ scale: [1, 1.35, 1], opacity: [0.6, 1, 0.6] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-[8px]"
                    style={{ color: isDark ? 'var(--bm-accent, #FECD00)' : 'var(--bm-secondary, #8C5800)' }}
                  >
                    ✦
                  </motion.span>
                  <span
                    className="text-[9px] sm:text-[10px] tracking-[0.26em] uppercase font-bold leading-none whitespace-nowrap"
                    style={{ color: isDark ? 'var(--bm-primary, #E2AA00)' : 'var(--bm-secondary, #8C5800)' }}
                  >
                    Motion & Visual Art
                  </span>
                </div>
              </div>
            </motion.button>

            {/* Desktop Navigation Links */}
            <nav className="hidden lg:flex items-center gap-6 xl:gap-8">
              {primaryNavLinks.map((link) => {
                const isActive = isPathActive(link.path);
                return (
                  <button
                    key={link.path}
                    onClick={() => handleNavClick(link.path)}
                    className="relative text-xs uppercase tracking-[0.18em] font-bold transition-colors duration-300 whitespace-nowrap"
                    style={{ color: isActive ? navActiveColor : textSecondary }}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = navActiveColor; }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = textSecondary; }}
                  >
                    {link.label}
                    {isActive && (
                      <motion.div
                        layoutId="navIndicator"
                        className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full"
                        style={{
                          background: 'linear-gradient(90deg, var(--bm-primary, #E2AA00), var(--bm-accent, #FECD00))',
                          boxShadow: '0 0 8px var(--bm-primary, #E2AA00)',
                        }}
                        transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                      />
                    )}
                  </button>
                );
              })}

              {/* Explore Dropdown for Extended Pages */}
              <div
                ref={moreMenuRef}
                className="relative"
                onMouseEnter={() => setMoreMenuOpen(true)}
                onMouseLeave={() => setMoreMenuOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMoreMenuOpen((prev) => !prev)}
                  className="relative inline-flex items-center gap-1 text-xs uppercase tracking-[0.18em] font-bold transition-colors duration-300 whitespace-nowrap"
                  style={{ color: isMoreActive || moreMenuOpen ? navActiveColor : textSecondary }}
                  aria-expanded={moreMenuOpen}
                  aria-haspopup="menu"
                >
                  <span>Explore</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${moreMenuOpen ? 'rotate-180' : ''}`} />
                  {isMoreActive && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute -bottom-1.5 left-0 right-0 h-[2px] rounded-full"
                      style={{
                        background: 'linear-gradient(90deg, var(--bm-primary, #E2AA00), var(--bm-accent, #FECD00))',
                        boxShadow: '0 0 8px var(--bm-primary, #E2AA00)',
                      }}
                      transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                    />
                  )}
                </button>

                <AnimatePresence>
                  {moreMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      role="menu"
                      className="absolute right-0 top-full pt-3 w-48 z-50"
                    >
                      <div
                        className="rounded-2xl p-2 backdrop-blur-xl shadow-2xl border flex flex-col gap-1"
                        style={{
                          background: isDark ? 'rgba(14,14,14,0.96)' : 'rgba(255,249,232,0.98)',
                          borderColor: 'var(--bm-border, ' + (isDark ? 'rgba(226,170,0,0.28)' : 'rgba(140,88,0,0.25)') + ')',
                        }}
                      >
                        {moreNavLinks.map((item) => {
                          const active = isPathActive(item.path);
                          return (
                            <button
                              key={item.path}
                              role="menuitem"
                              onClick={() => handleNavClick(item.path)}
                              className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs uppercase tracking-[0.14em] font-bold transition-colors flex items-center justify-between"
                              style={{
                                color: active ? navActiveColor : textSecondary,
                                backgroundColor: active
                                  ? (isDark ? 'rgba(226,170,0,0.12)' : 'rgba(226,170,0,0.15)')
                                  : 'transparent',
                              }}
                              onMouseEnter={e => {
                                e.currentTarget.style.color = navActiveColor;
                                if (!active) e.currentTarget.style.backgroundColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)';
                              }}
                              onMouseLeave={e => {
                                e.currentTarget.style.color = active ? navActiveColor : textSecondary;
                                if (!active) e.currentTarget.style.backgroundColor = 'transparent';
                              }}
                            >
                              <span>{item.label}</span>
                              {active && (
                                <span
                                  className="w-1.5 h-1.5 rounded-full"
                                  style={{ backgroundColor: navActiveColor }}
                                />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </nav>

            {/* Right Action: Theme Toggle + Hire Me button */}
            <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
              {/* Light/Dark Toggle */}
              <ThemeToggle />

              <button
                onClick={() => handleNavClick('/contact')}
                className="relative group overflow-hidden px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider shadow-[0_0_20px_rgba(226,170,0,0.28)] hover:shadow-[0_0_30px_rgba(226,170,0,0.48)] transition-all duration-300 active:scale-95 whitespace-nowrap"
                style={{
                  background: 'var(--bm-shape-btn, #E2AA00)',
                  color: 'var(--bm-btn-text, #250C00)',
                }}
              >
                <span className="relative z-10 flex items-center gap-1.5">
                  Hire Me
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex lg:hidden items-center gap-3 flex-shrink-0">
              {/* Theme toggle on mobile too */}
              <ThemeToggle />
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 hover:text-[#F5D77A] focus:outline-none transition-colors"
                style={{ color: textPrimary }}
                aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="fixed top-[64px] sm:top-[70px] left-0 right-0 z-30 mobile-menu-bg backdrop-blur-2xl border-b border-[#D4AF37]/20 px-6 py-7 max-h-[calc(100vh-70px)] overflow-y-auto lg:hidden"
          >
            <div className="flex flex-col gap-4">
              {allNavLinks.map((link) => {
                const isActive = isPathActive(link.path);
                return (
                  <button
                    key={link.path}
                    onClick={() => handleNavClick(link.path)}
                    className="text-left text-lg font-display uppercase tracking-wider font-semibold py-1 transition-colors"
                    style={{ color: isActive ? navActiveColor : textSecondary }}
                    onMouseEnter={e => { if (!isActive) e.currentTarget.style.color = navActiveColor; }}
                    onMouseLeave={e => { if (!isActive) e.currentTarget.style.color = textSecondary; }}
                  >
                    {link.label}
                  </button>
                );
              })}

              <div className="pt-4 flex flex-col gap-3" style={{ borderTop: '1px solid var(--bm-border, ' + (isDark ? '#6B3E00' : '#C38C00') + ')' }}>
                <button
                  onClick={() => handleNavClick('/contact')}
                  className="w-full py-3 rounded-xl text-center text-xs font-bold uppercase tracking-wider shadow-lg"
                  style={{
                    background: 'var(--bm-shape-btn, #E2AA00)',
                    color: 'var(--bm-btn-text, #250C00)',
                  }}
                >
                  Hire Me Now
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
