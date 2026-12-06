import React, { useState, useEffect, Suspense, lazy } from 'react';
import { ProjectProvider, useProjects } from './context/ProjectContext';
import { useTheme } from './context/ThemeContext';
import NairobiBackground from './components/NairobiBackground';
import ScrollProgressBar from './components/ScrollProgressBar';
import BackToTop from './components/BackToTop';
import Preloader from './components/Preloader';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Lightbox from './components/Lightbox';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import Toast from './components/Toast';
import PageTransition from './components/PageTransition';
import GoldParticles from './components/GoldParticles';

// Pages (Home stays eager for instant initial load; secondary & admin pages code-split)
import Home from './pages/Home';
const Gallery = lazy(() => import('./pages/Gallery'));
const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));
const Contact = lazy(() => import('./pages/Contact'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const Process = lazy(() => import('./pages/Process'));
const Testimonials = lazy(() => import('./pages/Testimonials'));
const Pricing = lazy(() => import('./pages/Pricing'));
const Blog = lazy(() => import('./pages/Blog'));

function RouteLoadingFallback() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 px-4 pt-28">
      <div className="w-8 h-8 rounded-full border-2 border-[#E2AA00] border-t-transparent animate-spin" />
      <span className="text-[11px] font-mono uppercase tracking-[0.25em] opacity-70">
        Loading...
      </span>
    </div>
  );
}

import { DEFAULT_BRAND_THEME } from './services/adminService';

// Real-time synchronization of background visibility & centralized brand theme CSS variables
function AtmosphereSync({ currentPath }) {
  const { siteSettings } = useProjects();
  const { isDark } = useTheme();
  const [previewBrandTheme, setPreviewBrandTheme] = useState(null);

  useEffect(() => {
    const handlePreview = (e) => {
      setPreviewBrandTheme(e?.detail || null);
    };
    window.addEventListener('bm-brand-preview', handlePreview);
    return () => window.removeEventListener('bm-brand-preview', handlePreview);
  }, []);

  useEffect(() => {
    if (!siteSettings) return;
    const root = document.documentElement;

    // Hero background visibility (0 to 1)
    const heroVis = typeof siteSettings.heroBgVisibility === 'number' ? siteSettings.heroBgVisibility / 100 : 0.55;
    root.style.setProperty('--hero-bg-visibility', heroVis.toString());

    // Dark overlay opacity (0 to 1)
    const overlayDark = typeof siteSettings.heroDarkOverlay === 'number' ? siteSettings.heroDarkOverlay / 100 : 0.85;
    root.style.setProperty('--hero-dark-overlay', overlayDark.toString());

    // Nairobi skyline opacity (0 to 1)
    const nairobiOp = typeof siteSettings.nairobiSkylineOpacity === 'number' ? siteSettings.nairobiSkylineOpacity / 100 : 0.70;
    root.style.setProperty('--nairobi-opacity', nairobiOp.toString());

    // Work Page: Nairobi skyline opacity (up to 100% full clarity)
    const workNairobiOp = typeof siteSettings.workNairobiSkylineOpacity === 'number' ? siteSettings.workNairobiSkylineOpacity / 100 : 0.55;
    root.style.setProperty('--work-nairobi-opacity', workNairobiOp.toString());

    // Work Page: Clarity factor (0 to 1)
    const workClarity = typeof siteSettings.workNairobiClarity === 'number' ? siteSettings.workNairobiClarity / 100 : 0.85;
    root.style.setProperty('--work-nairobi-clarity', workClarity.toString());

    // Work Page: Dark overlay
    const workDark = typeof siteSettings.workDarkOverlay === 'number' ? siteSettings.workDarkOverlay / 100 : 0.70;
    root.style.setProperty('--work-dark-overlay', workDark.toString());

    // Gold glow intensity (0 to 1)
    const glowOp = typeof siteSettings.goldGlowIntensity === 'number' ? siteSettings.goldGlowIntensity / 100 : 0.70;
    root.style.setProperty('--gold-glow-intensity', glowOp.toString());

    // Particles visibility
    const partOp = typeof siteSettings.particlesVisibility === 'number' ? siteSettings.particlesVisibility / 100 : 0.55;
    root.style.setProperty('--particles-visibility', partOp.toString());

    // Centralized Brand & Theme Colours (Light Mode & Dark Mode independent)
    const activeBrandTheme = previewBrandTheme || siteSettings.brandTheme || DEFAULT_BRAND_THEME;
    const modeKey = isDark ? 'dark' : 'light';
    const modeDefaults = DEFAULT_BRAND_THEME[modeKey];
    const activeColors = { ...modeDefaults, ...(activeBrandTheme?.[modeKey] || {}) };

    root.style.setProperty('--bm-primary', activeColors.primary);
    root.style.setProperty('--bm-secondary', activeColors.secondary);
    root.style.setProperty('--bm-accent', activeColors.accent);
    root.style.setProperty('--bm-heading', activeColors.heading);
    root.style.setProperty('--bm-body', activeColors.body);
    root.style.setProperty('--bm-shape-btn', activeColors.shapeButton);
    root.style.setProperty('--bm-btn-text', activeColors.buttonText || '#250C00');
    root.style.setProperty('--bm-secondary-text', activeColors.secondaryText || (isDark ? activeColors.accent : '#6B3E00'));
    root.style.setProperty('--bm-icon', isDark ? activeColors.primary : activeColors.secondary);
    root.style.setProperty('--bm-border', isDark ? (activeColors.border || '#6B3E00') : activeColors.accent);
    root.style.setProperty('--bm-nav-link', activeColors.heading);
    root.style.setProperty('--bm-nav-active', isDark ? activeColors.primary : activeColors.secondary);

    // Sync legacy gold & text tokens so all components inherit centralized brand palette
    root.style.setProperty('--gold-primary', activeColors.primary);
    root.style.setProperty('--gold-light', activeColors.accent);
    root.style.setProperty('--gold-dark', activeColors.secondary);
    root.style.setProperty('--text-primary', activeColors.body);
    root.style.setProperty('--text-secondary', activeColors.secondaryText || (isDark ? activeColors.accent : '#6B3E00'));

    // Inject dynamic style tag to guarantee light/dark mode CSS overrides apply with highest specificity
    let dynamicBrandStyle = document.getElementById('bm-dynamic-brand-theme-style');
    if (!dynamicBrandStyle) {
      dynamicBrandStyle = document.createElement('style');
      dynamicBrandStyle.id = 'bm-dynamic-brand-theme-style';
      document.head.appendChild(dynamicBrandStyle);
    }

    const lightColors = { ...DEFAULT_BRAND_THEME.light, ...(activeBrandTheme?.light || {}) };
    const darkColors = { ...DEFAULT_BRAND_THEME.dark, ...(activeBrandTheme?.dark || {}) };

    dynamicBrandStyle.textContent = `
      html.light {
        --bm-primary: ${lightColors.primary} !important;
        --bm-secondary: ${lightColors.secondary} !important;
        --bm-accent: ${lightColors.accent} !important;
        --bm-heading: ${lightColors.heading} !important;
        --bm-body: ${lightColors.body} !important;
        --bm-shape-btn: ${lightColors.shapeButton} !important;
        --bm-btn-text: ${lightColors.buttonText || '#250C00'} !important;
        --bm-secondary-text: ${lightColors.secondaryText || '#6B3E00'} !important;
        --bm-icon: ${lightColors.icon || lightColors.secondary} !important;
        --bm-border: ${lightColors.border || lightColors.accent} !important;
        --bm-nav-link: ${lightColors.heading} !important;
        --bm-nav-active: ${lightColors.secondary} !important;
        --gold-primary: ${lightColors.primary} !important;
        --gold-light: ${lightColors.accent} !important;
        --gold-dark: ${lightColors.secondary} !important;
        --text-primary: ${lightColors.body} !important;
        --text-secondary: ${lightColors.secondaryText || '#6B3E00'} !important;
      }
      html.dark {
        --bm-primary: ${darkColors.primary} !important;
        --bm-secondary: ${darkColors.secondary} !important;
        --bm-accent: ${darkColors.accent} !important;
        --bm-heading: ${darkColors.heading} !important;
        --bm-body: ${darkColors.body} !important;
        --bm-shape-btn: ${darkColors.shapeButton} !important;
        --bm-btn-text: ${darkColors.buttonText || '#250C00'} !important;
        --bm-secondary-text: ${darkColors.secondaryText || darkColors.accent} !important;
        --bm-icon: ${darkColors.icon || darkColors.primary} !important;
        --bm-border: ${darkColors.border || '#6B3E00'} !important;
        --bm-nav-link: ${darkColors.heading} !important;
        --bm-nav-active: ${darkColors.primary} !important;
        --gold-primary: ${darkColors.primary} !important;
        --gold-light: ${darkColors.accent} !important;
        --gold-dark: ${darkColors.secondary} !important;
        --text-primary: ${darkColors.body} !important;
        --text-secondary: ${darkColors.secondaryText || darkColors.accent} !important;
      }
    `;
  }, [siteSettings, currentPath, isDark, previewBrandTheme]);

  return null;
}

export default function App() {
  const { isDark } = useTheme();
  const [currentPath, setCurrentPath] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.location.pathname || '/';
    }
    return '/';
  });

  // Handle browser back/forward buttons & secret shortcut
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };

    // Secret shortcut: Ctrl + Shift + A (or Cmd + Shift + A)
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        navigate('/admin');
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentPath]);

  // Client side routing navigation function
  const navigate = (path) => {
    if (path !== currentPath) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Route matching
  const renderPage = () => {
    const normalized = currentPath.toLowerCase().replace(/\/$/, '') || '/';

    if (normalized === '/blog' || normalized.startsWith('/blog/')) {
      return <Blog navigate={navigate} currentPath={currentPath} />;
    }

    switch (normalized) {
      case '/':
        return <Home navigate={navigate} />;
      case '/work':
      case '/portfolio':
      case '/gallery':
        return <Gallery navigate={navigate} />;
      case '/services':
        return <Services navigate={navigate} />;
      case '/about':
        return <About navigate={navigate} />;
      case '/contact':
        return <Contact navigate={navigate} />;
      case '/process':
      case '/our-process':
        return <Process navigate={navigate} />;
      case '/testimonials':
      case '/reviews':
        return <Testimonials navigate={navigate} />;
      case '/pricing':
      case '/packages':
        return <Pricing navigate={navigate} />;
      case '/admin/login':
      case '/admin':
        return <AdminLogin navigate={navigate} />;
      case '/admin/dashboard':
        return <AdminDashboard navigate={navigate} />;
      default:
        return <Home navigate={navigate} />;
    }
  };

  const isAdminRoute = (currentPath || '').toLowerCase().startsWith('/admin');

  return (
    <ProjectProvider>
      <AtmosphereSync currentPath={currentPath} />
      <div
        className="theme-root relative min-h-screen font-sans overflow-x-hidden selection:bg-[#E2AA00] selection:text-[#250C00]"
        style={{
          backgroundColor: isDark ? '#0A0A0A' : '#F5F0E8',
          color: 'var(--bm-body, ' + (isDark ? '#FFFFFF' : '#250C00') + ')',
          transition: 'background-color 0.4s ease, color 0.4s ease',
        }}
      >
        {/* Public Browsing Widgets — omitted in Admin Portal */}
        {!isAdminRoute && <ScrollProgressBar />}
        {!isAdminRoute && <BackToTop />}
        <Preloader />

        {/* Ambient Atmosphere Layers */}
        <GoldParticles currentPath={currentPath} />
        <NairobiBackground currentPath={currentPath} />

        {/* Public Navigation Header — hidden in Admin Dashboard so Sidebar reaches top */}
        {!isAdminRoute && <Navbar currentPath={currentPath} navigate={navigate} />}

        {/* Main Content Area — wrapped in page transition & Suspense for split routes */}
        <main className={`relative z-10 ${isAdminRoute ? 'min-h-screen' : 'min-h-[calc(100vh-200px)]'}`}>
          <PageTransition routeKey={currentPath}>
            <Suspense fallback={<RouteLoadingFallback />}>
              {renderPage()}
            </Suspense>
          </PageTransition>
        </main>

        {/* Full-Screen Interactive Lightbox */}
        <Lightbox />

        {/* Floating WhatsApp Action Button — public only */}
        {!isAdminRoute && <FloatingWhatsApp />}

        {/* Toast Notifications */}
        <Toast />

        {/* Footer — completely removed in Admin Panel */}
        {!isAdminRoute && <Footer navigate={navigate} />}
      </div>
    </ProjectProvider>
  );
}
