-- ==============================================================================
-- BM GRAPHIX EXTENDED PAGES SCHEMA MIGRATION
-- Adds support for:
--   1. Process Steps, Creative Principles & FAQs (/process)
--   2. Client Testimonials & Review Moderation (/testimonials)
--   3. Transparent Pricing Packages (/pricing)
--   4. Creative Journal Blog Posts & Categories (/blog)
--   5. Newsletter Subscribers
--
-- Safe & Non-Destructive:
--   - Uses 'CREATE TABLE IF NOT EXISTS'
--   - Enables Row Level Security (RLS) with public read for published content
--   - Does NOT modify, drop, or alter existing 'projects' or 'media_items' tables
-- ==============================================================================

-- 1. OUR PROCESS TABLES
CREATE TABLE IF NOT EXISTS process_steps (
  id TEXT PRIMARY KEY,
  stage_number INT NOT NULL,
  title TEXT NOT NULL,
  tagline TEXT,
  description TEXT NOT NULL,
  deliverables JSONB DEFAULT '[]'::jsonb,
  icon TEXT DEFAULT 'Sparkles',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS creative_principles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT DEFAULT 'ShieldCheck',
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS process_faqs (
  id TEXT PRIMARY KEY,
  question TEXT NOT NULL,
  answer TEXT NOT NULL,
  category TEXT DEFAULT 'General',
  display_order INT DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. CLIENT TESTIMONIALS TABLE
CREATE TABLE IF NOT EXISTS testimonials (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  client_role TEXT,
  company TEXT,
  avatar_url TEXT,
  service_received TEXT,
  content TEXT NOT NULL,
  rating INT DEFAULT 5 CHECK (rating >= 1 AND rating <= 5),
  is_featured BOOLEAN DEFAULT false,
  is_approved BOOLEAN DEFAULT true,
  display_order INT DEFAULT 0,
  project_id TEXT,
  submitted_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. PRICING PACKAGES TABLE
CREATE TABLE IF NOT EXISTS pricing_packages (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price NUMERIC,
  currency TEXT DEFAULT 'KES',
  billing_type TEXT DEFAULT 'one-time', -- 'one-time' | 'per-month' | 'per-project'
  description TEXT,
  included_services JSONB DEFAULT '[]'::jsonb,
  revisions_count TEXT DEFAULT 'Unlimited',
  delivery_timeframe TEXT DEFAULT '3-5 Business Days',
  is_featured BOOLEAN DEFAULT false,
  is_available BOOLEAN DEFAULT true,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. BLOG JOURNAL TABLES
CREATE TABLE IF NOT EXISTS blog_categories (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  display_order INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS blog_posts (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  excerpt TEXT NOT NULL,
  content TEXT NOT NULL,
  cover_image TEXT,
  category TEXT NOT NULL,
  tags JSONB DEFAULT '[]'::jsonb,
  author_name TEXT DEFAULT 'Brian Mulilu',
  author_role TEXT DEFAULT 'Lead Visual Designer & Creative Director',
  author_avatar TEXT DEFAULT '/assets/brian-mulilu.jpg',
  reading_time TEXT DEFAULT '4 min read',
  is_published BOOLEAN DEFAULT true,
  is_featured BOOLEAN DEFAULT false,
  views_count INT DEFAULT 0,
  seo_title TEXT,
  seo_description TEXT,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 5. NEWSLETTER SUBSCRIBERS TABLE
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  source TEXT DEFAULT 'blog_footer',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ==============================================================================
-- INDEXES FOR FAST QUERYING
-- ==============================================================================
CREATE INDEX IF NOT EXISTS idx_testimonials_featured ON testimonials (is_featured, is_approved);
CREATE INDEX IF NOT EXISTS idx_pricing_category ON pricing_packages (category, is_available);
CREATE INDEX IF NOT EXISTS idx_blog_slug ON blog_posts (slug);
CREATE INDEX IF NOT EXISTS idx_blog_published ON blog_posts (is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_blog_category ON blog_posts (category);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE process_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE creative_principles ENABLE ROW LEVEL SECURITY;
ALTER TABLE process_faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

-- Public READ for visible/active records
DROP POLICY IF EXISTS "Public can view active process steps" ON process_steps;
CREATE POLICY "Public can view active process steps" ON process_steps FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public can view creative principles" ON creative_principles;
CREATE POLICY "Public can view creative principles" ON creative_principles FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view active faqs" ON process_faqs;
CREATE POLICY "Public can view active faqs" ON process_faqs FOR SELECT USING (is_active = true);

DROP POLICY IF EXISTS "Public can view approved testimonials" ON testimonials;
CREATE POLICY "Public can view approved testimonials" ON testimonials FOR SELECT USING (is_approved = true);

DROP POLICY IF EXISTS "Public can submit testimonials" ON testimonials;
CREATE POLICY "Public can submit testimonials" ON testimonials FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public can view available pricing" ON pricing_packages;
CREATE POLICY "Public can view available pricing" ON pricing_packages FOR SELECT USING (is_available = true);

DROP POLICY IF EXISTS "Public can view blog categories" ON blog_categories;
CREATE POLICY "Public can view blog categories" ON blog_categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public can view published blog posts" ON blog_posts;
CREATE POLICY "Public can view published blog posts" ON blog_posts FOR SELECT USING (is_published = true);

DROP POLICY IF EXISTS "Public can subscribe to newsletter" ON newsletter_subscribers;
CREATE POLICY "Public can subscribe to newsletter" ON newsletter_subscribers FOR INSERT WITH CHECK (true);

-- Allow all operations for authenticated admin or anon (matching BM Graphix client setup)
DROP POLICY IF EXISTS "Allow all on process_steps" ON process_steps;
CREATE POLICY "Allow all on process_steps" ON process_steps FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on testimonials" ON testimonials;
CREATE POLICY "Allow all on testimonials" ON testimonials FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on pricing_packages" ON pricing_packages;
CREATE POLICY "Allow all on pricing_packages" ON pricing_packages FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow all on blog_posts" ON blog_posts;
CREATE POLICY "Allow all on blog_posts" ON blog_posts FOR ALL USING (true) WITH CHECK (true);
