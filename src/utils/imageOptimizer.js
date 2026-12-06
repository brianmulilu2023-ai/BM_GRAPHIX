/**
 * Responsive WebP Image Manifest & Helper
 * Maps local /assets/* JPEG/PNG paths to pre-compressed WebP and mobile (-sm.webp) variants
 * while preserving original files as fallbacks and leaving external/data URLs untouched.
 */

const WEBP_MANIFEST = {
  '/assets/nairobi-cbd.jpg': {
    webp: '/assets/nairobi-cbd.webp',
    sm: '/assets/nairobi-cbd-sm.webp',
    w: 1376,
    smW: 768,
  },
  '/assets/brian-mulilu.jpg': {
    webp: '/assets/brian-mulilu.webp',
    sm: '/assets/brian-mulilu-sm.webp',
    w: 898,
    smW: 420,
  },
  '/assets/designer-photo.jpg': {
    webp: '/assets/designer-photo.webp',
    sm: '/assets/designer-photo-sm.webp',
    w: 898,
    smW: 420,
  },
  '/assets/lab.jpg': {
    webp: '/assets/lab.webp',
    sm: '/assets/lab-sm.webp',
    w: 800,
    smW: 420,
  },
  '/assets/lap.jpg': {
    webp: '/assets/lap.webp',
    sm: '/assets/lap-sm.webp',
    w: 800,
    smW: 420,
  },
  '/assets/logo/BM_OFFICIAL_LOGO.png': {
    webp: '/assets/logo/BM_OFFICIAL_LOGO.webp',
    sm: '/assets/logo/BM_OFFICIAL_LOGO-sm.webp',
    w: 512,
    smW: 256,
  },
  '/assets/logo/BM_ICON_GOLD.png': {
    webp: '/assets/logo/BM_ICON_GOLD.webp',
    sm: '/assets/logo/BM_ICON_GOLD-sm.webp',
    w: 512,
    smW: 256,
  },
  '/assets/logo/BM_LOGO_GOLD.png': {
    webp: '/assets/logo/BM_LOGO_GOLD.webp',
    sm: '/assets/logo/BM_LOGO_GOLD-sm.webp',
    w: 501,
    smW: 256,
  },
  '/assets/BM_BLCK.png': {
    webp: '/assets/BM_BLCK.webp',
    sm: '/assets/BM_BLCK-sm.webp',
    w: 512,
    smW: 256,
  },
  '/assets/projects/album-launch.jpeg': {
    webp: '/assets/projects/album-launch.webp',
    sm: '/assets/projects/album-launch-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/church-service.jpeg': {
    webp: '/assets/projects/church-service.webp',
    sm: '/assets/projects/church-service-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/cleo.jpeg': {
    webp: '/assets/projects/cleo.webp',
    sm: '/assets/projects/cleo-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/conference-summit.jpeg': {
    webp: '/assets/projects/conference-summit.webp',
    sm: '/assets/projects/conference-summit-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/cosmas.jpeg': {
    webp: '/assets/projects/cosmas.webp',
    sm: '/assets/projects/cosmas-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/creative-flyer.jpeg': {
    webp: '/assets/projects/creative-flyer.webp',
    sm: '/assets/projects/creative-flyer-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/event-gala.jpeg': {
    webp: '/assets/projects/event-gala.webp',
    sm: '/assets/projects/event-gala-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/event-mb.jpeg': {
    webp: '/assets/projects/event-mb.webp',
    sm: '/assets/projects/event-mb-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/joyce.jpeg': {
    webp: '/assets/projects/joyce.webp',
    sm: '/assets/projects/joyce-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/kasyoki.jpeg': {
    webp: '/assets/projects/kasyoki.webp',
    sm: '/assets/projects/kasyoki-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/lydia.jpeg': {
    webp: '/assets/projects/lydia.webp',
    sm: '/assets/projects/lydia-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/manipulation.jpeg': {
    webp: '/assets/projects/manipulation.webp',
    sm: '/assets/projects/manipulation-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/music-live.jpeg': {
    webp: '/assets/projects/music-live.webp',
    sm: '/assets/projects/music-live-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/paul.jpeg': {
    webp: '/assets/projects/paul.webp',
    sm: '/assets/projects/paul-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/sharon.jpeg': {
    webp: '/assets/projects/sharon.webp',
    sm: '/assets/projects/sharon-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/worship-night.jpeg': {
    webp: '/assets/projects/worship-night.webp',
    sm: '/assets/projects/worship-night-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/youth-vibes.jpeg': {
    webp: '/assets/projects/youth-vibes.webp',
    sm: '/assets/projects/youth-vibes-sm.webp',
    w: 1000,
    smW: 480,
  },
  '/assets/projects/zenia.jpeg': {
    webp: '/assets/projects/zenia.webp',
    sm: '/assets/projects/zenia-sm.webp',
    w: 1000,
    smW: 480,
  },
};

// Also support /assets/brian-mulilu.jpeg alias
WEBP_MANIFEST['/assets/brian-mulilu.jpeg'] = WEBP_MANIFEST['/assets/brian-mulilu.jpg'];

export function getOptimizedImageUrl(src, variant = 'desktop') {
  if (!src || typeof src !== 'string') return src;
  const entry = WEBP_MANIFEST[src];
  if (!entry) return src;
  return variant === 'mobile' || variant === 'sm' ? entry.sm : entry.webp;
}

export function getImageSrcSet(src) {
  if (!src || typeof src !== 'string') return undefined;
  const entry = WEBP_MANIFEST[src];
  if (!entry) return undefined;
  return `${entry.sm} ${entry.smW}w, ${entry.webp} ${entry.w}w`;
}
