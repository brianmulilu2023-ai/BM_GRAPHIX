import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Play, Volume2, VolumeX } from 'lucide-react';
import { useProjects } from '../context/ProjectContext';
import { isVideoSource, resolveSafeVideoUrl } from '../utils/videoHelper';

/* ─────────────────────────────────────────────
   Typewriter hook
───────────────────────────────────────────── */
function useTypewriter(words, typeSpeed = 80, deleteSpeed = 45, pauseMs = 2400) {
  const [displayed, setDisplayed] = useState('');
  const [wordIdx, setWordIdx] = useState(0);
  const [phase, setPhase] = useState('typing');
  const t = useRef(null);

  useEffect(() => {
    const word = words[wordIdx];
    const tick = () => {
      if (phase === 'typing') {
        setDisplayed((prev) => {
          const next = word.slice(0, prev.length + 1);
          if (next === word) setPhase('pausing');
          return next;
        });
      } else if (phase === 'pausing') {
        t.current = setTimeout(() => setPhase('deleting'), pauseMs);
        return;
      } else {
        setDisplayed((prev) => {
          const next = prev.slice(0, prev.length - 1);
          if (next === '') { setWordIdx((i) => (i + 1) % words.length); setPhase('typing'); }
          return next;
        });
      }
    };
    const delay = phase === 'typing' ? typeSpeed : phase === 'deleting' ? deleteSpeed : 0;
    t.current = setTimeout(tick, delay);
    return () => clearTimeout(t.current);
  }, [displayed, phase, wordIdx, words, typeSpeed, deleteSpeed, pauseMs]);

  return displayed;
}

/* ─────────────────────────────────────────────
   Kibochi-style sliding image column
   alternating: odd columns slide UP, even slide DOWN
───────────────────────────────────────────── */
const ALL_BG_IMAGES = [
  '/assets/projects/zenia.jpeg',
  '/assets/projects/kasyoki.jpeg',
  '/assets/projects/cleo.jpeg',
  '/assets/projects/event-mb.jpeg',
  '/assets/projects/manipulation.jpeg',
  '/assets/projects/sharon.jpeg',
  '/assets/projects/joyce.jpeg',
  '/assets/projects/lydia.jpeg',
  '/assets/projects/cosmas.jpeg',
  '/assets/projects/paul.jpeg',
  '/assets/projects/music-live.jpeg',
  '/assets/projects/conference-summit.jpeg',
  '/assets/projects/youth-vibes.jpeg',
  '/assets/projects/worship-night.jpeg',
  '/assets/projects/event-gala.jpeg',
  '/assets/projects/creative-flyer.jpeg',
];

// Split images into N columns, repeating to fill
function getColumn(colIdx, total, perCol) {
  const imgs = [];
  for (let i = 0; i < perCol; i++) {
    imgs.push(ALL_BG_IMAGES[(colIdx * 3 + i) % ALL_BG_IMAGES.length]);
  }
  // Duplicate for seamless loop
  return [...imgs, ...imgs];
}

function ImageColumn({ images, direction = 'up', speed = 40, delay = 0 }) {
  return (
    <div className="hero-img-column" style={{ animationDelay: `${delay}s` }}>
      <div
        className={`hero-img-track hero-img-track--${direction}`}
        style={{ '--col-speed': `${speed}s` }}
      >
        {images.map((src, i) => (
          <div key={i} className="hero-img-cell">
            <img src={src} alt="" loading="lazy" className="hero-img-cell-img" />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────
   Floating skill chip
───────────────────────────────────────────── */
function FloatingChip({ label, emoji, style, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.7, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: [0, -8, 0] }}
      transition={{
        opacity: { duration: 0.5, delay },
        scale: { duration: 0.5, delay },
        y: { duration: 3.5, delay: delay + 0.5, repeat: Infinity, ease: 'easeInOut' },
      }}
      className="hero-chip"
      style={style}
    >
      {emoji && <span>{emoji}</span>}
      {label}
    </motion.div>
  );
}

/* ─────────────────────────────────────────────
   Trust avatars
───────────────────────────────────────────── */
const TRUST_IMGS = [
  '/assets/projects/cleo.jpeg',
  '/assets/projects/kasyoki.jpeg',
  '/assets/projects/paul.jpeg',
  '/assets/projects/joyce.jpeg',
];

/* ─────────────────────────────────────────────
   Showcase card (right side) — Dynamic Admin Customizable
───────────────────────────────────────────── */
const DEFAULT_SHOWCASE = [
  { id: 'sc-1', src: '/assets/projects/zenia.jpeg',      label: 'Motion Identity' },
  { id: 'sc-2', src: '/assets/projects/kasyoki.jpeg',    label: 'Concert Key Art' },
  { id: 'sc-3', src: '/assets/projects/cleo.jpeg',       label: 'Fashion Campaign' },
  { id: 'sc-4', src: '/assets/projects/event-mb.jpeg',   label: 'Event Promo' },
  { id: 'sc-5', src: '/assets/projects/manipulation.jpeg', label: 'Digital Art' },
];

export function HeroShowcasePhone({
  showcaseList = DEFAULT_SHOWCASE,
  rotationSpeed = 3200,
  activeIndex: controlledIndex,
  onIndexChange,
  containerClassName = '',
}) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const videoRef = useRef(null);

  const isControlled = typeof controlledIndex === 'number';
  const rawIndex = isControlled ? controlledIndex : internalIndex;
  const count = showcaseList?.length || 0;
  const activeIndex = count > 0 ? rawIndex % count : 0;
  const activeSlide = showcaseList?.[activeIndex] || showcaseList?.[0];

  const selectIndex = useCallback(
    (nextIndexOrUpdater) => {
      if (count === 0) return;
      if (isControlled) {
        if (onIndexChange) {
          const next =
            typeof nextIndexOrUpdater === 'function'
              ? nextIndexOrUpdater(activeIndex)
              : nextIndexOrUpdater;
          onIndexChange(((next % count) + count) % count);
        }
      } else {
        setInternalIndex((prev) => {
          const base = prev % count;
          const next =
            typeof nextIndexOrUpdater === 'function' ? nextIndexOrUpdater(base) : nextIndexOrUpdater;
          return ((next % count) + count) % count;
        });
      }
    },
    [count, isControlled, onIndexChange, activeIndex]
  );

  const isVideo = activeSlide
    ? isVideoSource(activeSlide.src, activeSlide.mediaType || activeSlide.type)
    : false;

  const resolvedMediaSrc = useMemo(() => {
    if (!activeSlide?.src) return '';
    return isVideo ? resolveSafeVideoUrl(activeSlide.src) : activeSlide.src;
  }, [activeSlide?.src, isVideo]);

  // Reset per-slide video state when active slide changes
  useEffect(() => {
    setIsPaused(false);
    setVideoError(false);
  }, [activeIndex, resolvedMediaSrc]);

  // Auto-play active video reliably on mount/slide change
  useEffect(() => {
    if (!isVideo || !videoRef.current || !resolvedMediaSrc) return;
    const el = videoRef.current;
    el.muted = isMuted;
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        // Fallback: keep muted autoplay compliant if browser blocked unmuted playback
        el.muted = true;
        setIsMuted(true);
        el.play().catch(() => {});
      });
    }
  }, [isVideo, resolvedMediaSrc, isMuted]);

  // Image auto-rotation timer (pauses for active videos, which advance via onEnded)
  useEffect(() => {
    if (count <= 1) return;
    if (isVideo && !videoError) return;
    const t = setTimeout(() => {
      selectIndex((i) => (i + 1) % count);
    }, rotationSpeed);
    return () => clearTimeout(t);
  }, [count, isVideo, videoError, rotationSpeed, activeIndex, selectIndex]);

  if (!activeSlide) return null;

  const toggleVideoPlay = (e) => {
    e.stopPropagation();
    const el = videoRef.current;
    if (!el) return;
    if (el.paused) {
      el.play().then(() => setIsPaused(false)).catch(() => {});
    } else {
      el.pause();
      setIsPaused(true);
    }
  };

  const toggleMute = (e) => {
    e.stopPropagation();
    const el = videoRef.current;
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (el) {
      el.muted = nextMuted;
    }
  };

  const ambientBackdropUrl = isVideo ? activeSlide.poster || '' : activeSlide.src;

  return (
    <div className={`hero-iphone-container ${containerClassName}`.trim()}>
      {/* iPhone Outer Hardware Chassis with Side Buttons & Chamfer */}
      <div className="hero-iphone-frame hero-showcase-card">
        {/* Hardware Side Buttons */}
        <div className="hero-iphone-btn-action" aria-hidden="true" />
        <div className="hero-iphone-btn-volume-up" aria-hidden="true" />
        <div className="hero-iphone-btn-volume-down" aria-hidden="true" />
        <div className="hero-iphone-btn-power" aria-hidden="true" />

        {/* Outer Metallic / Gold Edge Beam */}
        <div className="hero-card-beam" />

        {/* iPhone Inner Screen */}
        <div className="hero-iphone-screen">
          {/* Top Status Bar & Dynamic Island */}
          <div className="hero-iphone-status-bar" aria-hidden="true">
            <span className="hero-iphone-time">9:41</span>

            {/* Dynamic Island with Camera & Sensor */}
            <div className="hero-iphone-dynamic-island">
              <span className="hero-iphone-camera-dot" />
              <span className="hero-iphone-sensor-dot" />
            </div>

            {/* Signal & Battery Icons */}
            <div className="hero-iphone-status-icons">
              <div className="hero-iphone-signal">
                <span /><span /><span /><span />
              </div>
              <div className="hero-iphone-battery">
                <div className="hero-iphone-battery-level" />
              </div>
            </div>
          </div>

          {/* Ambient dynamic glow matching active artwork or video poster */}
          <AnimatePresence mode="wait">
            <motion.div
              key={`ambient-${activeSlide.id || activeSlide.src || activeIndex}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.55 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="hero-iphone-ambient-bg"
              style={
                ambientBackdropUrl
                  ? { backgroundImage: `url(${ambientBackdropUrl})` }
                  : {
                      background:
                        'radial-gradient(circle at 50% 45%, rgba(226, 170, 0, 0.35), rgba(10, 10, 10, 0.96) 72%)',
                    }
              }
            />
          </AnimatePresence>

          {/* Mute / Unmute Button for Active Video */}
          {isVideo && !videoError && (
            <button
              type="button"
              onClick={toggleMute}
              className="hero-iphone-video-mute"
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              title={isMuted ? 'Unmute video' : 'Mute video'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          )}

          {/* Active Artwork or Video Display Area — Scaled & Fitted to iPhone Screen */}
          <div className="hero-iphone-art-stage">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id || activeSlide.src || activeIndex}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.04 }}
                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                className="hero-iphone-art-card"
              >
                {isVideo && !videoError ? (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <video
                      ref={videoRef}
                      key={resolvedMediaSrc}
                      src={resolvedMediaSrc}
                      poster={activeSlide.poster || undefined}
                      autoPlay
                      muted={isMuted}
                      loop={count <= 1}
                      playsInline
                      webkit-playsinline="true"
                      x5-playsinline="true"
                      preload="auto"
                      onClick={toggleVideoPlay}
                      onPlay={() => setIsPaused(false)}
                      onPause={() => setIsPaused(true)}
                      onEnded={() => {
                        if (count > 1) {
                          selectIndex((i) => (i + 1) % count);
                        }
                      }}
                      onError={() => setVideoError(true)}
                      className="hero-iphone-art-video"
                    />
                    {isPaused && (
                      <div className="hero-iphone-video-play-indicator">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    <img
                      src={videoError && activeSlide.poster ? activeSlide.poster : activeSlide.src}
                      alt={activeSlide.label || 'BM Graphix Masterpiece'}
                      className="hero-iphone-art-img"
                      loading="eager"
                    />
                    <div className="hero-iphone-art-shine" />
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Active Artwork Category Pill */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id || activeSlide.label || activeIndex}
              initial={{ opacity: 0, y: 8, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.95 }}
              transition={{ duration: 0.35 }}
              className="hero-card-label"
            >
              <span className="hero-card-label-dot" />
              {activeSlide.label}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Controls: Slide Dots & Apple Home Indicator Bar */}
          <div className="hero-iphone-bottom">
            {count > 1 && (
              <div className="hero-card-dots">
                {showcaseList.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => selectIndex(i)}
                    className={`hero-card-dot${i === activeIndex ? ' hero-card-dot--active' : ''}`}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
            {/* Apple Home Bar */}
            <div className="hero-iphone-home-bar" aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ShowcaseCard() {
  const { siteSettings } = useProjects();
  const showcaseList = useMemo(() => {
    if (Array.isArray(siteSettings?.heroShowcaseItems) && siteSettings.heroShowcaseItems.length > 0) {
      return siteSettings.heroShowcaseItems;
    }
    return DEFAULT_SHOWCASE;
  }, [siteSettings?.heroShowcaseItems]);

  const rotationSpeed =
    typeof siteSettings?.heroShowcaseInterval === 'number' && siteSettings.heroShowcaseInterval >= 1500
      ? siteSettings.heroShowcaseInterval
      : 3200;

  return <HeroShowcasePhone showcaseList={showcaseList} rotationSpeed={rotationSpeed} />;
}

/* ═══════════════════════════════════════════
   MAIN HERO COMPONENT
═══════════════════════════════════════════ */
const COLUMNS = [
  { dir: 'up',   speed: 38, delay: 0   },
  { dir: 'down', speed: 44, delay: 0.8 },
  { dir: 'up',   speed: 36, delay: 1.5 },
  { dir: 'down', speed: 42, delay: 0.3 },
  { dir: 'up',   speed: 40, delay: 1.1 },
  { dir: 'down', speed: 35, delay: 0.6 },
];

export default function HeroSection({ navigate }) {
  const { siteSettings } = useProjects();
  const heroBgSrc = siteSettings?.heroBgImage || '/assets/nairobi-cbd.jpg';
  const rotatingWords = ['Motion Graphics', 'Brand Identity', 'Poster Art', 'Video Animation', 'Broadcast Design'];
  const typed = useTypewriter(rotatingWords);

  return (
    <section className="hero-section">

      {/* ══ NAIROBI CBD / CUSTOM HERO SKYLINE BACKDROP — HIGH CLARITY & VISIBILITY ══ */}
      <div className="hero-nairobi-backdrop" aria-hidden="true">
        <img
          src={heroBgSrc}
          alt=""
          className="hero-nairobi-img"
        />
        <div className="hero-nairobi-overlay" />
      </div>

      {/* ══ KIBOCHI-STYLE SCROLLING IMAGE GRID BACKGROUND ══ */}
      <div className="hero-bg-grid-wrap" aria-hidden="true">
        {COLUMNS.map((col, i) => (
          <ImageColumn
            key={i}
            images={getColumn(i, COLUMNS.length, 5)}
            direction={col.dir}
            speed={col.speed}
            delay={col.delay}
          />
        ))}
        {/* Dark overlay — gradient from dark left to transparent right */}
        <div className="hero-bg-overlay" />
        {/* Extra gold ambient glow */}
        <div className="hero-bg-orb hero-bg-orb--gold" />
      </div>

      {/* ══ FOREGROUND CONTENT ══ */}
      <div className="hero-inner">

        {/* ── LEFT COLUMN ── */}
        <div className="hero-left">

          {/* Brand Crest & Availability badge */}
          <div className="flex items-center gap-3.5">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 shrink-0"
            >
              <img
                src="/assets/logo/BM_OFFICIAL_LOGO.png"
                alt="BM Graphix Official Logo"
                className="w-full h-full object-contain filter drop-shadow-[0_4px_16px_rgba(212,175,55,0.3)]"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="hero-avail-badge"
            >
              <span className="hero-avail-dot" />
              Available for Projects
            </motion.div>
          </div>



          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15 }}
            className="hero-headline"
          >
            Visual Art That <br />
            <span className="gold-gradient-text">Moves People.</span>
          </motion.h1>

          {/* Typewriter */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="hero-typewriter-row"
          >
            <span className="hero-typewriter-prefix">Specialising in</span>
            <span className="hero-typewriter-text">
              {typed}
              <span className="hero-cursor">|</span>
            </span>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="hero-subtitle"
          >
            Senior graphic designer &amp; motion artist based in Nairobi, Kenya — crafting unforgettable visual identities, iconic poster art, and cinema-grade motion graphics for visionary brands across East Africa.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.45 }}
            className="hero-cta-row"
          >
            <button onClick={() => navigate('/work')} className="hero-btn-primary group">
              <span>View My Work</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
            <button onClick={() => navigate('/contact')} className="hero-btn-secondary">
              <span>Hire Me</span>
              <ArrowUpRight className="w-4 h-4 text-[#D4AF37]" />
            </button>
          </motion.div>

          {/* Trust bar */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="hero-trust-bar"
          >
            <div className="hero-trust-avatars">
              {TRUST_IMGS.map((src, i) => (
                <img key={i} src={src} alt="client" className="hero-trust-avatar"
                  style={{ zIndex: TRUST_IMGS.length - i }} />
              ))}
            </div>
            <div className="hero-trust-text">
              <span className="hero-trust-count">40+ Brands</span>
              <span className="hero-trust-sub">trusted across East Africa</span>
            </div>
          </motion.div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
          className="hero-right"
        >
          <FloatingChip label="After Effects" emoji="✦" delay={0.7}
            style={{ top: '8%', left: '-10%' }} />
          <FloatingChip label="Motion Graphics" emoji="🎬" delay={0.9}
            style={{ top: '18%', right: '-8%' }} />
          <FloatingChip label="5yr+ XP" emoji="⚡" delay={1.1}
            style={{ bottom: '22%', left: '-12%' }} />
          <FloatingChip label="Cinema 4D" emoji="🎨" delay={1.3}
            style={{ bottom: '10%', right: '-6%' }} />
          <ShowcaseCard />
        </motion.div>
      </div>

      {/* ══ SCROLL CUE ══ */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.3, duration: 0.6 }}
        className="hero-scroll-cue"
      >
        <div className="hero-scroll-line" />
        <span>Scroll to explore</span>
      </motion.div>
    </section>
  );
}
