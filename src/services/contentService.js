/**
 * Content Service
 * Manages extended content for:
 *   1. Our Process (/process)
 *   2. Client Testimonials (/testimonials)
 *   3. Pricing Packages (/pricing)
 *   4. The Creative Journal Blog (/blog & /blog/:slug)
 *
 * Persistence Strategy:
 *   - Tier 1: Supabase Cloud Database (dedicated tables or projects JSONB fallback)
 *   - Tier 2: LocalStorage / IndexedDB cache with auto-sync
 *   - Zero data loss: Schema deep-merge defaults ensure newly introduced keys are always valid.
 */

import { getSupabaseClient, isSupabaseConfigured } from '../utils/supabase';

const CONTENT_STORAGE_KEY = 'bm_extended_content_v1';

// ==============================================================================
// 1. DEFAULT OUR PROCESS CONTENT
// ==============================================================================
export const DEFAULT_PROCESS_STAGES = [
  {
    id: 'step-1',
    stageNumber: 1,
    title: 'Discovery & Consultation',
    tagline: 'Unpacking the Vision',
    description: 'We begin with an in-depth creative immersion into your brand narrative, target demographic, artistic aspirations, and technical specifications.',
    deliverables: ['Creative Brief Document', 'Brand Archetype Analysis', 'Project Scope & Deliverable Timeline', 'Budget & Milestone Agreement'],
    icon: 'Compass',
    estimatedTime: 'Day 1 — 2',
    displayOrder: 1,
    isActive: true
  },
  {
    id: 'step-2',
    stageNumber: 2,
    title: 'Research & Strategy',
    tagline: 'Deconstructing the Market',
    description: 'Deep market reconnaissance across East African and global trends, competitive benchmarking, typographic moodboards, and visual atmosphere curation.',
    deliverables: ['Visual Moodboard & Texture Palettes', 'Typography Specimen Curation', 'Competitive Landscape Audit', 'Art Direction Pitch'],
    icon: 'Search',
    estimatedTime: 'Day 3 — 4',
    displayOrder: 2,
    isActive: true
  },
  {
    id: 'step-3',
    stageNumber: 3,
    title: 'Concept Development',
    tagline: 'Translating Energy into Form',
    description: 'Transforming strategic insights into distinct visual directions. We explore composition wireframes, dynamic silhouette contrast, and thematic color harmonies.',
    deliverables: ['2-3 Distinct Design Concepts', 'Black & White Composition Sketches', 'Motion Choreography Wireframes', 'Core Aesthetic Rationales'],
    icon: 'Lightbulb',
    estimatedTime: 'Day 5 — 7',
    displayOrder: 3,
    isActive: true
  },
  {
    id: 'step-4',
    stageNumber: 4,
    title: 'Design & Development',
    tagline: 'Pixel-Perfect Execution',
    description: 'Bringing the chosen concept to life with surgical precision in Photoshop, Illustrator, After Effects, and Cinema 4D. Every gradient and lighting pass is handcrafted.',
    deliverables: ['High-Fidelity Master Artwork', 'Layered Multi-Depth Compositing', 'Cinema-Grade Lighting Effects', 'Broadcast-Ready Motion Renders'],
    icon: 'Layers',
    estimatedTime: 'Day 8 — 12',
    displayOrder: 4,
    isActive: true
  },
  {
    id: 'step-5',
    stageNumber: 5,
    title: 'Review & Refinement',
    tagline: 'Polishing to Perfection',
    description: 'Collaborative feedback cycles to hone typography tracking, color grading, visual hierarchy, and cross-platform visibility testing in daylight and dark modes.',
    deliverables: ['Interactive Client Review Session', 'Iterative Revision Passes', 'Micro-Adjustments & Edge Polish', 'Sign-Off Proof Approval'],
    icon: 'SlidersHorizontal',
    estimatedTime: 'Day 13 — 14',
    displayOrder: 5,
    isActive: true
  },
  {
    id: 'step-6',
    stageNumber: 6,
    title: 'Final Delivery',
    tagline: 'Unlocking Legacy Assets',
    description: 'Exporting comprehensive production assets in every required print, billboard, social, and broadcast format with master source files and brand guidelines.',
    deliverables: ['Ultra-High Res Print PDFs (CMYK/Bleed)', 'Optimized Digital Web/Social Assets (RGB)', 'ProRes / H.265 Alpha Motion Video Files', 'Full Layered Source Files (.PSD, .AI, .AEP)'],
    icon: 'CheckCircle2',
    estimatedTime: 'Day 15',
    displayOrder: 6,
    isActive: true
  }
];

export const DEFAULT_CREATIVE_PRINCIPLES = [
  {
    id: 'cp-1',
    title: 'Intentional Precision',
    description: 'No accidental pixels or placeholder typography. Every vector curve, kerning pair, and lighting shadow has an explicit purpose.',
    icon: 'Target',
    displayOrder: 1
  },
  {
    id: 'cp-2',
    title: 'Cinematic Depth & Contrast',
    description: 'We craft graphics with atmospheric dimensional depth, volumetric lighting, and visceral textures that demand immediate attention.',
    icon: 'Sparkles',
    displayOrder: 2
  },
  {
    id: 'cp-3',
    title: 'Cross-Medium Adaptability',
    description: 'Artwork engineered to translate seamlessly from a 5-inch smartphone feed to a 20-meter highway LED billboard without losing fidelity.',
    icon: 'Smartphone',
    displayOrder: 3
  },
  {
    id: 'cp-4',
    title: 'Cultural Resonance & Authority',
    description: 'Rooted in contemporary African creative vibrancy while commanding international broadcast standards and luxury aesthetic confidence.',
    icon: 'Crown',
    displayOrder: 4
  }
];

export const DEFAULT_PROCESS_FAQS = [
  {
    id: 'faq-1',
    question: 'How long does a standard graphic design project take from start to finish?',
    answer: 'Standard projects like concert key visuals, event flyers, or single campaigns typically take 3 to 5 business days. Comprehensive brand identity suites or complex broadcast motion packages take between 10 to 18 business days. We also offer expedited 24-48 hour rush delivery for high-priority commissions.',
    category: 'Timelines'
  },
  {
    id: 'faq-2',
    question: 'What file formats will I receive upon project completion?',
    answer: 'You receive all industry-standard production formats: Vector files (AI, EPS, SVG), Print-ready PDFs with bleed & CMYK profiles, lossless PNGs with alpha transparency, web-optimized JPEGs/WebP, and 4K ProRes 4444 / MP4 for motion graphics. Layered source files are included with commercial packages.',
    category: 'Deliverables'
  },
  {
    id: 'faq-3',
    question: 'How do revisions work if I need changes to the artwork?',
    answer: 'Every design package includes dedicated revision rounds (or unlimited minor tweaks for premium tiers). During the Review & Refinement stage, we collect your specific notes and adjust typography, color grading, or elements until you are 100% satisfied.',
    category: 'Revisions'
  },
  {
    id: 'faq-4',
    question: 'How do payments work for commissions?',
    answer: 'Standard engagements operate on a 50% initial commitment deposit to secure scheduling on our studio calendar, with the remaining 50% balance cleared upon final design sign-off before full-resolution source file release. We accept M-Pesa, Bank Transfer (EFT/RTGS), and International wire transfers.',
    category: 'Payments'
  },
  {
    id: 'faq-5',
    question: 'Can you work with strict brand guidelines and existing corporate identities?',
    answer: 'Absolutely. We regularly design for corporate entities, media houses, and international NGOs where brand consistency, Pantone color matching, and strict typography rules are mandatory.',
    category: 'Branding'
  }
];

// ==============================================================================
// 2. DEFAULT CLIENT TESTIMONIALS
// ==============================================================================
export const DEFAULT_TESTIMONIALS = [
  {
    id: 'test-1',
    clientName: 'Kevin Mwangi',
    clientRole: 'Creative Director',
    company: 'Nexus Media Kenya',
    avatarUrl: '/assets/projects/avatar-kevin.jpg',
    serviceReceived: 'Broadcast Motion Identity',
    content: 'Brian Mulilu is in a league of his own. The motion packages he engineered for our prime-time coverage completely transformed our television broadcast. Clean typography, dynamic pacing, and cinema-grade lighting.',
    rating: 5,
    isFeatured: true,
    isApproved: true,
    displayOrder: 1,
    submittedAt: '2026-02-14T10:30:00.000Z'
  },
  {
    id: 'test-2',
    clientName: 'Faith Wanjiku',
    clientRole: 'Head of Brand & Communications',
    company: 'Aura Luxury Apparel',
    avatarUrl: '/assets/projects/avatar-faith.jpg',
    serviceReceived: 'Luxury Brand Identity & Editorial Posters',
    content: 'BM Graphix delivered a visual identity that captured the soul of our high-fashion rollout. The posters generated massive engagement on our socials and billboard spots. Outstanding communication and punctuality.',
    rating: 5,
    isFeatured: true,
    isApproved: true,
    displayOrder: 2,
    submittedAt: '2026-03-01T14:20:00.000Z'
  },
  {
    id: 'test-3',
    clientName: 'Pastor David Karanja',
    clientRole: 'Events & Media Lead',
    company: 'Worship Alive Ministries',
    avatarUrl: '/assets/projects/avatar-david.jpg',
    serviceReceived: 'Concert Key Visual & Event Promo',
    content: 'The concert flyer and screen visuals crafted for our Mbaka Orea worship experience sold out all VIP sections in under 48 hours. People kept asking who designed the artwork. Brian is truly gifted.',
    rating: 5,
    isFeatured: true,
    isApproved: true,
    displayOrder: 3,
    submittedAt: '2026-01-20T08:15:00.000Z'
  },
  {
    id: 'test-4',
    clientName: 'Michael Odhiambo',
    clientRole: 'Founder & CEO',
    company: 'Apex Digital Solutions',
    avatarUrl: '',
    serviceReceived: 'Brand Identity & Corporate Stationery',
    content: 'Surgical attention to detail. We were blown away by the depth of the concept presentations. BM Graphix gave our tech startup an authoritative, world-class appearance from day one.',
    rating: 5,
    isFeatured: false,
    isApproved: true,
    displayOrder: 4,
    submittedAt: '2025-11-12T16:45:00.000Z'
  }
];

// ==============================================================================
// 3. DEFAULT PRICING PACKAGES
// ==============================================================================
export const DEFAULT_PRICING_PACKAGES = [
  // Category 1: Social Media Design
  {
    id: 'price-sm-1',
    name: 'Social Media Starter Pack',
    category: 'Social Media Design',
    price: 15000,
    currency: 'KES',
    billingType: 'per-package',
    description: 'High-impact branded templates and promotional graphics crafted to elevate your daily feed aesthetics.',
    includedServices: [
      '6 Bespoke Social Media Posts / Banners',
      'Matching Story & Reel Covers',
      'Optimized 1:1 Square & 9:16 Vertical Ratios',
      'Typography & Color Palette Standardization',
      'Commercial Usage License'
    ],
    revisionsCount: '3 Revision Rounds',
    deliveryTimeframe: '3-4 Business Days',
    isFeatured: false,
    isAvailable: true,
    displayOrder: 1
  },
  {
    id: 'price-sm-2',
    name: 'Social Media Growth Pro',
    category: 'Social Media Design',
    price: 32000,
    currency: 'KES',
    billingType: 'per-month',
    description: 'Complete monthly visual firepower for ambitious brands looking to dominate Instagram, LinkedIn, and X.',
    includedServices: [
      '15 Custom Design Posts + Carousels',
      'Animated Micro-Motion Graphic Highlights',
      'Branded Grid Layout & Highlight Icons',
      'High-Conversion Ad Banners (Meta/Google)',
      'Layered Source Files (.PSD/.AI)'
    ],
    revisionsCount: 'Unlimited Minor Revisions',
    deliveryTimeframe: 'Scheduled Monthly Batch',
    isFeatured: true,
    isAvailable: true,
    displayOrder: 2
  },

  // Category 2: Logo Design & Branding
  {
    id: 'price-brand-1',
    name: 'Essential Identity Suite',
    category: 'Logo Design and Branding',
    price: 25000,
    currency: 'KES',
    billingType: 'one-time',
    description: 'Foundational visual branding for emerging businesses seeking an authentic and memorable emblem.',
    includedServices: [
      '3 Distinct Logo Concepts (Primary & Secondary)',
      'Brand Color Palette & Typographic System',
      'High-Res Vector Exports (SVG, EPS, PDF, PNG)',
      'Favicon & Social Media Profile Assets',
      '1-Page Quick Brand Guide Card'
    ],
    revisionsCount: '4 Revision Rounds',
    deliveryTimeframe: '5-7 Business Days',
    isFeatured: false,
    isAvailable: true,
    displayOrder: 3
  },
  {
    id: 'price-brand-2',
    name: 'Enterprise Brand Mastery',
    category: 'Logo Design and Branding',
    price: 65000,
    currency: 'KES',
    billingType: 'one-time',
    description: 'A comprehensive brand universe rollout engineered to position your enterprise as an industry leader.',
    includedServices: [
      '5 Master Conceptual Directions',
      'Full Brand Guidelines Book (30+ Pages)',
      '3D Logo Emboss & Metallic Texturing',
      'Complete Stationery Suite (Cards, Letterhead, Envelope)',
      'Animated 4K Logo Reveal Stinger',
      'Full Intellectual Property Rights Transfer'
    ],
    revisionsCount: 'Unlimited Revisions Until Perfection',
    deliveryTimeframe: '10-14 Business Days',
    isFeatured: true,
    isAvailable: true,
    displayOrder: 4
  },

  // Category 3: Posters & Flyers
  {
    id: 'price-poster-1',
    name: 'Single Key Visual Event Flyer',
    category: 'Posters and Flyers',
    price: 8500,
    currency: 'KES',
    billingType: 'one-time',
    description: 'Viral poster art engineered for nightlife, corporate galas, church conferences, or sports tournaments.',
    includedServices: [
      '1 Bespoke High-Resolution Artwork',
      'Custom Creative Typographic Hierarchy',
      'Print-Ready 300 DPI PDF with Bleed',
      'Web & WhatsApp Flyer Dimension Optimizations',
      'Photo Retouching & Lighting Integration'
    ],
    revisionsCount: '3 Revision Rounds',
    deliveryTimeframe: '48 Hours Turnaround',
    isFeatured: false,
    isAvailable: true,
    displayOrder: 5
  },
  {
    id: 'price-poster-2',
    name: 'Concert & Tour Key Art Suite',
    category: 'Posters and Flyers',
    price: 22000,
    currency: 'KES',
    billingType: 'one-time',
    description: 'Cinema-grade key artwork package designed to sell out stadiums, festivals, and major tours.',
    includedServices: [
      'Master Concert Poster Artwork',
      'Artist Lineup & Sponsor Version Adaptations',
      'Digital Billboard & Highway Format Resizes',
      'VIP Pass & Ticket Mockup Graphics',
      'Motion Promo Teaser Graphic Integration'
    ],
    revisionsCount: '5 Revision Rounds',
    deliveryTimeframe: '3-5 Business Days',
    isFeatured: true,
    isAvailable: true,
    displayOrder: 6
  },

  // Category 4: Banners and Billboards
  {
    id: 'price-billboard-1',
    name: 'Large-Format Billboard & Banner',
    category: 'Banners and Billboards',
    price: 18000,
    currency: 'KES',
    billingType: 'one-time',
    description: 'High-visibility billboard designs engineered for instant legibility at high speeds and long distances.',
    includedServices: [
      'Large-Format Billboard Layout (Highway / Gantry)',
      'Roll-up / Pull-up Banners for Expos & Stages',
      'Exact Print Shop Color Calibration (CMYK)',
      'Direct Communication with Printing Vendors',
      'Scalable Vector Composition'
    ],
    revisionsCount: '3 Revision Rounds',
    deliveryTimeframe: '3-4 Business Days',
    isFeatured: false,
    isAvailable: true,
    displayOrder: 7
  },

  // Category 5: Business Stationery
  {
    id: 'price-stationery-1',
    name: 'Corporate Stationery Package',
    category: 'Business Stationery',
    price: 12500,
    currency: 'KES',
    billingType: 'one-time',
    description: 'Crisp corporate collateral that ensures your business cards, invoices, and letterheads command prestige.',
    includedServices: [
      'Double-Sided Luxury Business Card Design',
      'Official Letterhead (Print PDF + Word Template)',
      'Corporate Presentation Folder & Envelope',
      'Digital Invoice & Quotation Templates',
      'Executive Email Signature Graphic'
    ],
    revisionsCount: '3 Revision Rounds',
    deliveryTimeframe: '3 Business Days',
    isFeatured: false,
    isAvailable: true,
    displayOrder: 8
  },

  // Category 6: Motion Graphics
  {
    id: 'price-motion-1',
    name: 'Kinetic Motion Graphic Package',
    category: 'Motion Graphics',
    price: 38000,
    currency: 'KES',
    billingType: 'one-time',
    description: 'Kinetic typography, animated lower thirds, broadcast stingers, and dynamic video teasers.',
    includedServices: [
      '15 to 30-Second Commercial Motion Promo',
      'Custom Sound Design & Audio Sync',
      '4K ProRes 4444 Transparent Alpha Channel',
      'Vertical Reel / TikTok & 16:9 Landscape Versions',
      'Dynamic Typography & 3D Layer Compositing'
    ],
    revisionsCount: '3 Animation Rounds',
    deliveryTimeframe: '5-7 Business Days',
    isFeatured: true,
    isAvailable: true,
    displayOrder: 9
  },

  // Category 7: Custom Design Packages
  {
    id: 'price-custom-1',
    name: 'Dedicated Studio Retainer',
    category: 'Custom Design Packages',
    price: null, // Display "Request a Quote"
    currency: 'KES',
    billingType: 'per-month',
    description: 'Exclusive on-demand design partnership for corporations, media houses, or busy agencies requiring guaranteed priority turnaround.',
    includedServices: [
      'Dedicated Weekly Design Allocation',
      'Priority 24-Hour Queue Placement',
      'Direct Slack/WhatsApp VIP Access with Brian',
      'Covers Print, Motion, Branding & Digital',
      'Flexible Monthly Retainer Agreement'
    ],
    revisionsCount: 'Unlimited Priority Revisions',
    deliveryTimeframe: 'Ongoing Daily Support',
    isFeatured: false,
    isAvailable: true,
    displayOrder: 10
  }
];

// ==============================================================================
// 4. DEFAULT THE CREATIVE JOURNAL BLOG ARTICLES
// ==============================================================================
export const DEFAULT_BLOG_CATEGORIES = [
  'Graphic Design',
  'Branding',
  'Advertising',
  'Typography',
  'Colour Psychology',
  'Tutorials',
  'Business and Creativity',
  'Design Trends'
];

export const DEFAULT_BLOG_POSTS = [
  {
    id: 'blog-1',
    slug: 'the-anatomy-of-a-viral-concert-flyer',
    title: 'The Anatomy of a Viral Concert Flyer: Designing Key Art That Sells Out Arenas',
    subtitle: 'Why hierarchy, lighting contrast, and typography balance matter more than software tricks.',
    excerpt: 'Explore the architectural secrets behind engineering poster art that stops the scroll, commands street credibility, and drives sold-out ticket queues across Nairobi.',
    content: `
# The Anatomy of a Viral Concert Flyer

In an era where attention spans on Instagram and TikTok are measured in fractions of a second, an event poster is no longer just an informational bulletin. It is the **visual anchor of an experience**.

When someone scrolls past an event graphic, they decide within **0.4 seconds** whether the event is legitimate, prestigious, and worth their hard-earned money.

---

## 1. Visual Hierarchy: The Rule of Three Beats

Every masterpiece poster adheres to three distinct visual beats:

1. **The Hero Beat (First Glance):** The emotional focal point—usually the headlining artist, a 3D typographic lockup, or a dramatic key photo with rim lighting.
2. **The Context Beat (Second Glance):** The event title and date. This must be read instantly from 10 feet away or on a 2-inch phone thumbnail.
3. **The Action Beat (Third Glance):** The venue, ticket pricing, and booking call to action.

If all three elements compete at the same volume, **the design is whispering noise**. Contrast is king.

---

## 2. Atmospheric Lighting & Depth

Amateur posters place flat cutouts on dark gradient backgrounds. Cinema-grade poster art treats the composition like a physical film stage:
- **Rim Light & Backlight:** Highlighting hair and shoulders to separate subjects from background darkness.
- **Volumetric Fog & Dust Particles:** Adding atmospheric depth and texture.
- **Color Grading:** Unifying disparate artist photos into a cohesive dual-tone or luxury gold palette.

---

## 3. Typographic Authority

Typography is not merely text; it is architecture. When pairing bold condensed display serifs with clean sans-serif tracking, ensure tracking and leading are mathematically aligned.

At BM Graphix, we treat every poster as a permanent piece of gallery art. When your visual identity resonates with confidence, your audience responds with action.
    `,
    coverImage: '/assets/projects/kasyoki.jpeg',
    category: 'Graphic Design',
    tags: ['Poster Design', 'Event Key Art', 'Typography', 'Visual Hierarchy'],
    authorName: 'Brian Mulilu',
    authorRole: 'Founder & Lead Creative Director',
    authorAvatar: '/assets/brian-mulilu.jpg',
    readingTime: '5 min read',
    isPublished: true,
    isFeatured: true,
    viewsCount: 342,
    seoTitle: 'The Anatomy of a Viral Concert Flyer | BM Graphix Journal',
    seoDescription: 'Discover how Brian Mulilu engineers concert key visuals and posters that stop the scroll and sell out venues across East Africa.',
    publishedAt: '2026-02-18T09:00:00.000Z'
  },
  {
    id: 'blog-2',
    slug: 'the-psychology-of-gold-in-luxury-branding',
    title: 'The Psychology of Gold in Luxury Branding: Why High-Value Brands Command Respect',
    subtitle: 'Decoding how color perception, metallic sheen, and restrained minimalism establish instant prestige.',
    excerpt: 'Gold can look gaudy and cheap, or it can radiate cinematic royalty. Here is how master designers calibrate warm metallic hues to communicate wealth and legacy.',
    content: `
# The Psychology of Gold in Luxury Branding

Throughout human history, gold has symbolized immortality, excellence, and supreme craftsmanship. But in digital visual design, **gold is one of the hardest colors to master**.

Too saturated, and it looks like cheap yellow brass. Too desaturated, and it looks like dull beige mud.

---

## The BM Graphix Metallic Spectrum

To achieve an unmistakable luxury sheen on OLED displays and high-grade print, we balance three specific color wavelengths:
- **Primary Sovereign Gold (#E2AA00):** Rich, vibrant, and energetic.
- **Champagne Highlight (#FECD00):** Clean, luminescent light reflections.
- **Burnished Bronze Ochre (#8C5800):** Grounding shadow depth that prevents eye fatigue.

---

## Restraint: The Secret of True Prestige

The biggest mistake new designers make is turning everything gold. True luxury is defined by **restraint**. Gold only glows brilliantly when framed against deep obsidian blacks, charcoal textures, and ample breathing negative space.

When crafting brand assets for television or luxury events, we let gold act as the crown jewel—guiding the viewer's eye exactly where trust and value must be anchored.
    `,
    coverImage: '/assets/projects/zenia.jpeg',
    category: 'Colour Psychology',
    tags: ['Luxury Branding', 'Color Theory', 'Gold Palette', 'Identity Design'],
    authorName: 'Brian Mulilu',
    authorRole: 'Founder & Lead Creative Director',
    authorAvatar: '/assets/brian-mulilu.jpg',
    readingTime: '4 min read',
    isPublished: true,
    isFeatured: false,
    viewsCount: 285,
    seoTitle: 'The Psychology of Gold in Luxury Branding | BM Graphix',
    seoDescription: 'Learn how to master gold palettes, metallic lighting, and restrained color theory in modern digital and print graphic design.',
    publishedAt: '2026-02-24T11:30:00.000Z'
  },
  {
    id: 'blog-3',
    slug: 'motion-graphics-vs-static-design-why-brands-need-both',
    title: 'Motion Graphics vs. Static Design: Why Visionary Brands Need Kinetic Visual Systems',
    subtitle: 'Moving beyond static JPEGs into responsive, kinetic visual storytelling.',
    excerpt: 'Static design captures the core statement; motion graphics tells the full cinematic story. Discover how combining both unlocks exponential brand equity.',
    content: `
# Motion Graphics vs. Static Design

Ten years ago, a static poster and a business card were enough to establish a brand. Today, every screen is in motion—from LED billboards on Nairobi expressways to dynamic lower thirds on prime-time television broadcasts.

---

## The Power of the Living Logo

When a logo transitions from a 2D mark into a fluid 3D signature with particle acceleration and sound design, it triggers deeper neural retention in the viewer's mind.

At BM Graphix, we approach every visual identity as a **kinetic system**. Before we finalize a logo or event mark, we ask:
- *How does it enter the screen?*
- *How does light reflect across its surface?*
- *How does it settle into rest?*

By pairing static print mastery with fluid motion artistry, we ensure our clients stand out across every medium and screen dimension.
    `,
    coverImage: '/assets/projects/cleo.jpeg',
    category: 'Motion Graphics',
    tags: ['Motion Design', 'After Effects', 'Kinetic Typography', 'Broadcast'],
    authorName: 'Brian Mulilu',
    authorRole: 'Founder & Lead Creative Director',
    authorAvatar: '/assets/brian-mulilu.jpg',
    readingTime: '4 min read',
    isPublished: true,
    isFeatured: false,
    viewsCount: 198,
    seoTitle: 'Motion Graphics vs Static Design | BM Graphix Creative Journal',
    seoDescription: 'Why modern visionary brands must combine static print precision with kinetic motion graphics to capture digital audiences.',
    publishedAt: '2026-03-02T14:15:00.000Z'
  }
];

// ==============================================================================
// 5. UNIFIED CONTENT SERVICE IMPLEMENTATION
// ==============================================================================
class ContentService {
  constructor() {
    this.memoryCache = null;
  }

  // Retrieve complete extended content store with safe defaults
  getAllContent() {
    if (this.memoryCache) return this.memoryCache;

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const raw = localStorage.getItem(CONTENT_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          this.memoryCache = this._deepMergeDefaults(parsed);
          return this.memoryCache;
        }
      }
    } catch (e) {
      console.warn('[ContentService] Local storage read error:', e);
    }

    this.memoryCache = this._getDefaults();
    return this.memoryCache;
  }

  _getDefaults() {
    return {
      processStages: DEFAULT_PROCESS_STAGES,
      creativePrinciples: DEFAULT_CREATIVE_PRINCIPLES,
      processFaqs: DEFAULT_PROCESS_FAQS,
      testimonials: DEFAULT_TESTIMONIALS,
      pricingPackages: DEFAULT_PRICING_PACKAGES,
      blogCategories: DEFAULT_BLOG_CATEGORIES,
      blogPosts: DEFAULT_BLOG_POSTS,
      newsletterSubscribers: []
    };
  }

  _deepMergeDefaults(stored) {
    const defaults = this._getDefaults();
    if (!stored || typeof stored !== 'object') return defaults;

    return {
      processStages: Array.isArray(stored.processStages) && stored.processStages.length > 0 ? stored.processStages : defaults.processStages,
      creativePrinciples: Array.isArray(stored.creativePrinciples) && stored.creativePrinciples.length > 0 ? stored.creativePrinciples : defaults.creativePrinciples,
      processFaqs: Array.isArray(stored.processFaqs) && stored.processFaqs.length > 0 ? stored.processFaqs : defaults.processFaqs,
      testimonials: Array.isArray(stored.testimonials) && stored.testimonials.length > 0 ? stored.testimonials : defaults.testimonials,
      pricingPackages: Array.isArray(stored.pricingPackages) && stored.pricingPackages.length > 0 ? stored.pricingPackages : defaults.pricingPackages,
      blogCategories: Array.isArray(stored.blogCategories) && stored.blogCategories.length > 0 ? stored.blogCategories : defaults.blogCategories,
      blogPosts: Array.isArray(stored.blogPosts) && stored.blogPosts.length > 0 ? stored.blogPosts : defaults.blogPosts,
      newsletterSubscribers: Array.isArray(stored.newsletterSubscribers) ? stored.newsletterSubscribers : []
    };
  }

  // Save changes locally and trigger background cloud sync
  saveAllContent(newContent) {
    const merged = this._deepMergeDefaults(newContent);
    this.memoryCache = merged;

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(CONTENT_STORAGE_KEY, JSON.stringify(merged));
      }
    } catch (e) {
      console.error('[ContentService] Failed to save content to localStorage:', e);
    }

    // Background cloud sync to Supabase (graceful degradation)
    this._syncToCloud(merged);

    // Dispatch cross-tab and reactive window event
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('bm_content_updated', { detail: merged }));
    }

    return merged;
  }

  // Cloud Sync to Supabase
  async _syncToCloud(content) {
    if (!isSupabaseConfigured()) return;
    const client = getSupabaseClient();
    if (!client) return;

    try {
      // 1. Store unified JSON backup in projects table as __content_extended__
      await client
        .from('projects')
        .upsert({ id: '__content_extended__', data: content }, { onConflict: 'id' });
    } catch (err) {
      // Gracefully ignore cloud errors so offline/local edits never crash
      console.warn('[ContentService] Cloud backup sync notice:', err?.message || err);
    }
  }

  // Async cloud fetch on boot
  async loadCloudContentAsync() {
    if (!isSupabaseConfigured()) return this.getAllContent();
    const client = getSupabaseClient();
    if (!client) return this.getAllContent();

    try {
      const { data, error } = await client
        .from('projects')
        .select('data')
        .eq('id', '__content_extended__')
        .single();

      if (!error && data?.data) {
        return this.saveAllContent(data.data);
      }
    } catch (e) {
      console.warn('[ContentService] Could not fetch cloud extended content:', e);
    }

    return this.getAllContent();
  }

  // --- Process Methods ---
  getProcessStages() {
    return this.getAllContent().processStages.filter(s => s.isActive);
  }
  getAllProcessStagesAdmin() {
    return this.getAllContent().processStages;
  }
  saveProcessStages(stages) {
    const current = this.getAllContent();
    return this.saveAllContent({ ...current, processStages: stages });
  }

  getProcessFaqs() {
    return this.getAllContent().processFaqs;
  }
  saveProcessFaqs(faqs) {
    const current = this.getAllContent();
    return this.saveAllContent({ ...current, processFaqs: faqs });
  }

  getCreativePrinciples() {
    return this.getAllContent().creativePrinciples;
  }
  saveCreativePrinciples(principles) {
    const current = this.getAllContent();
    return this.saveAllContent({ ...current, creativePrinciples: principles });
  }

  // --- Testimonials Methods ---
  getApprovedTestimonials() {
    return this.getAllContent().testimonials.filter(t => t.isApproved);
  }
  getFeaturedTestimonials() {
    return this.getAllContent().testimonials.filter(t => t.isApproved && t.isFeatured);
  }
  getAllTestimonialsAdmin() {
    return this.getAllContent().testimonials;
  }
  saveTestimonials(testimonials) {
    const current = this.getAllContent();
    return this.saveAllContent({ ...current, testimonials });
  }
  addTestimonial(testimonialData) {
    const current = this.getAllContent();
    const newTestimonial = {
      id: `test-${Date.now()}`,
      clientName: testimonialData.clientName || 'Anonymous Client',
      clientRole: testimonialData.clientRole || '',
      company: testimonialData.company || '',
      avatarUrl: testimonialData.avatarUrl || '',
      serviceReceived: testimonialData.serviceReceived || 'Graphic Design & Branding',
      content: testimonialData.content || '',
      rating: Number(testimonialData.rating) || 5,
      isFeatured: Boolean(testimonialData.isFeatured),
      isApproved: Boolean(testimonialData.isApproved !== undefined ? testimonialData.isApproved : true),
      displayOrder: (current.testimonials?.length || 0) + 1,
      submittedAt: new Date().toISOString()
    };
    const updated = [newTestimonial, ...current.testimonials];
    this.saveTestimonials(updated);
    return newTestimonial;
  }
  updateTestimonial(id, updatedFields) {
    const current = this.getAllContent();
    const updated = current.testimonials.map(t => t.id === id ? { ...t, ...updatedFields } : t);
    this.saveTestimonials(updated);
    return updated.find(t => t.id === id);
  }
  deleteTestimonial(id) {
    const current = this.getAllContent();
    const updated = current.testimonials.filter(t => t.id !== id);
    this.saveTestimonials(updated);
    return true;
  }

  // --- Pricing Methods ---
  getAvailablePricingPackages() {
    return this.getAllContent().pricingPackages.filter(p => p.isAvailable);
  }
  getAllPricingPackagesAdmin() {
    return this.getAllContent().pricingPackages;
  }
  savePricingPackages(packages) {
    const current = this.getAllContent();
    return this.saveAllContent({ ...current, pricingPackages: packages });
  }
  addPricingPackage(packageData) {
    const current = this.getAllContent();
    const newPackage = {
      id: `pkg-${Date.now()}`,
      name: packageData.name || 'New Design Package',
      category: packageData.category || 'Posters and Flyers',
      price: packageData.price !== undefined && packageData.price !== null && packageData.price !== '' ? Number(packageData.price) : null,
      currency: packageData.currency || 'KES',
      billingType: packageData.billingType || 'one-time',
      description: packageData.description || '',
      includedServices: Array.isArray(packageData.includedServices) ? packageData.includedServices : [],
      revisionsCount: packageData.revisionsCount || '3 Revision Rounds',
      deliveryTimeframe: packageData.deliveryTimeframe || '3-5 Business Days',
      isFeatured: Boolean(packageData.isFeatured),
      isAvailable: Boolean(packageData.isAvailable !== undefined ? packageData.isAvailable : true),
      displayOrder: (current.pricingPackages?.length || 0) + 1
    };
    const updated = [...current.pricingPackages, newPackage];
    this.savePricingPackages(updated);
    return newPackage;
  }
  updatePricingPackage(id, updatedFields) {
    const current = this.getAllContent();
    const updated = current.pricingPackages.map(p => p.id === id ? { ...p, ...updatedFields } : p);
    this.savePricingPackages(updated);
    return updated.find(p => p.id === id);
  }
  deletePricingPackage(id) {
    const current = this.getAllContent();
    const updated = current.pricingPackages.filter(p => p.id !== id);
    this.savePricingPackages(updated);
    return true;
  }

  // --- Blog Methods ---
  getPublishedBlogPosts() {
    return this.getAllContent().blogPosts.filter(b => b.isPublished);
  }
  getAllBlogPostsAdmin() {
    return this.getAllContent().blogPosts;
  }
  getBlogPostBySlug(slug) {
    if (!slug) return null;
    const cleanSlug = slug.toLowerCase().trim();
    return this.getAllContent().blogPosts.find(b => b.slug.toLowerCase().trim() === cleanSlug) || null;
  }
  getBlogCategories() {
    return this.getAllContent().blogCategories;
  }
  saveBlogPosts(posts) {
    const current = this.getAllContent();
    return this.saveAllContent({ ...current, blogPosts: posts });
  }
  addBlogPost(postData) {
    const current = this.getAllContent();
    const slugBase = (postData.slug || postData.title || `article-${Date.now()}`)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const newPost = {
      id: `post-${Date.now()}`,
      slug: slugBase,
      title: postData.title || 'Untitled Article',
      subtitle: postData.subtitle || '',
      excerpt: postData.excerpt || '',
      content: postData.content || '',
      coverImage: postData.coverImage || '/assets/projects/zenia.jpeg',
      category: postData.category || 'Graphic Design',
      tags: Array.isArray(postData.tags) ? postData.tags : ['Creative Design'],
      authorName: postData.authorName || 'Brian Mulilu',
      authorRole: postData.authorRole || 'Founder & Lead Creative Director',
      authorAvatar: postData.authorAvatar || '/assets/brian-mulilu.jpg',
      readingTime: postData.readingTime || '4 min read',
      isPublished: Boolean(postData.isPublished !== undefined ? postData.isPublished : true),
      isFeatured: Boolean(postData.isFeatured),
      viewsCount: 0,
      seoTitle: postData.seoTitle || postData.title || '',
      seoDescription: postData.seoDescription || postData.excerpt || '',
      publishedAt: new Date().toISOString()
    };
    const updated = [newPost, ...current.blogPosts];
    this.saveBlogPosts(updated);
    return newPost;
  }
  updateBlogPost(id, updatedFields) {
    const current = this.getAllContent();
    const updated = current.blogPosts.map(b => b.id === id ? { ...b, ...updatedFields } : b);
    this.saveBlogPosts(updated);
    return updated.find(b => b.id === id);
  }
  deleteBlogPost(id) {
    const current = this.getAllContent();
    const updated = current.blogPosts.filter(b => b.id !== id);
    this.saveBlogPosts(updated);
    return true;
  }
}

export const contentService = new ContentService();
