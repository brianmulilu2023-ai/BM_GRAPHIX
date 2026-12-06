import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Preloader() {
  const [loading, setLoading] = useState(() => {
    try {
      return !sessionStorage.getItem('bm_has_preloaded');
    } catch {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!loading) return;

    // Fast, non-stalling progress sweep so hero paints promptly on first visit
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setLoading(false);
            try {
              sessionStorage.setItem('bm_has_preloaded', 'true');
            } catch {
              // ignore
            }
          }, 120);
          return 100;
        }
        return Math.min(100, prev + 34);
      });
    }, 55);

    return () => clearInterval(interval);
  }, [loading]);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-[#0A0A0A] text-[#F5F1E8]"
        >
          {/* Subtle Background Glow */}
          <div className="absolute w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

          {/* Logo Animation */}
          <motion.div
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="relative mb-8 text-center"
          >
            <div className="relative inline-block">
              <div className="relative flex items-center justify-center w-44 md:w-56 h-44 md:h-56 overflow-hidden">
                <img
                  src="/assets/logo/BM_OFFICIAL_LOGO.webp"
                  alt="BM Graphix"
                  decoding="async"
                  className="w-full h-full object-contain filter drop-shadow-[0_8px_30px_rgba(212,175,55,0.4)]"
                />
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-[#F5D77A]/20 to-transparent pointer-events-none"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                />
              </div>
            </div>

            <p className="mt-4 font-display font-medium text-xs tracking-[0.3em] uppercase text-[#F5D77A]/80">
              Designs That Move People
            </p>
          </motion.div>

          {/* Golden Progress Bar */}
          <div className="w-48 md:w-64 h-[2px] bg-neutral-900 rounded-full overflow-hidden relative">
            <motion.div
              className="h-full bg-gradient-to-r from-[#B8860B] via-[#F5D77A] to-[#D4AF37] shadow-[0_0_12px_#D4AF37]"
              style={{ width: `${progress}%` }}
              transition={{ ease: 'easeOut', duration: 0.1 }}
            />
          </div>

          <div className="mt-3 text-[11px] font-mono text-[#8A8A8A] tracking-wider">
            {progress}%
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
