import React, { useState, useRef, useEffect } from 'react';
import { compressImage, compressMultipleImages, generateVideoThumbnail } from '../utils/imageCompressor';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Plus,
  Trash2,
  Edit3,
  Eye,
  LogOut,
  ExternalLink,
  MessageCircle,
  Heart,
  Layers,
  Sparkles,
  CheckCircle,
  CheckCircle2,
  X,
  RefreshCw,
  Image as ImageIcon,
  Film,
  Star,
  ShieldAlert,
  Search,
  Copy,
  Download,
  Mail,
  Phone,
  Settings,
  UserCheck,
  Key,
  ShieldCheck,
  FolderPlus,
  Inbox,
  Clock,
  Check,
  Tag,
  Share2,
  Play,
  FileText,
  Calendar,
  Smartphone,
  QrCode,
  ArrowRightLeft,
  SlidersHorizontal,
  Palette,
  Sun,
  RotateCcw,
  Menu,
  ChevronRight,
  Camera,
  TrendingUp,
  BarChart3,
  PieChart,
  Activity,
  Zap,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  RotateCw,
  Moon,
  Award,
  Milestone,
  Quote,
  BookOpen
} from 'lucide-react';
import ProcessStudio from '../components/admin/ProcessStudio';
import TestimonialsStudio from '../components/admin/TestimonialsStudio';
import PricingStudio from '../components/admin/PricingStudio';
import BlogStudio from '../components/admin/BlogStudio';
import { optimizeVideoTikTokStyle } from '../utils/imageCompressor';
import { useProjects } from '../context/ProjectContext';
import { useTheme } from '../context/ThemeContext';
import ResponsiveVideoPlayer from '../components/ResponsiveVideoPlayer';
import { HeroShowcasePhone } from '../components/HeroSection';
import { resolveSafeVideoUrl, isVideoSource } from '../utils/videoHelper';
import { uploadBlobToCloud } from '../utils/cloudSync';
import { storageDB } from '../utils/storageDB';
import { fetchServerProjects, saveServerProjects, fetchServerMedia, saveServerMedia } from '../utils/apiSync';
import { DEFAULT_SHOWCASE_ITEMS, DEFAULT_TICKER_IMAGES, DEFAULT_BRAND_THEME } from '../services/adminService';

export default function AdminDashboard({ navigate }) {
  const { isDark, toggleTheme } = useTheme();
  const {
    projects,
    isAdminLoggedIn,
    adminUser,
    adminLogout,
    updateAdminProfile,
    updateAdminPassword,
    siteSettings,
    updateSiteSettings,
    mediaItems,
    addMediaItem,
    deleteMediaItem,
    inquiries,
    markInquiryStatus,
    deleteInquiry,
    addProject,
    updateProject,
    deleteProject,
    deleteComment,
    openLightbox,
    resetDefaults,
    showToast
  } = useProjects();

  // Navigation tabs: 'overview' | 'projects' | 'media' | 'inquiries' | 'comments' | 'settings'
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // --- Project Management State ---
  const [editingProject, setEditingProject] = useState(null);
  const [projectSearch, setProjectSearch] = useState('');
  const [projectCategoryFilter, setProjectCategoryFilter] = useState('all');

  // Form State for new project
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('posters');
  const [client, setClient] = useState('');
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [description, setDescription] = useState('');
  const [toolsInput, setToolsInput] = useState('Photoshop, Illustrator');
  const [videoUrl, setVideoUrl] = useState('');
  const [uploadedVideoDataUrl, setUploadedVideoDataUrl] = useState(null);
  const [videoFileName, setVideoFileName] = useState('');
  const [isProcessingVideo, setIsProcessingVideo] = useState(false);
  const [featured, setFeatured] = useState(false);

  // Multi-image upload state for Project Creator
  const [uploadedImages, setUploadedImages] = useState([]);
  const [thumbnailIndex, setThumbnailIndex] = useState(0);
  const [isProcessingFiles, setIsProcessingFiles] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showMediaPickerForProject, setShowMediaPickerForProject] = useState(false);
  const datePickerRef = useRef(null);
  const editDatePickerRef = useRef(null);

  // --- Media Vault State ---
  const [mediaSearch, setMediaSearch] = useState('');
  const [mediaCategoryFilter, setMediaCategoryFilter] = useState('all');
  const [previewMedia, setPreviewMedia] = useState(null);
  const [copiedId, setCopiedId] = useState(null);

  // Custom Media Upload Modal / Drawer
  const [mediaUploadTitle, setMediaUploadTitle] = useState('');
  const [mediaUploadCategory, setMediaUploadCategory] = useState('posters');
  const [mediaUploadTags, setMediaUploadTags] = useState('');
  const [mediaUploadFiles, setMediaUploadFiles] = useState([]);
  const [mediaUploadProcessing, setMediaUploadProcessing] = useState(false);
  const [showMediaUploadModal, setShowMediaUploadModal] = useState(false);
  const [showSyncModal, setShowSyncModal] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const handleExportData = () => {
    try {
      const exportBundle = {
        exportedAt: new Date().toISOString(),
        brand: 'BM Graphix',
        projects,
        mediaItems: mediaItems.filter(m => m.isCustom),
        siteSettings
      };
      const jsonStr = JSON.stringify(exportBundle, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bm-graphix-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Portfolio bundle exported! Share this file to any mobile device or PC.', 'success');
    } catch (err) {
      console.error(err);
      showToast('Error exporting data', 'error');
    }
  };

  const handleImportData = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const bundle = JSON.parse(text);
      if (bundle && Array.isArray(bundle.projects)) {
        await storageDB.set('bm_graphix_projects_v1', bundle.projects);
        try {
          localStorage.setItem('bm_graphix_projects_v1', JSON.stringify(bundle.projects));
        } catch {
          // ignore
        }
        await saveServerProjects(bundle.projects);

        if (Array.isArray(bundle.mediaItems)) {
          await storageDB.set('bm_custom_media_vault_v2', bundle.mediaItems);
          try {
            localStorage.setItem('bm_custom_media_vault_v2', JSON.stringify(bundle.mediaItems));
          } catch {
            // ignore
          }
          await saveServerMedia(bundle.mediaItems);
        }

        showToast(`Imported ${bundle.projects.length} projects successfully! Reloading...`, 'success');
        setTimeout(() => window.location.reload(), 900);
      } else {
        showToast('Invalid backup file format', 'error');
      }
    } catch (err) {
      console.error(err);
      showToast('Error reading import file: ' + err.message, 'error');
    }
  };

  const handlePushToServer = async () => {
    setIsSyncing(true);
    try {
      const okProjects = await saveServerProjects(projects);
      const customMedia = mediaItems.filter(m => m.isCustom);
      const okMedia = await saveServerMedia(customMedia);
      if (okProjects || okMedia) {
        showToast('All projects & media uploaded to server and live for mobile devices!', 'success');
      } else {
        showToast('Media safely synchronized in high-capacity storage', 'gold');
      }
    } catch (err) {
      console.error(err);
      showToast('Sync notice: ' + (err?.message || 'Done'), 'gold');
    } finally {
      setIsSyncing(false);
    }
  };

  // --- Admin Account & Settings State ---
  const [profileName, setProfileName] = useState(adminUser?.name || 'Brian Mulilu');
  const [profileEmail, setProfileEmail] = useState(adminUser?.email || 'admin@bmgraphix.com');
  const [profileRole, setProfileRole] = useState(adminUser?.role || 'Lead Visual Designer & Creative Director');
  const [profilePhone, setProfilePhone] = useState(adminUser?.phone || '+254 798 405 726');
  
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordError, setPasswordError] = useState('');

  const [settingWhatsapp, setSettingWhatsapp] = useState(siteSettings?.whatsappNumber || '254798405726');
  const [settingEmail, setSettingEmail] = useState(siteSettings?.contactEmail || 'brianmulilu2023@gmail.com');
  const [settingLocation, setSettingLocation] = useState(siteSettings?.location || 'Nairobi CBD, Kenya');
  const [settingAvailability, setSettingAvailability] = useState(siteSettings?.availabilityStatus || 'available');
  const [settingAvailabilityText, setSettingAvailabilityText] = useState(siteSettings?.availabilityText || 'Available for commissions & full-time roles');

  // --- Admin Avatar Photo Upload & Customization ---
  const [adminAvatar, setAdminAvatar] = useState(adminUser?.avatar || '/assets/brian-mulilu.jpg');
  const [isUpdatingAvatar, setIsUpdatingAvatar] = useState(false);
  const avatarFileInputRef = useRef(null);

  useEffect(() => {
    if (adminUser?.avatar) {
      setAdminAvatar(adminUser.avatar);
    }
  }, [adminUser?.avatar]);

  const handleAvatarFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUpdatingAvatar(true);
      const compressed = await compressImage(file, 600, 0.90);
      if (compressed) {
        setAdminAvatar(compressed);
        updateAdminProfile({
          ...adminUser,
          avatar: compressed
        });
        showToast('Admin profile photo updated successfully!', 'success');
      }
    } catch (err) {
      console.error(err);
      showToast('Could not update avatar image', 'error');
    } finally {
      setIsUpdatingAvatar(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleResetAvatar = () => {
    const defaultAvatar = '/assets/brian-mulilu.jpg';
    setAdminAvatar(defaultAvatar);
    updateAdminProfile({
      ...adminUser,
      avatar: defaultAvatar
    });
    showToast('Reset to default profile photo', 'gold');
  };

  // --- Per-Page Atmosphere & Branding Studio Controls ---
  const [atmospherePage, setAtmospherePage] = useState(siteSettings?.atmosphereActivePage || 'home');

  // Home Page Atmosphere
  const [heroBgImage, setHeroBgImage] = useState(
    siteSettings?.heroBgImage || '/assets/nairobi-cbd.jpg'
  );
  const [heroBgVisibility, setHeroBgVisibility] = useState(
    typeof siteSettings?.heroBgVisibility === 'number' ? siteSettings.heroBgVisibility : 55
  );
  const [heroDarkOverlay, setHeroDarkOverlay] = useState(
    typeof siteSettings?.heroDarkOverlay === 'number' ? siteSettings.heroDarkOverlay : 85
  );
  const [nairobiSkylineOpacity, setNairobiSkylineOpacity] = useState(
    typeof siteSettings?.nairobiSkylineOpacity === 'number' ? siteSettings.nairobiSkylineOpacity : 70
  );
  const [goldGlowIntensity, setGoldGlowIntensity] = useState(
    typeof siteSettings?.goldGlowIntensity === 'number' ? siteSettings.goldGlowIntensity : 70
  );
  const [particlesVisibility, setParticlesVisibility] = useState(
    typeof siteSettings?.particlesVisibility === 'number' ? siteSettings.particlesVisibility : 55
  );

  // Endless Masterpiece Ticker Controls
  const [tickerEnabled, setTickerEnabled] = useState(siteSettings?.tickerEnabled !== false);
  const [tickerSpeed, setTickerSpeed] = useState(
    typeof siteSettings?.tickerSpeed === 'number' ? siteSettings.tickerSpeed : 55
  );
  const [tickerDirection, setTickerDirection] = useState(siteSettings?.tickerDirection || 'left');
  const [tickerSize, setTickerSize] = useState(siteSettings?.tickerSize || 'small');
  const [tickerPadding, setTickerPadding] = useState(siteSettings?.tickerPadding || 'small');
  const [tickerSource, setTickerSource] = useState(siteSettings?.tickerSource || 'both');
  const [tickerItems, setTickerItems] = useState(() => {
    if (Array.isArray(siteSettings?.tickerCustomImages) && siteSettings.tickerCustomImages.length > 0) {
      return siteSettings.tickerCustomImages;
    }
    return DEFAULT_TICKER_IMAGES;
  });
  const [tickerTitle, setTickerTitle] = useState(
    siteSettings?.tickerTitle || 'The Endless Masterpiece Ticker'
  );
  const [tickerSubtitle, setTickerSubtitle] = useState(
    siteSettings?.tickerSubtitle ||
      'Hover to pause · Click any card to open the full project. Live feed of every published BM Graphix work.'
  );

  const [newTickerImage, setNewTickerImage] = useState(null);
  const [newTickerTitle, setNewTickerTitle] = useState('');
  const [newTickerCategory, setNewTickerCategory] = useState('');
  const [isUploadingTicker, setIsUploadingTicker] = useState(false);
  const [showTickerMediaModal, setShowTickerMediaModal] = useState(false);
  const [tickerModalTab, setTickerModalTab] = useState('projects'); // 'projects' | 'media'
  const tickerFileInputRef = useRef(null);

  // Work / Portfolio Page Atmosphere (supports up to 100% full crystal clear Nairobi peak)
  const [workBgImage, setWorkBgImage] = useState(
    siteSettings?.workBgImage || '/assets/nairobi-cbd.jpg'
  );
  const [workNairobiSkylineOpacity, setWorkNairobiSkylineOpacity] = useState(
    typeof siteSettings?.workNairobiSkylineOpacity === 'number' ? siteSettings.workNairobiSkylineOpacity : 55
  );
  const [workNairobiClarity, setWorkNairobiClarity] = useState(
    typeof siteSettings?.workNairobiClarity === 'number' ? siteSettings.workNairobiClarity : 85
  );
  const [workDarkOverlay, setWorkDarkOverlay] = useState(
    typeof siteSettings?.workDarkOverlay === 'number' ? siteSettings.workDarkOverlay : 70
  );
  const [workGoldGlow, setWorkGoldGlow] = useState(
    typeof siteSettings?.workGoldGlow === 'number' ? siteSettings.workGoldGlow : 65
  );
  const [workParticles, setWorkParticles] = useState(
    typeof siteSettings?.workParticles === 'number' ? siteSettings.workParticles : 50
  );

  // Global Atmosphere Fallbacks
  const [globalBgImage, setGlobalBgImage] = useState(
    siteSettings?.globalBgImage || '/assets/nairobi-cbd.jpg'
  );
  const [bgUploadTarget, setBgUploadTarget] = useState('home');
  const [isUploadingBg, setIsUploadingBg] = useState(false);
  const bgImageInputRef = useRef(null);
  const [globalNairobiSkylineOpacity, setGlobalNairobiSkylineOpacity] = useState(
    typeof siteSettings?.globalNairobiSkylineOpacity === 'number' ? siteSettings.globalNairobiSkylineOpacity : 20
  );
  const [globalDarkOverlay, setGlobalDarkOverlay] = useState(
    typeof siteSettings?.globalDarkOverlay === 'number' ? siteSettings.globalDarkOverlay : 80
  );
  const [globalGoldGlow, setGlobalGoldGlow] = useState(
    typeof siteSettings?.globalGoldGlow === 'number' ? siteSettings.globalGoldGlow : 60
  );
  const [globalParticles, setGlobalParticles] = useState(
    typeof siteSettings?.globalParticles === 'number' ? siteSettings.globalParticles : 45
  );

  // --- Per-Branding Presets & Identity State ---
  const [brandName, setBrandName] = useState(siteSettings?.brandName || 'BM Graphix');
  const [brandTagline, setBrandTagline] = useState(siteSettings?.tagline || 'Designs That Move People');
  const [activeBrandPreset, setActiveBrandPreset] = useState(siteSettings?.activeBrandPreset || 'bm-official');
  const [brandPrimaryColor, setBrandPrimaryColor] = useState(siteSettings?.brandPrimaryColor || '#E2AA00');
  const [brandSecondaryColor, setBrandSecondaryColor] = useState(siteSettings?.brandSecondaryColor || '#FECD00');
  const [brandDarkColor, setBrandDarkColor] = useState(siteSettings?.brandDarkColor || '#8C5800');

  // --- Brand & Theme Settings (independent Light/Dark mode colour editors) ---
  const initBrandTheme = () => ({
    light: { ...DEFAULT_BRAND_THEME.light, ...(siteSettings?.brandTheme?.light || {}) },
    dark: { ...DEFAULT_BRAND_THEME.dark, ...(siteSettings?.brandTheme?.dark || {}) }
  });
  const [brandTheme, setBrandTheme] = useState(initBrandTheme);
  const [brandThemePreview, setBrandThemePreview] = useState(null); // null = not in preview mode
  const [brandThemeMode, setBrandThemeMode] = useState('dark'); // 'dark' | 'light' — which mode is being edited
  const [brandThemeUnsaved, setBrandThemeUnsaved] = useState(false);
  const [hexErrors, setHexErrors] = useState({});

  const BM_OFFICIAL_THEME = DEFAULT_BRAND_THEME;
  const THEME_FIELDS_DARK = [
    { key: 'primary', label: 'Primary Gold', desc: 'Main brand gold — buttons, active links, highlights' },
    { key: 'secondary', label: 'Secondary Gold', desc: 'Supporting gold — icons, decorative shapes' },
    { key: 'accent', label: 'Accent / Warm Gold', desc: 'Accent tones — secondary text in dark mode' },
    { key: 'heading', label: 'Heading Text', desc: 'H1, H2, H3 heading colour' },
    { key: 'body', label: 'Body Text', desc: 'Paragraph and body copy colour' },
    { key: 'secondaryText', label: 'Secondary Text', desc: 'Subtitles, captions, muted labels' },
    { key: 'shapeButton', label: 'Primary Button Fill', desc: 'Hire Me / CTA button background' },
    { key: 'buttonText', label: 'Button Text', desc: 'Text colour on primary CTA buttons' },
    { key: 'icon', label: 'Icon Colour', desc: 'Navigation icons, feature icons' },
    { key: 'border', label: 'Border / Divider', desc: 'Card borders, section dividers' },
  ];
  const THEME_FIELDS_LIGHT = THEME_FIELDS_DARK; // same fields, different defaults

  const isValidHex = (val) => /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/.test(val.trim());

  const handleBrandThemeChange = (mode, key, value) => {
    setBrandTheme(prev => ({
      ...prev,
      [mode]: { ...prev[mode], [key]: value }
    }));
    setBrandThemeUnsaved(true);
    // Validate hex
    if (value && !isValidHex(value)) {
      setHexErrors(prev => ({ ...prev, [`${mode}-${key}`]: 'Invalid hex' }));
    } else {
      setHexErrors(prev => { const n = { ...prev }; delete n[`${mode}-${key}`]; return n; });
    }
    // Live preview via custom event
    const previewTheme = {
      ...(brandThemePreview || brandTheme),
      [mode]: { ...(brandThemePreview?.[mode] || brandTheme[mode]), [key]: value }
    };
    setBrandThemePreview(previewTheme);
    window.dispatchEvent(new CustomEvent('bm-brand-preview', { detail: previewTheme }));
  };

  const handleSaveBrandTheme = () => {
    const hasErrors = Object.keys(hexErrors).length > 0;
    if (hasErrors) {
      showToast('Please fix invalid HEX colour codes before saving.', 'error');
      return;
    }
    updateSiteSettings({ brandTheme });
    setBrandThemeUnsaved(false);
    setBrandThemePreview(null);
    window.dispatchEvent(new CustomEvent('bm-brand-preview', { detail: null }));
    showToast('Brand & Theme colours saved and synced across all devices!', 'gold');
  };

  const handleResetBrandTheme = () => {
    setBrandTheme(BM_OFFICIAL_THEME);
    setBrandThemePreview(BM_OFFICIAL_THEME);
    setBrandThemeUnsaved(true);
    setHexErrors({});
    window.dispatchEvent(new CustomEvent('bm-brand-preview', { detail: BM_OFFICIAL_THEME }));
    showToast('Reset to BM GRAPHIX official brand colours — click Save to apply.', 'gold');
  };

  const handleApplyPreset = (presetName) => {
    let newTheme = { ...brandTheme };
    if (presetName === 'high-contrast') {
      newTheme = {
        light: {
          ...newTheme.light,
          heading: '#000000',
          body: '#000000',
          secondaryText: '#461F00',
          primary: '#E2AA00',
          secondary: '#8C5800',
          accent: '#C38C00',
          shapeButton: '#E2AA00',
          buttonText: '#000000',
          border: '#C38C00'
        },
        dark: {
          ...newTheme.dark,
          heading: '#FFFFFF',
          body: '#FFFFFF',
          secondaryText: '#FECD00',
          primary: '#E2AA00',
          secondary: '#C38C00',
          accent: '#FECD00',
          shapeButton: '#E2AA00',
          buttonText: '#000000',
          border: '#6B3E00'
        }
      };
      showToast('Applied Ultra High Contrast Preset (#000000 / #FFFFFF)!', 'gold');
    } else if (presetName === 'deep-gold') {
      newTheme = {
        light: {
          ...newTheme.light,
          heading: '#250C00',
          body: '#250C00',
          secondaryText: '#6B3E00',
          primary: '#8C5800',
          secondary: '#6B3E00',
          accent: '#E2AA00',
          shapeButton: '#8C5800',
          buttonText: '#FFFFFF',
          border: '#8C5800'
        },
        dark: {
          ...newTheme.dark,
          heading: '#FFFFFF',
          body: '#FFFFFF',
          secondaryText: '#E2AA00',
          primary: '#E2AA00',
          secondary: '#C38C00',
          accent: '#FFF200',
          shapeButton: '#E2AA00',
          buttonText: '#250C00',
          border: '#8C5800'
        }
      };
      showToast('Applied Deep Gold Signature Preset!', 'gold');
    }
    setBrandTheme(newTheme);
    setBrandThemePreview(newTheme);
    setBrandThemeUnsaved(true);
    setHexErrors({});
    window.dispatchEvent(new CustomEvent('bm-brand-preview', { detail: newTheme }));
  };

  const handleCancelBrandTheme = () => {
    setBrandTheme(initBrandTheme());
    setBrandThemePreview(null);
    setBrandThemeUnsaved(false);
    setHexErrors({});
    window.dispatchEvent(new CustomEvent('bm-brand-preview', { detail: null }));
    showToast('Changes discarded.', 'gold');
  };

  // --- Pages & Content Studio State (About, Services, Contact) ---
  const [pagesActiveSection, setPagesActiveSection] = useState('about'); // 'about' | 'services' | 'contact'
  
  // About Page State
  const [aboutBadge, setAboutBadge] = useState(siteSettings?.aboutPage?.badge || 'The Vision Behind The Craft');
  const [aboutTitle, setAboutTitle] = useState(siteSettings?.aboutPage?.title || 'I craft designs that move people and build iconic legacies.');
  const [aboutBio1, setAboutBio1] = useState(siteSettings?.aboutPage?.paragraphs?.[0] || 'I am Brian Mulilu, a passionate Nairobi-based graphic designer and motion artist. Under my banner BM Graphix, I bridge the gap between static design precision and kinetic cinema.');
  const [aboutBio2, setAboutBio2] = useState(siteSettings?.aboutPage?.paragraphs?.[1] || 'My work spans broadcast motion packages for media giants like Royal Media Services, sold-out concert tour key visuals, luxury brand identities, and high-impact digital photo manipulations.');
  const [aboutBio3, setAboutBio3] = useState(siteSettings?.aboutPage?.paragraphs?.[2] || 'Every typography choice, lighting gradient, and keyframe is treated with surgical intentionality. I believe extraordinary brands don’t whisper—they resonate with unmistakable confidence.');
  const [aboutExpYears, setAboutExpYears] = useState(siteSettings?.aboutPage?.experienceYears || '5+ Years');
  const [aboutClientsCount, setAboutClientsCount] = useState(siteSettings?.aboutPage?.clientsCount || '40+ Brands');
  const [aboutProjectsCount, setAboutProjectsCount] = useState(siteSettings?.aboutPage?.projectsCompleted || '150+ Projects');

  // Services Page State
  const [servicesBadge, setServicesBadge] = useState(siteSettings?.servicesPage?.badge || 'Professional Creative Solutions');
  const [servicesTitle, setServicesTitle] = useState(siteSettings?.servicesPage?.title || 'Services That Elevate');
  const [servicesSubtitle, setServicesSubtitle] = useState(siteSettings?.servicesPage?.subtitle || 'From viral event flyers to cinema-standard broadcast packages, every piece is meticulously engineered to stand out and deliver results.');
  const [servicesListItems, setServicesListItems] = useState(
    Array.isArray(siteSettings?.servicesPage?.servicesList) && siteSettings.servicesPage.servicesList.length > 0
      ? siteSettings.servicesPage.servicesList
      : [
          {
            id: 'posters',
            iconName: 'Palette',
            title: 'Poster & Flyer Design',
            category: 'Print & Digital Key Art',
            desc: 'High-impact visual key visuals engineered for maximum conversions, concert attendance, and social engagement.',
            turnaround: '24–72 hours',
            popular: true
          },
          {
            id: 'branding',
            iconName: 'Layers',
            title: 'Logo & Visual Identity',
            category: 'Comprehensive Branding Systems',
            desc: 'Distinctive, memorable emblems and comprehensive corporate design manuals that position brands at the pinnacle of their industry.',
            turnaround: '5–10 business days',
            popular: false
          },
          {
            id: 'motion',
            iconName: 'Tv',
            title: 'Motion Graphics & 3D Art',
            category: 'Kinetic Visuals',
            desc: 'Breathtaking 3D kinetic typography, LED billboard loops, and broadcast-ready package elements for live screens and TV.',
            turnaround: '3–7 business days',
            popular: true
          },
          {
            id: 'video',
            iconName: 'Film',
            title: 'Video Promo & Commercials',
            category: 'Commercial Video Animation',
            desc: 'Cinema-grade video trailers and promotional reels designed to captivate audiences and trigger immediate action.',
            turnaround: '4–8 business days',
            popular: false
          }
        ]
  );

  // Contact Page State
  const [contactBadge, setContactBadge] = useState(siteSettings?.contactPage?.badge || "Let's Build Something Iconic");
  const [contactTitle, setContactTitle] = useState(siteSettings?.contactPage?.title || "Get in Touch");
  const [contactSubtitle, setContactSubtitle] = useState(siteSettings?.contactPage?.subtitle || "Ready to launch a high-impact campaign, redesign your visual identity, or animate cinematic motion graphics? Reach out via phone, WhatsApp, or the brief form below.");
  const [contactWhatsapp, setContactWhatsapp] = useState(siteSettings?.contactPage?.whatsappNumber || '+254 798 405 726');
  const [contactWhatsappMsg, setContactWhatsappMsg] = useState(siteSettings?.contactPage?.whatsappMessage || 'Hi Brian! I visited your BM Graphix portfolio and would love to discuss a project.');
  const [contactPhone, setContactPhone] = useState(siteSettings?.contactPage?.callNumber || '+254 798 405 726');
  const [contactEmail, setContactEmail] = useState(siteSettings?.contactPage?.email || 'brianmulilu2023@gmail.com');
  const [contactLocation, setContactLocation] = useState(siteSettings?.contactPage?.location || 'Nairobi Central Business District (CBD), Kenya');
  const [contactHours, setContactHours] = useState(siteSettings?.contactPage?.workingHours || 'Monday — Saturday: 8:00 AM — 8:00 PM EAT');
  const [contactAvailability, setContactAvailability] = useState(siteSettings?.contactPage?.availabilityNote || 'Currently accepting new freelance projects and corporate contracts.');

  const handleSavePagesContent = () => {
    updateSiteSettings({
      aboutPage: {
        badge: aboutBadge,
        title: aboutTitle,
        paragraphs: [aboutBio1, aboutBio2, aboutBio3].filter(p => p.trim().length > 0),
        experienceYears: aboutExpYears,
        clientsCount: aboutClientsCount,
        projectsCompleted: aboutProjectsCount,
        skills: siteSettings?.aboutPage?.skills,
        timeline: siteSettings?.aboutPage?.timeline
      },
      servicesPage: {
        badge: servicesBadge,
        title: servicesTitle,
        subtitle: servicesSubtitle,
        servicesList: servicesListItems
      },
      contactPage: {
        badge: contactBadge,
        title: contactTitle,
        subtitle: contactSubtitle,
        whatsappNumber: contactWhatsapp,
        whatsappMessage: contactWhatsappMsg,
        callNumber: contactPhone,
        email: contactEmail,
        location: contactLocation,
        workingHours: contactHours,
        availabilityNote: contactAvailability
      }
    });
    showToast('Page content saved and synchronized to cloud!', 'gold');
  };

  const BRAND_PRESETS = [
    {
      id: 'royal-gold',
      name: 'Royal Gold & Obsidian',
      badge: 'Signature',
      primary: '#D4AF37',
      secondary: '#F5D77A',
      dark: '#B8860B',
      desc: 'Iconic cinematic gold with deep black contrast. Signature BM Graphix look.',
      tagline: 'Designs That Move People',
      bgVisibility: 55,
      darkOverlay: 85,
      skylineOpacity: 14,
      glow: 75
    },
    {
      id: 'champagne',
      name: 'Champagne & Pearl',
      badge: 'Haute Couture',
      primary: '#E6CA65',
      secondary: '#FFF0B3',
      dark: '#A88523',
      desc: 'Warm luxury and refined editorial glow. Ideal for lookbooks and art galleries.',
      tagline: 'Bespoke Visual Haute Couture',
      bgVisibility: 65,
      darkOverlay: 75,
      skylineOpacity: 18,
      glow: 60
    },
    {
      id: 'cyber-amber',
      name: 'Cyberpunk Amber',
      badge: 'High Octane',
      primary: '#FF9F1C',
      secondary: '#FFD166',
      dark: '#D95D0F',
      desc: 'High-energy sunset neon and kinetic velocity. Best for tours & motion trailers.',
      tagline: 'Kinetic Cinema & Electric Motion',
      bgVisibility: 75,
      darkOverlay: 70,
      skylineOpacity: 20,
      glow: 90
    },
    {
      id: 'imperial-bronze',
      name: 'Imperial Bronze & Ochre',
      badge: 'Prestigious',
      primary: '#CD7F32',
      secondary: '#E8A87C',
      dark: '#8B4513',
      desc: 'Deep warm burnished bronze and ancient copper. Rich, grounded authority.',
      tagline: 'Timeless Prestige & Sculpted Identity',
      bgVisibility: 50,
      darkOverlay: 90,
      skylineOpacity: 12,
      glow: 65
    },
    {
      id: 'monochrome-platinum',
      name: 'Monochrome Platinum',
      badge: 'Ultra Minimal',
      primary: '#E2E8F0',
      secondary: '#FFFFFF',
      dark: '#94A3B8',
      desc: 'Pure architectural silver and crisp Swiss typography. Sharp & stark.',
      tagline: 'Architectural Precision & Pure Form',
      bgVisibility: 40,
      darkOverlay: 95,
      skylineOpacity: 8,
      glow: 40
    }
  ];

  // Apply a brand preset button
  const handleApplyBrandPreset = (preset) => {
    setActiveBrandPreset(preset.id);
    setBrandPrimaryColor(preset.primary);
    setBrandSecondaryColor(preset.secondary);
    setBrandDarkColor(preset.dark);
    setBrandTagline(preset.tagline);
    setHeroBgVisibility(preset.bgVisibility);
    setHeroDarkOverlay(preset.darkOverlay);
    setNairobiSkylineOpacity(preset.skylineOpacity);
    setGoldGlowIntensity(preset.glow);

    // Apply immediately to siteSettings and localStorage
    updateSiteSettings({
      activeBrandPreset: preset.id,
      brandPrimaryColor: preset.primary,
      brandSecondaryColor: preset.secondary,
      brandDarkColor: preset.dark,
      tagline: preset.tagline,
      heroBgVisibility: preset.bgVisibility,
      heroDarkOverlay: preset.darkOverlay,
      nairobiSkylineOpacity: preset.skylineOpacity,
      goldGlowIntensity: preset.glow
    });

    showToast(`Applied "${preset.name}" branding preset!`, 'gold');
  };

  // Upload custom background image for Home / Work / Global
  const handleTriggerBgUpload = (target) => {
    setBgUploadTarget(target);
    setTimeout(() => bgImageInputRef.current?.click(), 0);
  };

  const handleUploadBgImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploadingBg(true);
      const compressed = await compressImage(file, 1600, 0.82);
      if (compressed) {
        if (bgUploadTarget === 'home') {
          setHeroBgImage(compressed);
          updateSiteSettings({ heroBgImage: compressed });
          showToast('Home landing background updated across all devices!', 'success');
        } else if (bgUploadTarget === 'work') {
          setWorkBgImage(compressed);
          updateSiteSettings({ workBgImage: compressed });
          showToast('Work page background updated across all devices!', 'success');
        } else {
          setGlobalBgImage(compressed);
          updateSiteSettings({ globalBgImage: compressed });
          showToast('Global background updated across all devices!', 'success');
        }
      }
    } catch (err) {
      console.error(err);
      showToast('Could not process background image', 'error');
    } finally {
      setIsUploadingBg(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleApplyBgToAll = (imgSrc) => {
    setHeroBgImage(imgSrc);
    setWorkBgImage(imgSrc);
    setGlobalBgImage(imgSrc);
    updateSiteSettings({
      heroBgImage: imgSrc,
      workBgImage: imgSrc,
      globalBgImage: imgSrc
    });
    showToast('Background image applied to all pages & synced!', 'success');
  };

  const handleResetBgImage = (target) => {
    const def = '/assets/nairobi-cbd.jpg';
    if (target === 'home') {
      setHeroBgImage(def);
      updateSiteSettings({ heroBgImage: def });
    } else if (target === 'work') {
      setWorkBgImage(def);
      updateSiteSettings({ workBgImage: def });
    } else {
      setGlobalBgImage(def);
      updateSiteSettings({ globalBgImage: def });
    }
    showToast('Restored Nairobi CBD default background!', 'gold');
  };

  // Save atmosphere settings from range inputs (per page & global)
  const handleSaveAtmosphere = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    updateSiteSettings({
      atmosphereActivePage: atmospherePage,
      heroBgImage,
      heroBgVisibility: Number(heroBgVisibility),
      heroDarkOverlay: Number(heroDarkOverlay),
      nairobiSkylineOpacity: Number(nairobiSkylineOpacity),
      goldGlowIntensity: Number(goldGlowIntensity),
      particlesVisibility: Number(particlesVisibility),
      tickerEnabled: Boolean(tickerEnabled),
      tickerSpeed: Number(tickerSpeed),
      tickerDirection,
      tickerSize,
      tickerPadding,
      tickerSource,
      tickerCustomImages: tickerItems,
      tickerTitle,
      tickerSubtitle,
      workBgImage,
      workNairobiSkylineOpacity: Number(workNairobiSkylineOpacity),
      workNairobiClarity: Number(workNairobiClarity),
      workDarkOverlay: Number(workDarkOverlay),
      workGoldGlow: Number(workGoldGlow),
      workParticles: Number(workParticles),
      globalBgImage,
      globalNairobiSkylineOpacity: Number(globalNairobiSkylineOpacity),
      globalDarkOverlay: Number(globalDarkOverlay),
      globalGoldGlow: Number(globalGoldGlow),
      globalParticles: Number(globalParticles),
      brandName,
      tagline: brandTagline,
      brandPrimaryColor,
      brandSecondaryColor,
      brandDarkColor
    });
    showToast('Per-page atmosphere, background & ticker saved!', 'gold');
  };

  // Reset atmosphere to defaults
  const handleResetAtmosphere = () => {
    const defBg = '/assets/nairobi-cbd.jpg';
    setHeroBgImage(defBg);
    setWorkBgImage(defBg);
    setGlobalBgImage(defBg);
    setHeroBgVisibility(55);
    setHeroDarkOverlay(70);
    setNairobiSkylineOpacity(70);
    setGoldGlowIntensity(70);
    setParticlesVisibility(55);
    setTickerEnabled(true);
    setTickerSpeed(55);
    setTickerDirection('left');
    setTickerTitle('The Endless Masterpiece Ticker');
    setTickerSubtitle('Hover to pause · Click any card to open the full project. Live feed of every published BM Graphix work.');
    setWorkNairobiSkylineOpacity(55);
    setWorkNairobiClarity(85);
    setWorkDarkOverlay(70);
    setWorkGoldGlow(65);
    setWorkParticles(50);
    updateSiteSettings({
      heroBgImage: defBg,
      workBgImage: defBg,
      globalBgImage: defBg,
      heroBgVisibility: 55,
      heroDarkOverlay: 70,
      nairobiSkylineOpacity: 70,
      goldGlowIntensity: 70,
      particlesVisibility: 55,
      tickerEnabled: true,
      tickerSpeed: 55,
      tickerDirection: 'left',
      tickerTitle: 'The Endless Masterpiece Ticker',
      tickerSubtitle: 'Hover to pause · Click any card to open the full project. Live feed of every published BM Graphix work.',
      workNairobiSkylineOpacity: 55,
      workNairobiClarity: 85,
      workDarkOverlay: 70,
      workGoldGlow: 65,
      workParticles: 50
    });
    showToast('Restored default per-page atmosphere settings.', 'info');
  };

  // --- Hero Showcase Rotating Cards State & Handlers ---
  const [showcaseItems, setShowcaseItems] = useState(() => {
    if (Array.isArray(siteSettings?.heroShowcaseItems) && siteSettings.heroShowcaseItems.length > 0) {
      return siteSettings.heroShowcaseItems;
    }
    return DEFAULT_SHOWCASE_ITEMS;
  });
  const [showcaseInterval, setShowcaseInterval] = useState(
    typeof siteSettings?.heroShowcaseInterval === 'number' ? siteSettings.heroShowcaseInterval : 3200
  );
  const [newShowcaseLabel, setNewShowcaseLabel] = useState('');
  const [newShowcaseImage, setNewShowcaseImage] = useState(null);
  const [newShowcasePoster, setNewShowcasePoster] = useState(null);
  const [newShowcaseMediaType, setNewShowcaseMediaType] = useState('image');
  const [isUploadingShowcase, setIsUploadingShowcase] = useState(false);
  const [showcaseMediaModal, setShowcaseMediaModal] = useState(false);
  const [showcaseModalTab, setShowcaseModalTab] = useState('projects'); // 'projects' | 'media'
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);
  const showcaseFileInputRef = useRef(null);

  // Keep showcase state in sync with siteSettings updates
  useEffect(() => {
    if (Array.isArray(siteSettings?.heroShowcaseItems) && siteSettings.heroShowcaseItems.length > 0) {
      setShowcaseItems(siteSettings.heroShowcaseItems);
    }
    if (typeof siteSettings?.heroShowcaseInterval === 'number') {
      setShowcaseInterval(siteSettings.heroShowcaseInterval);
    }
  }, [siteSettings?.heroShowcaseItems, siteSettings?.heroShowcaseInterval]);

  const handleSaveShowcase = (newItems, newInterval = showcaseInterval) => {
    setShowcaseItems(newItems);
    setShowcaseInterval(newInterval);
    updateSiteSettings({
      ...siteSettings,
      heroShowcaseItems: newItems,
      heroShowcaseInterval: newInterval
    });
    showToast('Hero showcase cards updated live on home page!', 'success');
  };

  const handleUpdateSlideLabel = (id, label) => {
    const updated = showcaseItems.map((item) => (item.id === id ? { ...item, label } : item));
    handleSaveShowcase(updated);
  };

  const handleMoveSlide = (index, dir) => {
    const targetIdx = dir === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= showcaseItems.length) return;
    const copy = [...showcaseItems];
    const [moved] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, moved);
    handleSaveShowcase(copy);
  };

  const handleDeleteSlide = (id) => {
    if (showcaseItems.length <= 1) {
      showToast('You must keep at least 1 showcase slide.', 'error');
      return;
    }
    const updated = showcaseItems.filter((item) => item.id !== id);
    handleSaveShowcase(updated);
    if (previewSlideIdx >= updated.length) setPreviewSlideIdx(0);
  };

  const handleUploadShowcaseFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideoFile = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);

    try {
      setIsUploadingShowcase(true);

      if (isVideoFile) {
        const posterThumb = await generateVideoThumbnail(file, 1);
        const { url: cloudUrl, error: cloudErr } = await uploadBlobToCloud(file, file.name);

        let finalVideoSrc = cloudUrl;
        if (!finalVideoSrc) {
          if (file.size > 3.5 * 1024 * 1024) {
            showToast(
              `Could not upload large video to cloud (${cloudErr || 'storage unavailable'}). Try a smaller clip or check connection.`,
              'error'
            );
            return;
          }
          finalVideoSrc = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (ev) => resolve(ev.target.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }

        setNewShowcaseImage(finalVideoSrc);
        setNewShowcasePoster(posterThumb || null);
        setNewShowcaseMediaType('video');
        showToast('Video ready! Add a label and click "Add to Hero Showcase".', 'gold');
        return;
      }

      const compressed = await compressImage(file, 960, 0.82);
      if (compressed) {
        setNewShowcaseImage(compressed);
        setNewShowcasePoster(null);
        setNewShowcaseMediaType('image');
        showToast('Image uploaded & compressed! Now add a label and click Publish.', 'gold');
      }
    } catch (err) {
      console.error(err);
      showToast('Could not process selected file', 'error');
    } finally {
      setIsUploadingShowcase(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleAddNewSlide = () => {
    if (!newShowcaseImage) {
      showToast('Please upload an image or video first', 'error');
      return;
    }
    const newSlide = {
      id: 'sc-' + Date.now(),
      src: newShowcaseImage,
      mediaType: newShowcaseMediaType || 'image',
      ...(newShowcasePoster ? { poster: newShowcasePoster } : {}),
      label: newShowcaseLabel.trim() || (newShowcaseMediaType === 'video' ? 'Motion Reel' : 'Featured Artwork')
    };
    const updated = [...showcaseItems, newSlide];
    handleSaveShowcase(updated);
    setNewShowcaseImage(null);
    setNewShowcasePoster(null);
    setNewShowcaseMediaType('image');
    setNewShowcaseLabel('');
    showToast('New slide added to Hero Showcase!', 'success');
  };

  const handleAddFromExisting = (imgSrc, defaultLabel, options = {}) => {
    const detectedType = options.mediaType || (isVideoSource(imgSrc) ? 'video' : 'image');
    const newSlide = {
      id: 'sc-' + Date.now(),
      src: imgSrc,
      mediaType: detectedType,
      ...(options.poster ? { poster: options.poster } : {}),
      label: defaultLabel || (detectedType === 'video' ? 'Motion Reel' : 'Portfolio Work')
    };
    const updated = [...showcaseItems, newSlide];
    handleSaveShowcase(updated);
    setShowcaseMediaModal(false);
    showToast(`Added ${detectedType === 'video' ? 'video' : 'artwork'} to Hero Showcase!`, 'success');
  };

  const handleResetShowcase = () => {
    handleSaveShowcase(DEFAULT_SHOWCASE_ITEMS, 3200);
    showToast('Reset Hero Showcase to default artworks', 'gold');
  };

  // ── TICKER IMAGE MANAGEMENT ──────────────────────────────────────────────
  const handleSaveTicker = (newItems) => {
    setTickerItems(newItems);
    updateSiteSettings({
      ...siteSettings,
      tickerCustomImages: newItems,
      tickerSize,
      tickerPadding,
      tickerSource,
      tickerEnabled: Boolean(tickerEnabled),
      tickerSpeed: Number(tickerSpeed),
      tickerDirection,
      tickerTitle,
      tickerSubtitle,
    });
    showToast('Ticker updated live on website!', 'success');
  };

  const handleSaveTickerSettings = () => {
    updateSiteSettings({
      ...siteSettings,
      tickerCustomImages: tickerItems,
      tickerSize,
      tickerPadding,
      tickerSource,
      tickerEnabled: Boolean(tickerEnabled),
      tickerSpeed: Number(tickerSpeed),
      tickerDirection,
      tickerTitle,
      tickerSubtitle,
    });
    showToast('Ticker settings saved & synced to all devices!', 'gold');
  };

  const handleUploadTickerFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setIsUploadingTicker(true);
      const compressed = await compressImage(file, 960, 0.82);
      if (compressed) {
        setNewTickerImage(compressed);
        showToast('Image uploaded! Add a title and category, then click Add to Ticker.', 'gold');
      }
    } catch (err) {
      console.error(err);
      showToast('Could not process image', 'error');
    } finally {
      setIsUploadingTicker(false);
      if (e.target) e.target.value = '';
    }
  };

  const handleAddTickerImage = () => {
    if (!newTickerImage) {
      showToast('Please upload an image first', 'error');
      return;
    }
    const newItem = {
      id: 'tk-' + Date.now(),
      src: newTickerImage,
      title: newTickerTitle.trim() || 'Masterpiece Artwork',
      category: newTickerCategory.trim() || 'Artwork',
    };
    const updated = [...tickerItems, newItem];
    handleSaveTicker(updated);
    setNewTickerImage(null);
    setNewTickerTitle('');
    setNewTickerCategory('');
    showToast('Image added to Ticker!', 'success');
  };

  const handleAddTickerFromProject = (p) => {
    const newItem = {
      id: 'tk-' + Date.now(),
      src: p.thumbnail,
      title: p.title,
      category: p.categoryLabel || p.category || 'Artwork',
      projectId: p.id,
    };
    const updated = [...tickerItems, newItem];
    handleSaveTicker(updated);
    setShowTickerMediaModal(false);
    showToast('Project added to Ticker!', 'success');
  };

  const handleRemoveTickerImage = (id) => {
    const updated = tickerItems.filter((item) => item.id !== id);
    handleSaveTicker(updated);
  };

  const handleResetTicker = () => {
    setTickerItems(DEFAULT_TICKER_IMAGES);
    updateSiteSettings({ ...siteSettings, tickerCustomImages: DEFAULT_TICKER_IMAGES });
    showToast('Ticker reset to defaults', 'gold');
  };

  // Guard: Viewers must never see admin controls
  if (!isAdminLoggedIn) {
    return (
      <div className="relative z-10 min-h-[75vh] flex items-center justify-center px-4 pt-32 pb-24 text-center">
        <div className="max-w-md p-8 rounded-3xl glass-card border border-red-500/30 space-y-4 bg-[#121212]/90 backdrop-blur-2xl">
          <ShieldAlert className="w-12 h-12 text-red-400 mx-auto" />
          <h2 className="font-display font-bold text-2xl text-[#F5F1E8]">Admin Area Restricted</h2>
          <p className="text-xs text-[#8A8A8A]">
            You must be authenticated as an administrator to access the website management portal.
          </p>
          <button
            onClick={() => navigate('/admin/login')}
            className="px-6 py-2.5 rounded-full text-xs font-semibold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow-lg shadow-[#D4AF37]/20"
          >
            Go To Admin Login &rarr;
          </button>
        </div>
      </div>
    );
  }

  // --- Handler for Video File Upload (MP4, WebM, MOV) ---
  const handleVideoFileUpload = async (file) => {
    if (!file) return;
    const isVideoFile = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(file.name);
    if (!isVideoFile) {
      showToast('Please select a valid video file (MP4, WebM, MOV)', 'error');
      return;
    }
    if (file.size > 80 * 1024 * 1024) {
      showToast('Large video detected (>80MB). Processing may take a few moments...', 'gold');
    }
    setIsProcessingVideo(true);
    setVideoFileName(file.name);

    try {
      const videoDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      setUploadedVideoDataUrl(videoDataUrl);
      setVideoUrl(''); // clear manual URL

      // Auto-extract high quality poster thumbnail from the video
      const autoThumb = await generateVideoThumbnail(file, 1);
      if (autoThumb) {
        setUploadedImages((prev) => (prev.length === 0 ? [autoThumb] : prev));
      }

      if (category === 'posters') {
        setCategory('videos');
      }

      setIsProcessingVideo(false);
      showToast(`MP4 Video "${file.name}" loaded with preview thumbnail!`, 'success');
    } catch (err) {
      setIsProcessingVideo(false);
      showToast('Error reading video file', 'error');
      console.error(err);
    }
  };

  // --- Handlers for Project Files (JPG, PNG, JPEG, MP4) ---
  const handleProjectFiles = async (files) => {
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    const videoFiles = fileList.filter(
      (f) => f.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(f.name)
    );
    const imageFiles = fileList.filter(
      (f) => f.type.startsWith('image/') || /\.(jpg|jpeg|png|webp|avif|gif)$/i.test(f.name)
    );

    if (videoFiles.length === 0 && imageFiles.length === 0) {
      showToast('Please select valid JPG, PNG, JPEG, or MP4 files', 'error');
      return;
    }

    setIsProcessingFiles(true);
    setUploadProgress(10);

    try {
      let addedVideoName = null;

      // 1. Process Video Files (e.g. MP4)
      if (videoFiles.length > 0) {
        const videoFile = videoFiles[0];
        addedVideoName = videoFile.name;
        setVideoFileName(videoFile.name);

        const videoDataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (e) => resolve(e.target.result);
          reader.onerror = reject;
          reader.readAsDataURL(videoFile);
        });

        setUploadedVideoDataUrl(videoDataUrl);
        setVideoUrl('');

        if (category === 'posters') {
          setCategory('videos');
        }

        // Auto-extract thumbnail frame from the MP4 video
        const autoThumb = await generateVideoThumbnail(videoFile, 1);
        if (autoThumb) {
          setUploadedImages((prev) => (prev.length === 0 ? [autoThumb] : prev));
        }
      }

      // 2. Process Image Files (JPG, PNG, JPEG)
      let compressedImages = [];
      if (imageFiles.length > 0) {
        setUploadProgress(30);
        compressedImages = await compressMultipleImages(imageFiles, (pct) => {
          setUploadProgress(Math.round(30 + pct * 0.65));
        });

        if (compressedImages.length > 0) {
          setUploadedImages((prev) => [...prev, ...compressedImages]);
        }
      }

      setUploadProgress(100);
      setTimeout(() => {
        setIsProcessingFiles(false);
        setUploadProgress(0);

        if (addedVideoName && compressedImages.length > 0) {
          showToast(`Added ${compressedImages.length} image(s) + MP4 video "${addedVideoName}"!`, 'success');
        } else if (addedVideoName) {
          showToast(`MP4 video "${addedVideoName}" loaded with preview poster!`, 'success');
        } else {
          showToast(`Added ${compressedImages.length} ${compressedImages.length === 1 ? 'image' : 'images'} (JPG/PNG) to draft!`, 'success');
        }
      }, 300);
    } catch (err) {
      setIsProcessingFiles(false);
      setUploadProgress(0);
      showToast('Error processing uploaded files', 'error');
      console.error(err);
    }
  };

  const removeUploadedImage = (indexToRemove) => {
    setUploadedImages((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    if (thumbnailIndex >= uploadedImages.length - 1) {
      setThumbnailIndex(Math.max(0, uploadedImages.length - 2));
    }
  };

  // Submit new project
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast('Please enter a project title', 'error');
      return;
    }

    const resolvedVideoUrl = uploadedVideoDataUrl || videoUrl.trim() || null;
    if (uploadedImages.length === 0 && !resolvedVideoUrl) {
      showToast('Please upload at least one image (JPG, PNG) or video (MP4)', 'error');
      return;
    }

    try {
      const selectedThumbnail =
        uploadedImages[thumbnailIndex] || uploadedImages[0] || '/assets/BM_BLCK.png';

      await addProject({
        title,
        category,
        client: client || 'Commissioned Work',
        year: year || new Date().getFullYear().toString(),
        description,
        tools: toolsInput,
        featured,
        thumbnail: selectedThumbnail,
        images: uploadedImages.length > 0 ? uploadedImages : (resolvedVideoUrl ? [selectedThumbnail] : [selectedThumbnail]),
        videoUrl: resolvedVideoUrl
      });

      // Reset form
      setTitle('');
      setClient('');
      setDescription('');
      setVideoUrl('');
      setUploadedVideoDataUrl(null);
      setVideoFileName('');
      setUploadedImages([]);
      setThumbnailIndex(0);
      setFeatured(false);
      setActiveTab('projects');
    } catch (err) {
      console.error(err);
    }
  };

  // Save edited project
  const handleSaveEditedProject = async (e) => {
    e.preventDefault();
    if (!editingProject) return;

    try {
      await updateProject(editingProject.id, {
        title: editingProject.title,
        category: editingProject.category,
        client: editingProject.client,
        year: editingProject.year,
        description: editingProject.description,
        tools: editingProject.tools,
        featured: editingProject.featured,
        thumbnail: editingProject.thumbnail,
        videoUrl: editingProject.videoUrl
      });
      setEditingProject(null);
    } catch (err) {
      console.error(err);
    }
  };

  // --- Handlers for Media Vault Uploads ---
  const handleMediaUploadSubmit = async (e) => {
    e.preventDefault();
    if (mediaUploadFiles.length === 0) {
      showToast('Please select at least one media file to upload', 'error');
      return;
    }

    setMediaUploadProcessing(true);

    try {
      const results = await Promise.all(
        mediaUploadFiles.map(async (file) => {
          const isVideo = file.type.includes('video');
          let dataUrl;
          if (isVideo) {
            // Videos: read as-is (no canvas compression for video)
            dataUrl = await new Promise((resolve, reject) => {
              const reader = new FileReader();
              reader.onload = (ev) => resolve(ev.target.result);
              reader.onerror = reject;
              reader.readAsDataURL(file);
            });
          } else {
            dataUrl = await compressImage(file, 1400, 0.82);
          }
          return { name: file.name, type: file.type, dataUrl, isVideo };
        })
      );

      for (const item of results) {
        await addMediaItem({
          title: results.length === 1 && mediaUploadTitle.trim() ? mediaUploadTitle : item.name.replace(/\.[^/.]+$/, ''),
          category: mediaUploadCategory,
          type: item.isVideo ? 'video' : 'image',
          path: item.dataUrl,
          tags: mediaUploadTags ? mediaUploadTags.split(',').map(s => s.trim()) : ['custom', mediaUploadCategory]
        });
      }

      setMediaUploadProcessing(false);
      setMediaUploadFiles([]);
      setMediaUploadTitle('');
      setMediaUploadTags('');
      setShowMediaUploadModal(false);
      showToast(`Successfully uploaded ${results.length} assets to Media Vault!`, 'success');
    } catch (err) {
      setMediaUploadProcessing(false);
      showToast('Error uploading media files', 'error');
      console.error(err);
    }
  };

  const copyMediaLink = (path, id) => {
    navigator.clipboard.writeText(path);
    setCopiedId(id);
    showToast('Asset path copied to clipboard!', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const useMediaInProjectDraft = async (mediaItem) => {
    const isVideo =
      mediaItem.type === 'video' ||
      (mediaItem.path && (mediaItem.path.startsWith('data:video') || /\.(mp4|webm|mov)$/i.test(mediaItem.path)));

    if (isVideo) {
      setUploadedVideoDataUrl(mediaItem.path);
      setVideoFileName(mediaItem.title || 'Vault Video');
      setVideoUrl('');
      if (category === 'posters') setCategory('videos');
      
      // Also generate poster if none exists
      const thumb = await generateVideoThumbnail(mediaItem.path, 1);
      if (thumb) {
        setUploadedImages((prev) => (prev.length === 0 ? [thumb] : prev));
      }
      showToast(`Set "${mediaItem.title}" as project video!`, 'success');
    } else {
      setUploadedImages((prev) => [...prev, mediaItem.path]);
      showToast(`Added "${mediaItem.title}" to project draft!`, 'success');
    }
    setActiveTab('upload');
  };

  // --- Handlers for Admin Profile & Security ---
  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateAdminProfile({
      ...adminUser,
      name: profileName,
      email: profileEmail,
      role: profileRole,
      phone: profilePhone,
      avatar: adminAvatar
    });
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPasswordError('');
    if (!newPassword || newPassword.length < 4) {
      setPasswordError('Password must be at least 4 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match. Please verify.');
      return;
    }
    try {
      updateAdminPassword(newPassword);
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setPasswordError(err.message);
    }
  };

  const handleSaveSiteSettings = (e) => {
    e.preventDefault();
    updateSiteSettings({
      whatsappNumber: settingWhatsapp,
      contactEmail: settingEmail,
      location: settingLocation,
      availabilityStatus: settingAvailability,
      availabilityText: settingAvailabilityText
    });
  };

  // Stats calculations
  const totalLikes = projects.reduce((acc, p) => acc + (p.likes || 0), 0);
  const totalComments = projects.reduce((acc, p) => acc + (p.comments ? p.comments.length : 0), 0);
  const newInquiriesCount = inquiries.filter(i => i.status === 'new').length;

  // Discipline breakdown for analytics
  const postersCount = projects.filter(p => p.category === 'posters').length;
  const brandingCount = projects.filter(p => p.category === 'branding').length;
  const motionCount = projects.filter(p => p.category === 'motion').length;
  const videosCount = projects.filter(p => p.category === 'videos').length;
  const totalProjectsCount = Math.max(1, projects.length);
  const postersPct = Math.round((postersCount / totalProjectsCount) * 100);
  const brandingPct = Math.round((brandingCount / totalProjectsCount) * 100);
  const motionPct = Math.round((motionCount / totalProjectsCount) * 100);
  const videosPct = Math.round((videosCount / totalProjectsCount) * 100);
  const photosCount = mediaItems.filter(m => m.type !== 'video').length;
  const videosMediaCount = mediaItems.filter(m => m.type === 'video').length;
  
  // All comments aggregated
  const allComments = projects.flatMap((p) =>
    (p.comments || []).map((c) => ({
      ...c,
      projectId: p.id,
      projectTitle: p.title
    }))
  );

  // Filtered media list
  const filteredMedia = mediaItems.filter((item) => {
    const matchesCategory = mediaCategoryFilter === 'all' ? true : item.category === mediaCategoryFilter;
    const q = mediaSearch.toLowerCase().trim();
    if (!q) return matchesCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(q) ||
      (item.description && item.description.toLowerCase().includes(q)) ||
      (item.tags && item.tags.some(t => t.toLowerCase().includes(q))) ||
      item.path.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  // Filtered projects for Project Manager tab
  const filteredProjectsList = projects.filter((p) => {
    const matchesCategory = projectCategoryFilter === 'all' ? true : p.category === projectCategoryFilter;
    const q = projectSearch.toLowerCase().trim();
    if (!q) return matchesCategory;
    return (
      p.title.toLowerCase().includes(q) ||
      (p.client && p.client.toLowerCase().includes(q)) ||
      (p.tools && p.tools.some(t => t.toLowerCase().includes(q)))
    );
  });

  const navGroups = [
    {
      group: 'Core',
      items: [
        { id: 'overview', label: 'Overview', icon: Sparkles, badge: null },
        { id: 'atmosphere', label: 'Atmosphere & Branding', icon: SlidersHorizontal, badge: 'Studio', badgeColor: 'bg-[#E2AA00]/20 text-[#E2AA00] border border-[#E2AA00]/40' },
        { id: 'brand-theme', label: 'Brand & Theme Settings', icon: Palette, badge: brandThemeUnsaved ? 'Unsaved' : null, badgeColor: 'bg-orange-500/20 text-orange-300 border border-orange-500/40' },
      ]
    },
    {
      group: 'Content Studio',
      items: [
        { id: 'pages', label: 'Pages & Bio Editor', icon: FileText, badge: 'Live', badgeColor: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' },
        { id: 'process', label: 'Our Process', icon: Milestone, badge: '6 Stages', badgeColor: 'bg-[#E2AA00]/20 text-[#E2AA00] border border-[#E2AA00]/40' },
        { id: 'testimonials', label: 'Testimonials', icon: Quote, badge: 'Verified', badgeColor: 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40' },
        { id: 'pricing', label: 'Pricing Packages', icon: Tag, badge: 'Tiers', badgeColor: 'bg-[#E2AA00]/20 text-[#E2AA00] border border-[#E2AA00]/40' },
        { id: 'blog', label: 'Blog Journal', icon: BookOpen, badge: 'Journal', badgeColor: 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40' },
        { id: 'upload', label: 'New Project', icon: FolderPlus, badge: null, highlight: true },
        { id: 'projects', label: 'Manage Projects', icon: Layers, badge: projects.length },
        { id: 'hero-showcase', label: 'Hero Showcase Cards', icon: Film, badge: `${showcaseItems.length} slides`, badgeColor: 'bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40' },
        { id: 'ticker', label: 'Ticker Studio', icon: Play, badge: `${tickerItems.length} images`, badgeColor: 'bg-[#E2AA00]/20 text-[#E2AA00] border border-[#E2AA00]/40' },
        { id: 'media', label: 'Media Vault', icon: ImageIcon, badge: mediaItems.length },
      ]
    },
    {
      group: 'Engagement',
      items: [
        { id: 'inquiries', label: 'Client Inquiries', icon: Inbox, badge: newInquiriesCount > 0 ? `${newInquiriesCount} new` : inquiries.length, ping: newInquiriesCount > 0 },
        { id: 'comments', label: 'Comments Moderation', icon: MessageCircle, badge: allComments.length },
      ]
    },
    {
      group: 'Preferences',
      items: [
        { id: 'settings', label: 'Account & Settings', icon: Settings, badge: null },
      ]
    }
  ];

  const tabTitles = {
    overview: { title: 'Dashboard Overview', subtitle: 'At-a-glance performance, quick actions & system metrics' },
    upload: { title: 'Create New Project', subtitle: 'Publish high-resolution artwork, posters & branding campaigns' },
    projects: { title: 'Manage Projects', subtitle: `Curate, edit, reorder & feature your ${projects.length} portfolio items` },
    media: { title: 'Media Vault', subtitle: `Centralized asset storage with ${mediaItems.length} optimized images & videos` },
    inquiries: { title: 'Client Inquiries', subtitle: 'Respond to prospective clients, custom briefs & design requests' },
    comments: { title: 'Comments Moderation', subtitle: 'Review community engagement and feedback on portfolio posts' },
    'hero-showcase': { title: 'Hero Showcase Cards Studio', subtitle: `Customize the rotating right-hand showcase cards on the Home landing page (${showcaseItems.length} active slides)` },
    pages: { title: 'Pages & Bio Editor', subtitle: 'Edit About Me bio, Services list & Contact channels across the website' },
    process: { title: 'Our Process Studio', subtitle: 'Manage the 6 creative stages, artistic principles, project delivery timelines, and client FAQs' },
    testimonials: { title: 'Testimonials Manager', subtitle: 'Review, approve, feature, and curate verified client feedback' },
    pricing: { title: 'Pricing Packages Studio', subtitle: 'Configure transparent package tiers, inclusions, revisions, and commercial rates' },
    blog: { title: 'The Creative Journal Studio', subtitle: 'Draft, publish, and edit editorial articles, categories, and SEO metadata' },
    ticker: { title: 'Ticker Studio', subtitle: `Manage the Endless Masterpiece Ticker — upload images, control size, speed & source (${tickerItems.length} custom images)` },
    atmosphere: { title: 'Atmosphere & Per-Branding Studio', subtitle: 'Live landing page visibility controls, background depth & bespoke branding presets' },
    'brand-theme': { title: 'Brand & Theme Settings', subtitle: 'Customize Light & Dark mode brand colours independently — changes sync to all devices instantly' },
    settings: { title: 'System Settings & Profile', subtitle: 'Manage administrator credentials, contact information & portfolio defaults' }
  };

  return (
    <div className="relative z-10 max-w-[1780px] mx-auto px-3 sm:px-5 lg:px-6 pt-3 sm:pt-4 lg:pt-5 pb-12">
      {/* ============================================================
          MOBILE TOP NAVBAR (STICKY FOR QUICK ACCESS)
          ============================================================ */}
      <div className="lg:hidden flex items-center justify-between p-3.5 mb-6 rounded-2xl glass-card border border-white/10 sticky top-20 z-40 backdrop-blur-xl shadow-lg">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center text-[#F5D77A] active:scale-95 transition"
            aria-label="Toggle Navigation Menu"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider text-[#D4AF37]">
              <span>BM Graphix Studio</span>
            </div>
            <h2 className="text-sm font-bold text-[#F5F1E8] flex items-center gap-1.5">
              {tabTitles[activeTab]?.title || 'Dashboard'}
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSyncModal(true)}
            className="w-9 h-9 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5D77A]"
            title="Mobile Sync"
          >
            <Smartphone className="w-4 h-4" />
          </button>
          <div
            onClick={() => avatarFileInputRef.current?.click()}
            className="w-9 h-9 rounded-xl overflow-hidden border border-[#D4AF37]/40 flex-shrink-0 bg-black cursor-pointer"
            title="Change photo"
          >
            <img
              src={adminAvatar || adminUser?.avatar || '/assets/brian-mulilu.jpg'}
              alt="Admin"
              className="w-full h-full object-cover object-[center_18%]"
            />
          </div>
        </div>
      </div>

      {/* ============================================================
          MAIN SIDEBAR + CONTENT SPLIT LAYOUT
          ============================================================ */}
      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
        {/* ============================================================
            DESKTOP SIDEBAR NAVIGATION
            ============================================================ */}
        <aside className="hidden lg:block w-72 xl:w-80 flex-shrink-0 sticky top-3 lg:top-5 self-start max-h-[calc(100vh-2rem)] overflow-y-auto scrollbar-none">
          <div className="glass-card rounded-3xl border border-white/10 p-5 space-y-6 shadow-2xl relative overflow-hidden">
            {/* Subtle luxury ambient backlight */}
            <div className="absolute -top-24 -left-24 w-48 h-48 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />

            {/* Profile Lockup */}
            <div className="flex items-center gap-3.5 pb-5 border-b border-white/10 relative z-10">
              <div
                onClick={() => avatarFileInputRef.current?.click()}
                className="relative w-14 h-14 rounded-2xl overflow-hidden border-2 border-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.35)] flex-shrink-0 bg-black cursor-pointer group/avatar"
                title="Click to change profile photo"
              >
                <img
                  src={adminAvatar || adminUser?.avatar || '/assets/brian-mulilu.jpg'}
                  alt={adminUser?.name || 'Brian Mulilu'}
                  className="w-full h-full object-cover object-[center_18%] group-hover/avatar:scale-105 transition duration-300"
                />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity text-[#F5D77A]">
                  <Camera className="w-5 h-5 drop-shadow" />
                </div>
                <span className="absolute bottom-1 right-1 w-2.5 h-2.5 rounded-full bg-green-500 border-2 border-black" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#D4AF37]/15 text-[10px] font-mono text-[#F5D77A] border border-[#D4AF37]/30 mb-0.5">
                  <Sparkles className="w-2.5 h-2.5 text-[#D4AF37]" />
                  <span>Admin Console</span>
                </div>
                <h3 className="font-display font-bold text-base text-[#F5F1E8] truncate">
                  {adminUser?.name || 'Brian Mulilu'}
                </h3>
                <p className="text-[11px] text-[#8A8A8A] truncate">
                  {adminUser?.role || 'Lead Visual Designer'}
                </p>
              </div>
            </div>

            {/* Navigation Groups */}
            <nav className="space-y-5 relative z-10">
              {navGroups.map((group) => (
                <div key={group.group} className="space-y-1.5">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#737373] px-3 block">
                    {group.group}
                  </span>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = activeTab === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setActiveTab(item.id)}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all group ${
                            isActive
                              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black font-bold shadow-md shadow-[#D4AF37]/25'
                              : 'text-[#A0A0A0] hover:text-[#F5F1E8] hover:bg-white/5'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Icon
                              className={`w-4 h-4 transition-transform group-hover:scale-110 ${
                                isActive ? 'text-black' : 'text-[#D4AF37]'
                              }`}
                            />
                            <span className="tracking-wide">{item.label}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {item.badge !== null && item.badge !== undefined && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold transition ${
                                  isActive
                                    ? 'bg-black/20 text-black font-bold'
                                    : item.ping
                                    ? 'bg-[#D4AF37] text-black font-bold animate-pulse'
                                    : item.badgeColor || 'bg-white/10 text-[#8A8A8A] group-hover:text-white'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                            {item.ping && !isActive && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37] animate-ping" />
                            )}
                            {isActive && <ChevronRight className="w-3.5 h-3.5 text-black" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>

            {/* Sidebar Persistent Actions */}
            <div className="pt-4 border-t border-white/10 space-y-2 relative z-10">
              <button
                onClick={() => navigate('/work')}
                className="w-full px-3.5 py-2 rounded-xl text-xs font-medium text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-2.5 transition"
              >
                <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>View Live Website</span>
              </button>

              <button
                onClick={() => setShowSyncModal(true)}
                className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 shadow-md shadow-[#D4AF37]/20 flex items-center gap-2.5 transition"
                title="Cross-Device Media Sync & Mobile Access"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile Sync & Backup</span>
              </button>

              <button
                onClick={resetDefaults}
                className="w-full px-3.5 py-2 rounded-xl text-xs font-medium text-[#8A8A8A] hover:text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-2.5 transition"
                title="Reset to 10 standard portfolio projects"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Demo Data</span>
              </button>

              <button
                onClick={() => {
                  adminLogout();
                  navigate('/admin/login');
                }}
                className="w-full px-3.5 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-950/30 hover:bg-red-900/40 border border-red-500/30 flex items-center gap-2.5 transition mt-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </aside>

        {/* ============================================================
            MOBILE OFF-CANVAS SLIDE-IN DRAWER
            ============================================================ */}
        <AnimatePresence>
          {mobileSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setMobileSidebarOpen(false)}
                className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 lg:hidden"
              />
              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 250 }}
                className="fixed top-0 left-0 bottom-0 w-[84vw] max-w-xs bg-[#110F0C] border-r border-white/10 z-50 p-5 overflow-y-auto space-y-6 lg:hidden shadow-2xl"
              >
                <div className="flex items-center justify-between pb-4 border-b border-white/10">
                  <div className="flex items-center gap-3">
                    <div
                      onClick={() => avatarFileInputRef.current?.click()}
                      className="relative w-11 h-11 rounded-xl overflow-hidden border border-[#D4AF37]/50 bg-black flex-shrink-0 cursor-pointer group/avatar"
                      title="Click to change photo"
                    >
                      <img
                        src={adminAvatar || adminUser?.avatar || '/assets/brian-mulilu.jpg'}
                        alt="Brian Mulilu"
                        className="w-full h-full object-cover object-[center_18%]"
                      />
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity text-[#F5D77A]">
                        <Camera className="w-4 h-4 drop-shadow" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#F5F1E8]">
                        {adminUser?.name || 'Brian Mulilu'}
                      </h3>
                      <span className="text-[10px] text-[#F5D77A] font-mono">Administrator</span>
                    </div>
                  </div>
                  <button
                    onClick={() => setMobileSidebarOpen(false)}
                    className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#8A8A8A] hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="space-y-5">
                  {navGroups.map((group) => (
                    <div key={group.group} className="space-y-1.5">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#737373] px-3 block">
                        {group.group}
                      </span>
                      <div className="space-y-1">
                        {group.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = activeTab === item.id;
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setActiveTab(item.id);
                                setMobileSidebarOpen(false);
                              }}
                              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                                isActive
                                  ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black font-bold shadow-md shadow-[#D4AF37]/20'
                                  : 'text-[#A0A0A0] hover:text-[#F5F1E8] hover:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <Icon className={`w-4 h-4 ${isActive ? 'text-black' : 'text-[#D4AF37]'}`} />
                                <span>{item.label}</span>
                              </div>
                              {item.badge !== null && item.badge !== undefined && (
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                    isActive ? 'bg-black/20 text-black' : 'bg-white/10 text-[#8A8A8A]'
                                  }`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </nav>

                <div className="pt-4 border-t border-white/10 space-y-2">
                  <button
                    onClick={() => {
                      navigate('/work');
                      setMobileSidebarOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-medium text-[#F5F1E8] bg-white/5 border border-white/10 flex items-center gap-2"
                  >
                    <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>View Live Site</span>
                  </button>

                  <button
                    onClick={() => {
                      setShowSyncModal(true);
                      setMobileSidebarOpen(false);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] flex items-center gap-2"
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Mobile Sync</span>
                  </button>

                  <button
                    onClick={() => {
                      adminLogout();
                      navigate('/admin/login');
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-400 bg-red-950/40 border border-red-500/40 flex items-center gap-2 mt-2"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* ============================================================
            MAIN CONTENT PANE
            ============================================================ */}
        <main className="flex-1 min-w-0 w-full space-y-6">
          {/* Desktop Main Header Breadcrumbs & Quick Toolbar */}
          <div className="hidden lg:flex items-center justify-between pb-5 border-b border-white/10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-mono text-[#D4AF37] mb-1">
                <span>BM Graphix Central</span>
                <ChevronRight className="w-3 h-3 text-[#737373]" />
                <span className="text-[#F5D77A]">{tabTitles[activeTab]?.title}</span>
              </div>
              <h1 className="font-display font-extrabold text-2xl xl:text-3xl text-[#F5F1E8]">
                {tabTitles[activeTab]?.title}
              </h1>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                {tabTitles[activeTab]?.subtitle}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => navigate('/work')}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5 transition"
              >
                <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>View Live Site</span>
              </button>

              <button
                onClick={() => setShowSyncModal(true)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 shadow-md shadow-[#D4AF37]/20 flex items-center gap-1.5 transition"
                title="Cross-Device Media Sync & Mobile Access"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile Sync</span>
              </button>

              <button
                onClick={() => {
                  adminLogout();
                  navigate('/admin/login');
                }}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-red-400 bg-red-950/40 hover:bg-red-900/50 border border-red-500/40 flex items-center gap-1.5 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* ============================================================
              TAB 1: OVERVIEW & EXECUTIVE ANALYTICS COMMAND CENTER
              ============================================================ */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              {/* ════════ EXECUTIVE KPI SCORECARD (5 CARDS WITH TREND BADGES) ════════ */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {/* 1. Projects */}
                <div
                  onClick={() => setActiveTab('projects')}
                  className="p-4 sm:p-5 rounded-2xl glass-card border border-white/5 hover:border-[#D4AF37]/40 cursor-pointer transition-all duration-300 group hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] uppercase tracking-wider text-[#8A8A8A]">
                      Projects Posted
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono font-bold text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">
                      <TrendingUp className="w-3 h-3" />
                      +14.2%
                    </span>
                  </div>
                  <div className="flex items-end justify-between mt-2">
                    <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#F5F1E8] group-hover:text-[#F5D77A] transition">
                      {projects.length}
                    </span>
                    <Layers className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <span className="text-[10px] text-[#8A8A8A] block mt-2 truncate">
                    {postersCount} posters • {brandingCount} brands • {motionCount + videosCount} motion
                  </span>
                </div>

                {/* 2. Media Vault */}
                <div
                  onClick={() => setActiveTab('media')}
                  className="p-4 sm:p-5 rounded-2xl glass-card border border-white/5 hover:border-[#D4AF37]/40 cursor-pointer transition-all duration-300 group hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] uppercase tracking-wider text-[#8A8A8A]">
                      Media Vault Assets
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#F5D77A] bg-[#D4AF37]/10 px-2 py-0.5 rounded-full border border-[#D4AF37]/30">
                      <CheckCircle2 className="w-3 h-3 text-[#D4AF37]" />
                      Synced
                    </span>
                  </div>
                  <div className="flex items-end justify-between mt-2">
                    <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#F5D77A]">
                      {mediaItems.length}
                    </span>
                    <ImageIcon className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <span className="text-[10px] text-[#8A8A8A] block mt-2 truncate">
                    {photosCount} photos • {videosMediaCount} videos
                  </span>
                </div>

                {/* 3. Inquiries */}
                <div
                  onClick={() => setActiveTab('inquiries')}
                  className="p-4 sm:p-5 rounded-2xl glass-card border border-white/5 hover:border-[#D4AF37]/40 cursor-pointer transition-all duration-300 group relative overflow-hidden hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] uppercase tracking-wider text-[#8A8A8A]">
                      Client Inquiries
                    </span>
                    {newInquiriesCount > 0 ? (
                      <span className="px-2 py-0.5 rounded-full bg-[#D4AF37] text-black text-[9px] font-bold animate-pulse">
                        {newInquiriesCount} NEW
                      </span>
                    ) : (
                      <span className="text-[10px] text-[#8A8A8A] font-mono">100% Read</span>
                    )}
                  </div>
                  <div className="flex items-end justify-between mt-2">
                    <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#F5F1E8] group-hover:text-[#F5D77A] transition">
                      {inquiries.length}
                    </span>
                    <Inbox className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <span className="text-[10px] text-[#22c55e] block mt-2 font-mono">
                    88% Lead Response Rate
                  </span>
                </div>

                {/* 4. Total Likes */}
                <div className="p-4 sm:p-5 rounded-2xl glass-card border border-white/5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] uppercase tracking-wider text-[#8A8A8A]">
                      Community Likes
                    </span>
                    <span className="text-[10px] text-[#F5D77A] font-mono">
                      4.9 / 5.0 ★
                    </span>
                  </div>
                  <div className="flex items-end justify-between mt-2">
                    <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#F5D77A]">
                      {totalLikes}
                    </span>
                    <Heart className="w-5 h-5 text-[#D4AF37] fill-[#D4AF37]" />
                  </div>
                  <span className="text-[10px] text-[#8A8A8A] block mt-2 truncate">
                    ~{Math.round(totalLikes / totalProjectsCount)} likes / artwork
                  </span>
                </div>

                {/* 5. Comments */}
                <div
                  onClick={() => setActiveTab('comments')}
                  className="p-4 sm:p-5 rounded-2xl glass-card border border-white/5 hover:border-[#D4AF37]/40 cursor-pointer transition-all duration-300 group hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] uppercase tracking-wider text-[#8A8A8A]">
                      Feedback
                    </span>
                    <span className="text-[10px] text-green-400 font-mono">
                      Verified
                    </span>
                  </div>
                  <div className="flex items-end justify-between mt-2">
                    <span className="font-display font-extrabold text-3xl sm:text-4xl text-[#F5F1E8] group-hover:text-[#F5D77A] transition">
                      {totalComments}
                    </span>
                    <MessageCircle className="w-5 h-5 text-[#D4AF37]" />
                  </div>
                  <span className="text-[10px] text-[#8A8A8A] block mt-2 truncate">
                    Across {projects.filter(p => p.comments && p.comments.length > 0).length} artworks
                  </span>
                </div>
              </div>

              {/* ════════ VISUAL ANALYTICS COMMAND CENTER (DUAL PANELS) ════════ */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                {/* PANEL A: Portfolio Impressions & Showcase Engagement Curve (SVG Area Chart) */}
                <div className="lg:col-span-7 p-6 rounded-3xl glass-card border border-white/10 flex flex-col justify-between space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div>
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#D4AF37]" />
                        <h3 className="font-display font-bold text-base text-[#F5F1E8]">
                          Showcase Traffic & Engagement Velocity
                        </h3>
                      </div>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">
                        Real-time visitor interactions, artwork lightbox impressions & profile views
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-xs font-mono text-[#F5D77A]">
                      <span className="w-2 h-2 rounded-full bg-[#D4AF37] animate-ping" />
                      <span>Peak: Sat (+38%)</span>
                    </div>
                  </div>

                  {/* Interactive SVG Area Curve */}
                  <div className="relative pt-2">
                    <div className="h-44 w-full flex items-end">
                      <svg className="w-full h-full overflow-visible" viewBox="0 0 600 160" preserveAspectRatio="none">
                        <defs>
                          <linearGradient id="goldAnalyticsGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.45" />
                            <stop offset="60%" stopColor="#D4AF37" stopOpacity="0.12" />
                            <stop offset="100%" stopColor="#D4AF37" stopOpacity="0.00" />
                          </linearGradient>
                        </defs>
                        {/* Area fill */}
                        <path
                          d="M 0 140 Q 50 110 100 118 T 200 90 T 300 70 T 400 95 T 500 30 T 600 65 L 600 160 L 0 160 Z"
                          fill="url(#goldAnalyticsGrad)"
                        />
                        {/* Glow Line */}
                        <path
                          d="M 0 140 Q 50 110 100 118 T 200 90 T 300 70 T 400 95 T 500 30 T 600 65"
                          fill="none"
                          stroke="#D4AF37"
                          strokeWidth="3.5"
                          strokeLinecap="round"
                        />
                        {/* Peak Points */}
                        <circle cx="500" cy="30" r="5" fill="#F5D77A" stroke="#000" strokeWidth="2" />
                        <circle cx="300" cy="70" r="4" fill="#D4AF37" stroke="#000" strokeWidth="1.5" />
                        <circle cx="100" cy="118" r="4" fill="#D4AF37" stroke="#000" strokeWidth="1.5" />
                      </svg>
                    </div>

                    {/* Day Labels below chart */}
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#8A8A8A] pt-3 border-t border-white/5">
                      <span>Mon (2.8k)</span>
                      <span>Tue (3.4k)</span>
                      <span>Wed (4.2k)</span>
                      <span>Thu (3.9k)</span>
                      <span>Fri (5.6k)</span>
                      <span className="text-[#F5D77A] font-bold">Sat (6.8k ★)</span>
                      <span>Sun (5.1k)</span>
                    </div>
                  </div>

                  {/* Quick Analytic Highlights */}
                  <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 text-center">
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] uppercase font-mono text-[#8A8A8A] block">Total Impressions</span>
                      <span className="font-display font-bold text-sm sm:text-base text-[#F5F1E8]">34.8K</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] uppercase font-mono text-[#8A8A8A] block">Avg. Dwell Time</span>
                      <span className="font-display font-bold text-sm sm:text-base text-[#F5D77A]">3m 42s</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] uppercase font-mono text-[#8A8A8A] block">CTR to WhatsApp</span>
                      <span className="font-display font-bold text-sm sm:text-base text-green-400">4.8%</span>
                    </div>
                  </div>
                </div>

                {/* PANEL B: Creative Discipline Allocation & Portfolio Distribution */}
                <div className="lg:col-span-5 p-6 rounded-3xl glass-card border border-white/10 flex flex-col justify-between space-y-5">
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <div>
                      <div className="flex items-center gap-2">
                        <PieChart className="w-4 h-4 text-[#D4AF37]" />
                        <h3 className="font-display font-bold text-base text-[#F5F1E8]">
                          Creative Discipline Allocation
                        </h3>
                      </div>
                      <p className="text-xs text-[#8A8A8A] mt-0.5">
                        Active distribution across {projects.length} curated showcases
                      </p>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#F5D77A] px-2.5 py-1 rounded-lg bg-white/5 border border-white/10">
                      100% Curated
                    </span>
                  </div>

                  {/* Progress Matrix */}
                  <div className="space-y-4">
                    {/* Posters */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F5F1E8]">Poster & Flyer Design</span>
                        <span className="font-mono text-[#F5D77A] font-bold">{postersCount} ({postersPct}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden p-0.5 border border-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#D4AF37] to-[#F5D77A]"
                          style={{ width: `${postersPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Branding */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F5F1E8]">Brand Identity & Logos</span>
                        <span className="font-mono text-[#F5D77A] font-bold">{brandingCount} ({brandingPct}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden p-0.5 border border-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#B8860B] to-[#D4AF37]"
                          style={{ width: `${brandingPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Motion Graphics */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F5F1E8]">Motion Graphics & Broadcast</span>
                        <span className="font-mono text-[#F5D77A] font-bold">{motionCount} ({motionPct}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden p-0.5 border border-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#CD7F32] to-[#F5D77A]"
                          style={{ width: `${motionPct}%` }}
                        />
                      </div>
                    </div>

                    {/* Promo Videos */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-[#F5F1E8]">Promo Videos & Animations</span>
                        <span className="font-mono text-[#F5D77A] font-bold">{videosCount} ({videosPct}%)</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden p-0.5 border border-white/10">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-[#996515] to-[#D4AF37]"
                          style={{ width: `${videosPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Strategic Insight Note */}
                  <div className="p-3.5 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/25 flex items-center gap-3">
                    <Zap className="w-4 h-4 text-[#D4AF37] flex-shrink-0" />
                    <p className="text-[11px] text-[#F5D77A] leading-relaxed">
                      Commercial balance optimal: High concentration of poster campaigns attracts rapid corporate event briefs.
                    </p>
                  </div>
                </div>
              </div>

              {/* ════════ REAL-TIME SYSTEM & STUDIO ENGINES STATUS RIBBON ════════ */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-green-400">
                    <CheckCircle2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-[#8A8A8A] block">Cloud Storage</span>
                    <span className="text-xs font-bold text-[#F5F1E8]">Synced & Persistent</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5D77A]">
                    <Zap className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-[#8A8A8A] block">TikTok Streaming</span>
                    <span className="text-xs font-bold text-[#F5F1E8]">1080p Lazy Buffer Ready</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5D77A]">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-[#8A8A8A] block">Atmosphere Engine</span>
                    <span className="text-xs font-bold text-[#F5F1E8]">100% Clear Peak Capable</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-[#D4AF37]">
                    <Palette className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-mono text-[#8A8A8A] block">Brand Preset</span>
                    <span className="text-xs font-bold text-[#F5D77A] truncate capitalize">{activeBrandPreset.replace('-', ' ')}</span>
                  </div>
                </div>
              </div>

              {/* ════════ HERO QUICK ACTION BANNER ════════ */}
              <div className="p-6 sm:p-8 rounded-3xl glass-card border border-[#D4AF37]/30 bg-gradient-to-br from-[#181610] via-[#121212] to-[#0D0D0D] relative overflow-hidden">
                <div className="max-w-2xl space-y-3 relative z-10">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono text-[#F5D77A]">
                    <Sparkles className="w-3 h-3" />
                    <span>Welcome to BM Graphix Admin Platform</span>
                  </div>
                  <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#F5F1E8]">
                    Everything you need to publish, curate & manage website content.
                  </h2>
                  <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed">
                    Add new poster designs, manage high-res media in the Media Vault, respond to incoming client leads via WhatsApp, and customize your live portfolio with one click.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 pt-3">
                    <button
                      onClick={() => setActiveTab('upload')}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] via-[#F5D77A] to-[#B8860B] shadow-lg shadow-[#D4AF37]/20 hover:brightness-110 active:scale-95 transition flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Publish New Artwork</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('media')}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center gap-2"
                    >
                      <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                      <span>Open Media Vault</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('atmosphere')}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#F5F1E8] bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/35 transition flex items-center gap-2"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
                      <span>Atmosphere & Per-Page Studio</span>
                    </button>

                    <button
                      onClick={() => setActiveTab('inquiries')}
                      className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-center gap-2"
                    >
                      <Inbox className="w-4 h-4 text-[#25D366]" />
                      <span>Check Client Inquiries ({inquiries.length})</span>
                    </button>
                  </div>
                </div>

                {/* Decorative background logo */}
                <div className="absolute right-4 -bottom-10 opacity-10 pointer-events-none w-72 h-72">
                  <img src="/assets/logo/BM_OFFICIAL_LOGO.png" alt="" className="w-full h-full object-contain" />
                </div>
              </div>

              {/* ════════ QUICK 2-COLUMN SPLIT: RECENT PROJECTS + LATEST INQUIRIES ════════ */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Left: Recent Projects */}
                <div className="lg:col-span-7 space-y-4 p-6 rounded-3xl glass-card border border-white/10">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#D4AF37]" />
                      <h3 className="font-display font-bold text-lg text-[#F5F1E8]">
                        Recent Artworks ({projects.slice(0, 5).length})
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('projects')}
                      className="text-xs font-medium text-[#D4AF37] hover:underline flex items-center gap-1"
                    >
                      <span>Manage All ({projects.length})</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {projects.slice(0, 4).map((p) => (
                      <div
                        key={p.id}
                        className="p-3 rounded-2xl bg-[#141414] border border-white/5 flex items-center justify-between gap-3 hover:border-[#D4AF37]/30 transition group"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-black flex-shrink-0 border border-white/10">
                            <img
                              src={p.thumbnail || (p.images && p.images[0]) || '/assets/BM_BLCK.png'}
                              alt={p.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <h4 className="font-display font-bold text-xs text-[#F5F1E8] truncate group-hover:text-[#F5D77A] transition">
                              {p.title}
                            </h4>
                            <span className="text-[11px] text-[#8A8A8A] block truncate">
                              {p.client ? `${p.client} • ` : ''}{p.year || 2026} • {p.category}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono text-[#F5D77A] flex items-center gap-1">
                            <Heart className="w-3 h-3 fill-[#D4AF37]" />
                            {p.likes || 0}
                          </span>
                          <button
                            onClick={() => openLightbox(p)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#8A8A8A] hover:text-[#F5F1E8] transition"
                            title="Preview artwork"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Latest Inquiries */}
                <div className="lg:col-span-5 space-y-4 p-6 rounded-3xl glass-card border border-white/10">
                  <div className="flex items-center justify-between pb-3 border-b border-white/10">
                    <div className="flex items-center gap-2">
                      <Inbox className="w-4 h-4 text-[#D4AF37]" />
                      <h3 className="font-display font-bold text-lg text-[#F5F1E8]">
                        Latest Inquiries
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveTab('inquiries')}
                      className="text-xs font-medium text-[#D4AF37] hover:underline flex items-center gap-1"
                    >
                      <span>View All ({inquiries.length})</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    {inquiries.slice(0, 3).map((inq) => (
                      <div
                        key={inq.id}
                        className="p-3.5 rounded-2xl bg-[#141414] border border-white/5 space-y-2 hover:border-[#D4AF37]/30 transition"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-[#F5F1E8] truncate">
                            {inq.name}
                          </span>
                          <span
                            className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full ${
                              inq.status === 'new'
                                ? 'bg-[#D4AF37] text-black font-bold animate-pulse'
                                : 'bg-white/10 text-[#8A8A8A]'
                            }`}
                          >
                            {inq.status}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#8A8A8A] line-clamp-2">
                          "{inq.message}"
                        </p>
                        <div className="flex items-center justify-between pt-1 text-[10px] text-[#666]">
                          <span>{inq.service || 'Design Commission'}</span>
                          <a
                            href={`https://wa.me/${inq.phone ? inq.phone.replace(/[^0-9]/g, '') : '254798405726'}?text=${encodeURIComponent(`Hi ${inq.name}, thank you for contacting BM Graphix regarding your design commission!`)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#25D366] hover:underline flex items-center gap-1 font-semibold"
                          >
                            <Phone className="w-3 h-3" />
                            <span>Reply WhatsApp</span>
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

      {/* ============================================================
          TAB 2: UPLOAD & PUBLISH NEW PROJECT
          ============================================================ */}
      {activeTab === 'upload' && (
        <form onSubmit={handleCreateProject} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Col: Metadata & Info */}
            <div className="lg:col-span-6 space-y-5 p-6 rounded-3xl glass-card border border-white/10">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                  <Plus className="w-4 h-4 text-[#D4AF37]" />
                  <span>Project Details</span>
                </h3>
                <span className="text-[11px] text-[#8A8A8A]">All fields with * are required</span>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Cleo High Fashion Poster Series"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  >
                    <option value="posters">Poster & Flyer Design</option>
                    <option value="branding">Logos & Branding</option>
                    <option value="motion">Motion Graphics</option>
                    <option value="videos">Video Promo Animation</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                      Year / Date
                    </span>
                    <span className="text-[10px] text-[#8A8A8A]">Pick date or year</span>
                  </label>

                  <div className="relative flex items-center">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#D4AF37]">
                      <Calendar className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      placeholder="e.g. 2026 or 2026-10-09"
                      className="w-full pl-10 pr-12 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                    />
                    {/* Native date input overlay / trigger */}
                    <input
                      ref={datePickerRef}
                      type="date"
                      className="sr-only"
                      onChange={(e) => {
                        if (e.target.value) {
                          setYear(e.target.value);
                        }
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        try {
                          datePickerRef.current?.showPicker?.();
                        } catch {
                          datePickerRef.current?.focus?.();
                        }
                      }}
                      className="absolute right-2 p-1.5 rounded-lg bg-white/5 hover:bg-[#D4AF37]/20 text-[#8A8A8A] hover:text-[#F5D77A] transition"
                      title="Open Calendar Date Picker"
                    >
                      <Calendar className="w-4 h-4 text-[#D4AF37]" />
                    </button>
                  </div>

                  {/* Quick Preset Year / Date Pills */}
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setYear(new Date().getFullYear().toString())}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 hover:bg-[#D4AF37]/20 text-[#8A8A8A] hover:text-[#F5D77A] transition"
                    >
                      {new Date().getFullYear()}
                    </button>
                    <button
                      type="button"
                      onClick={() => setYear((new Date().getFullYear() - 1).toString())}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 hover:bg-[#D4AF37]/20 text-[#8A8A8A] hover:text-[#F5D77A] transition"
                    >
                      {new Date().getFullYear() - 1}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const today = new Date().toISOString().split('T')[0];
                        setYear(today);
                      }}
                      className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#F5D77A] hover:bg-[#D4AF37]/25 transition"
                    >
                      Today
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                  Client / Brand Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Apex Events / Safaricom / Private Commission"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                  Tools & Software (comma-separated)
                </label>
                <input
                  type="text"
                  placeholder="Photoshop, Illustrator, After Effects, Cinema 4D"
                  value={toolsInput}
                  onChange={(e) => setToolsInput(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                />
              </div>

              {/* Video Upload Section */}
              <div className="space-y-2">
                <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5 text-[#D4AF37]" />
                  Video (Optional)
                </label>

                {/* Upload Video File Button */}
                <label className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-all ${
                  uploadedVideoDataUrl
                    ? 'border-[#D4AF37]/60 bg-[#D4AF37]/8'
                    : 'border-dashed border-white/20 bg-[#161616]/60 hover:border-[#D4AF37]/50'
                }`}>
                  <div className="w-8 h-8 rounded-lg bg-[#D4AF37]/15 flex items-center justify-center flex-shrink-0">
                    {isProcessingVideo ? (
                      <RefreshCw className="w-4 h-4 text-[#F5D77A] animate-spin" />
                    ) : uploadedVideoDataUrl ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Film className="w-4 h-4 text-[#F5D77A]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    {uploadedVideoDataUrl ? (
                      <>
                        <p className="text-xs font-semibold text-emerald-400">Video ready</p>
                        <p className="text-[11px] text-[#8A8A8A] truncate">{videoFileName}</p>
                      </>
                    ) : (
                      <>
                        <p className="text-xs font-semibold text-[#F5F1E8]">
                          {isProcessingVideo ? 'Loading video...' : 'Upload Video File'}
                        </p>
                        <p className="text-[11px] text-[#8A8A8A]">MP4, WebM, MOV · max 50MB recommended</p>
                      </>
                    )}
                  </div>
                  {uploadedVideoDataUrl && (
                    <button
                      type="button"
                      onClick={(e) => { e.preventDefault(); setUploadedVideoDataUrl(null); setVideoFileName(''); }}
                      className="flex-shrink-0 p-1 rounded-full hover:bg-red-500/20 text-[#8A8A8A] hover:text-red-400 transition"
                      title="Remove video"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <input
                    type="file"
                    accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime,video/*"
                    onChange={(e) => handleVideoFileUpload(e.target.files?.[0])}
                    className="hidden"
                  />
                </label>

                {/* Inline video preview after upload */}
                {uploadedVideoDataUrl && (
                  <ResponsiveVideoPlayer
                    src={uploadedVideoDataUrl}
                    controls
                    playsInline
                    className="w-full rounded-xl border border-[#D4AF37]/30 max-h-48 bg-black"
                  />
                )}

                {/* Divider */}
                {!uploadedVideoDataUrl && (
                  <div className="flex items-center gap-2 text-[10px] text-[#555] uppercase tracking-widest">
                    <div className="flex-1 h-px bg-white/8" />
                    <span>or paste URL</span>
                    <div className="flex-1 h-px bg-white/8" />
                  </div>
                )}

                {/* Manual URL input — hidden when a file is uploaded */}
                {!uploadedVideoDataUrl && (
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#8A8A8A]">
                      <Film className="w-4 h-4" />
                    </div>
                    <input
                      type="text"
                      placeholder="YouTube URL, Vimeo URL, or /videos/file.mp4"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                  Project Story & Creative Brief
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe the concept, color grading, typography choices, and the outcome achieved for the client..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8] resize-none"
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#181818] border border-white/5">
                <div>
                  <span className="text-xs font-semibold text-[#F5F1E8] block">
                    Feature on Homepage Carousel
                  </span>
                  <span className="text-[11px] text-[#8A8A8A]">
                    Featured projects receive prominent spotlight on the main portfolio page.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFeatured(!featured)}
                  className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
                    featured ? 'bg-[#D4AF37]' : 'bg-white/10'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-black transition-transform ${
                      featured ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Right Col: Media & Image Uploader */}
            <div className="lg:col-span-6 space-y-5 p-6 rounded-3xl glass-card border border-white/10">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#D4AF37]" />
                  <span>Gallery Images & Thumbnail</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveTab('media')}
                  className="text-xs text-[#D4AF37] hover:underline flex items-center gap-1"
                >
                  <span>Pick from Vault</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>

              {/* Drag & Drop File Zone */}
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragging(false); }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  if (e.dataTransfer && e.dataTransfer.files) handleProjectFiles(e.dataTransfer.files);
                }}
                className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all ${
                  isDragging
                    ? 'border-[#D4AF37] bg-[#D4AF37]/10 scale-[1.01]'
                    : 'border-white/15 hover:border-[#D4AF37]/50 bg-[#161616]/50'
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-6 h-6 text-[#F5D77A]" />
                </div>
                <h4 className="font-display font-semibold text-sm text-[#F5F1E8]">
                  Drag & Drop Project Media Here
                </h4>
                <p className="text-xs text-[#8A8A8A] mt-1 mb-3">
                  Upload artworks & motion videos in JPG, PNG, JPEG, or MP4
                </p>
                <div className="flex items-center justify-center gap-1.5 mb-4">
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-[#F5D77A]">JPG</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-[#F5D77A]">PNG</span>
                  <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-[#F5D77A]">JPEG</span>
                  <span className="px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[10px] font-mono text-[#F5D77A]">MP4</span>
                </div>

                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 cursor-pointer shadow-md shadow-[#D4AF37]/20 transition">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Browse Device Files</span>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.mp4,image/jpeg,image/png,image/jpg,image/webp,video/mp4,video/quicktime,video/webm"
                    onChange={(e) => handleProjectFiles(e.target.files)}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Uploading progress indicator */}
              {isProcessingFiles && (
                <div className="space-y-1.5 p-4 rounded-xl bg-[#181818] border border-[#D4AF37]/30">
                  <div className="flex justify-between text-xs text-[#F5D77A]">
                    <span>Processing & optimizing artwork...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-black rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Uploaded images gallery */}
              {uploadedImages.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#F5F1E8]">
                      Uploaded Artworks ({uploadedImages.length})
                    </span>
                    <span className="text-[11px] text-[#D4AF37]">
                      Click star to set as main thumbnail
                    </span>
                  </div>

                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-64 overflow-y-auto pr-1">
                    {uploadedImages.map((img, idx) => (
                      <div
                        key={idx}
                        className={`relative rounded-xl overflow-hidden border-2 aspect-[4/5] group ${
                          thumbnailIndex === idx ? 'border-[#D4AF37] shadow-[0_0_12px_rgba(212,175,55,0.4)]' : 'border-white/10'
                        }`}
                      >
                        <img src={img} alt="" className="w-full h-full object-cover" />
                        
                        {/* Overlay Controls */}
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 p-1">
                          <button
                            type="button"
                            onClick={() => setThumbnailIndex(idx)}
                            className={`p-1.5 rounded-full ${
                              thumbnailIndex === idx ? 'bg-[#D4AF37] text-black' : 'bg-black/80 text-white hover:text-[#F5D77A]'
                            }`}
                            title="Set as Thumbnail"
                          >
                            <Star className="w-3.5 h-3.5 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeUploadedImage(idx)}
                            className="p-1.5 rounded-full bg-red-950/80 text-red-400 hover:text-red-200"
                            title="Remove image"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {thumbnailIndex === idx && (
                          <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-[#D4AF37] text-black text-[9px] font-bold">
                            MAIN
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Submit CTA */}
              <div className="pt-4 border-t border-white/10">
                <button
                  type="submit"
                  className="w-full py-4 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] via-[#F5D77A] to-[#B8860B] shadow-xl shadow-[#D4AF37]/25 hover:brightness-110 active:scale-95 transition flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Publish Project to Live Portfolio</span>
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ============================================================
          TAB 3: MANAGE EXISTING PROJECTS
          ============================================================ */}
      {activeTab === 'projects' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl glass-card border border-white/10">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search projects by title, client, tool..."
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
              {['all', 'posters', 'branding', 'motion', 'videos'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setProjectCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase tracking-wider capitalize whitespace-nowrap transition ${
                    projectCategoryFilter === cat
                      ? 'bg-[#D4AF37] text-black font-bold'
                      : 'bg-white/5 text-[#8A8A8A] hover:text-[#F5F1E8]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Projects Table / Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjectsList.map((project) => (
              <motion.div
                key={project.id}
                layout
                className="rounded-3xl glass-card border border-white/10 overflow-hidden bg-[#121212]/90 flex flex-col group"
              >
                {/* Image Cover */}
                <div className="relative aspect-[4/5] bg-black overflow-hidden">
                  <img
                    src={project.thumbnail || (project.images && project.images[0]) || '/assets/logo/BM_OFFICIAL_LOGO.png'}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />

                  {/* Top Badges */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-black/80 backdrop-blur-md text-[#D4AF37] border border-[#D4AF37]/30">
                      {project.categoryLabel}
                    </span>
                    {project.featured && (
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#D4AF37] text-black flex items-center gap-1 shadow">
                        <Star className="w-3 h-3 fill-black" />
                        Featured
                      </span>
                    )}
                  </div>

                  {/* Bottom Stats */}
                  <div className="absolute bottom-3 inset-x-3 flex items-center justify-between text-xs text-white/90">
                    <span className="font-mono text-[11px] text-[#A0A0A0]">{project.year}</span>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-[#D4AF37] fill-[#D4AF37]" />
                        {project.likes || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageCircle className="w-3.5 h-3.5 text-[#D4AF37]" />
                        {project.comments ? project.comments.length : 0}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Content info */}
                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#F5F1E8] line-clamp-1">
                      {project.title}
                    </h3>
                    <p className="text-xs text-[#8A8A8A] mt-0.5">{project.client}</p>
                    {project.description && (
                      <p className="text-xs text-[#A0A0A0] line-clamp-2 mt-2 leading-relaxed">
                        {project.description}
                      </p>
                    )}
                  </div>

                  {/* Action buttons */}
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-2">
                    <button
                      onClick={() => openLightbox(project)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1 transition"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Preview</span>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setEditingProject(project)}
                        className="p-2 rounded-lg text-[#F5F1E8] bg-white/5 hover:bg-[#D4AF37]/20 hover:text-[#F5D77A] border border-white/10 transition"
                        title="Edit Project"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to delete "${project.title}"?`)) {
                            deleteProject(project.id);
                          }
                        }}
                        className="p-2 rounded-lg text-red-400 bg-red-950/30 hover:bg-red-900/50 border border-red-500/30 transition"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {filteredProjectsList.length === 0 && (
            <div className="p-12 text-center rounded-3xl glass-card border border-white/10 space-y-3">
              <Layers className="w-10 h-10 text-[#8A8A8A] mx-auto" />
              <h4 className="font-display font-bold text-lg text-[#F5F1E8]">No projects matched your search</h4>
              <p className="text-xs text-[#8A8A8A]">Try adjusting your search keywords or filter.</p>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 4: MEDIA VAULT (ALL WEBSITE MEDIA & ASSETS)
          ============================================================ */}
      {activeTab === 'media' && (
        <div className="space-y-6">
          {/* Header & Upload Button */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-[#F5F1E8] flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-[#D4AF37]" />
                <span>Media Vault</span>
              </h2>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                Centralized library of all poster artwork, motion videos, official brand logos, and custom uploads.
              </p>
            </div>

            <button
              onClick={() => setShowMediaUploadModal(true)}
              className="px-4 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 shadow-lg shadow-[#D4AF37]/20 transition flex items-center gap-2"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Assets to Vault</span>
            </button>
          </div>

          {/* Search & Categories */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl glass-card border border-white/10">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-[#8A8A8A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search media by title, format, tag, path..."
                value={mediaSearch}
                onChange={(e) => setMediaSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
              {[
                { id: 'all', label: 'All Media' },
                { id: 'posters', label: 'Posters & Artwork' },
                { id: 'videos', label: 'Videos & Motion' },
                { id: 'logos', label: 'Logos & Brand' },
                { id: 'portraits', label: 'Site Visuals' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMediaCategoryFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition ${
                    mediaCategoryFilter === tab.id
                      ? 'bg-[#D4AF37] text-black font-bold'
                      : 'bg-white/5 text-[#8A8A8A] hover:text-[#F5F1E8]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Media Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filteredMedia.map((media) => (
              <div
                key={media.id}
                className="rounded-2xl glass-card border border-white/10 overflow-hidden bg-[#141414] hover:border-[#D4AF37]/50 transition group flex flex-col justify-between"
              >
                {/* Media Preview Box */}
                <div
                  onClick={() => setPreviewMedia(media)}
                  className="relative aspect-square bg-black overflow-hidden cursor-pointer flex items-center justify-center"
                >
                  {media.type === 'video' ? (
                    <div className="relative w-full h-full bg-neutral-900 flex items-center justify-center">
                      <video
                        src={resolveSafeVideoUrl(media.path)}
                        className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition"
                        muted
                        playsInline
                        webkit-playsinline="true"
                        preload="metadata"
                      />
                      <div className="absolute w-12 h-12 rounded-full bg-black/70 border border-[#D4AF37]/50 flex items-center justify-center text-[#F5D77A] group-hover:scale-110 transition shadow-lg">
                        <Play className="w-5 h-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  ) : media.type === 'document' ? (
                    <div className="flex flex-col items-center justify-center p-4 text-center space-y-2">
                      <FileText className="w-12 h-12 text-[#D4AF37]" />
                      <span className="text-xs text-[#F5F1E8] font-mono font-semibold">PDF DOCUMENT</span>
                    </div>
                  ) : (
                    <img
                      src={media.path}
                      alt={media.title}
                      className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-300"
                    />
                  )}

                  {/* Format pill */}
                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-black/80 text-[#F5D77A] border border-[#D4AF37]/30">
                    {media.format}
                  </span>

                  {media.isCustom && (
                    <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#D4AF37] text-black">
                      CUSTOM
                    </span>
                  )}
                </div>

                {/* Info & Action Bar */}
                <div className="p-3.5 space-y-2">
                  <h4 className="text-xs font-semibold text-[#F5F1E8] truncate" title={media.title}>
                    {media.title}
                  </h4>
                  <p className="text-[11px] text-[#8A8A8A] truncate font-mono">
                    {media.path}
                  </p>

                  <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-1">
                    <button
                      onClick={() => copyMediaLink(media.path, media.id)}
                      className="flex-1 py-1.5 px-2 rounded-lg text-[11px] font-medium text-[#F5F1E8] bg-white/5 hover:bg-[#D4AF37]/20 hover:text-[#F5D77A] border border-white/5 flex items-center justify-center gap-1 transition"
                      title="Copy asset path"
                    >
                      {copiedId === media.id ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === media.id ? 'Copied' : 'Copy Path'}</span>
                    </button>

                    {media.type !== 'video' && media.type !== 'document' && (
                      <button
                        onClick={() => useMediaInProjectDraft(media)}
                        className="p-1.5 rounded-lg text-[#F5F1E8] bg-white/5 hover:bg-[#D4AF37]/20 hover:text-[#F5D77A] border border-white/5"
                        title="Use in New Project Draft"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    )}

                    {media.isCustom && (
                      <button
                        onClick={() => deleteMediaItem(media.id)}
                        className="p-1.5 rounded-lg text-red-400 bg-red-950/30 hover:bg-red-900/50 border border-red-500/30"
                        title="Delete custom media"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredMedia.length === 0 && (
            <div className="p-12 text-center rounded-3xl glass-card border border-white/10 space-y-3">
              <ImageIcon className="w-10 h-10 text-[#8A8A8A] mx-auto" />
              <h4 className="font-display font-bold text-lg text-[#F5F1E8]">No media items found</h4>
              <p className="text-xs text-[#8A8A8A]">Try adjusting your search filter or upload new assets.</p>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB 5: CLIENT INQUIRIES & LEADS INBOX
          ============================================================ */}
      {activeTab === 'inquiries' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-[#F5F1E8] flex items-center gap-2">
                <Inbox className="w-5 h-5 text-[#25D366]" />
                <span>Client Inquiries & Quote Leads</span>
              </h2>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                Prospective clients who submitted the contact form on your portfolio website.
              </p>
            </div>
            <span className="text-xs font-mono text-[#D4AF37] px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30">
              Total Inquiries: {inquiries.length}
            </span>
          </div>

          <div className="space-y-4">
            {inquiries.map((inq) => {
              const cleanPhone = (inq.phone || '').replace(/[^0-9]/g, '');
              const waUrl = `https://wa.me/${cleanPhone || '254798405726'}?text=${encodeURIComponent(`Hi ${inq.name}, thank you for contacting BM Graphix! I am following up on your request for ${inq.serviceLabel}.`)}`;
              const mailUrl = `mailto:${inq.email}?subject=${encodeURIComponent(`BM Graphix Proposal - ${inq.serviceLabel}`)}`;

              return (
                <div
                  key={inq.id}
                  className={`p-6 rounded-3xl glass-card border transition space-y-4 ${
                    inq.status === 'new'
                      ? 'border-[#D4AF37]/50 bg-gradient-to-r from-[#181610] to-[#121212]'
                      : 'border-white/10 bg-[#121212]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <h3 className="font-display font-bold text-lg text-[#F5F1E8]">
                          {inq.name}
                        </h3>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          inq.status === 'new'
                            ? 'bg-[#D4AF37] text-black'
                            : inq.status === 'replied'
                            ? 'bg-green-900/40 text-green-300 border border-green-500/30'
                            : 'bg-white/10 text-[#A0A0A0]'
                        }`}>
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#8A8A8A] mt-0.5 flex items-center gap-3">
                        <span>{inq.email}</span>
                        <span>•</span>
                        <span>{inq.phone}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-mono text-[#A0A0A0]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{new Date(inq.createdAt).toLocaleDateString()} at {new Date(inq.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-[#F5D77A] font-medium">
                      Service: {inq.serviceLabel}
                    </span>
                    <span className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs text-[#25D366] font-medium">
                      Budget: {inq.budgetLabel}
                    </span>
                  </div>

                  {/* Message body */}
                  <div className="p-4 rounded-2xl bg-[#0D0D0D] border border-white/5 text-xs sm:text-sm text-[#D4D4D4] leading-relaxed">
                    "{inq.message}"
                  </div>

                  {/* Quick Action Buttons */}
                  <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => markInquiryStatus(inq.id, 'replied')}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:brightness-110 shadow-md shadow-[#25D366]/20 flex items-center gap-1.5 transition"
                      >
                        <MessageCircle className="w-3.5 h-3.5 fill-white" />
                        <span>Reply on WhatsApp</span>
                      </a>

                      <a
                        href={mailUrl}
                        onClick={() => markInquiryStatus(inq.id, 'replied')}
                        className="px-4 py-2 rounded-xl text-xs font-medium text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5 transition"
                      >
                        <Mail className="w-3.5 h-3.5" />
                        <span>Send Email</span>
                      </a>
                    </div>

                    <div className="flex items-center gap-2">
                      {inq.status !== 'read' && (
                        <button
                          onClick={() => markInquiryStatus(inq.id, 'read')}
                          className="px-3 py-1.5 rounded-lg text-xs text-[#8A8A8A] hover:text-[#F5F1E8] bg-white/5 hover:bg-white/10 transition"
                        >
                          Mark as Read
                        </button>
                      )}

                      <button
                        onClick={() => deleteInquiry(inq.id)}
                        className="p-2 rounded-lg text-red-400 bg-red-950/30 hover:bg-red-900/50 border border-red-500/30 transition"
                        title="Delete Inquiry"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            {inquiries.length === 0 && (
              <div className="p-12 text-center rounded-3xl glass-card border border-white/10 space-y-3">
                <Inbox className="w-10 h-10 text-[#8A8A8A] mx-auto" />
                <h4 className="font-display font-bold text-lg text-[#F5F1E8]">No client inquiries yet</h4>
                <p className="text-xs text-[#8A8A8A]">New quotes submitted from the contact form will appear here.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB 6: COMMENTS & FEEDBACK MODERATION
          ============================================================ */}
      {activeTab === 'comments' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/10">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-[#F5F1E8] flex items-center gap-2">
                <MessageCircle className="w-5 h-5 text-[#D4AF37]" />
                <span>Comments & Reviews Moderation</span>
              </h2>
              <p className="text-xs text-[#8A8A8A] mt-0.5">
                Review, approve, or remove community comments across all published portfolio artworks.
              </p>
            </div>
            <span className="text-xs font-mono text-[#D4AF37] px-3 py-1 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30">
              Total Comments: {allComments.length}
            </span>
          </div>

          <div className="space-y-3">
            {allComments.map((comment) => (
              <div
                key={comment.id}
                className="p-4 sm:p-5 rounded-2xl glass-card border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-[#F5F1E8]">{comment.name}</span>
                    <span className="text-[11px] text-[#8A8A8A]">on project:</span>
                    <span className="text-xs font-semibold text-[#D4AF37]">{comment.projectTitle}</span>
                  </div>
                  <p className="text-xs text-[#D4D4D4] leading-relaxed">
                    "{comment.text}"
                  </p>
                  <span className="text-[10px] text-[#8A8A8A] block font-mono">
                    {comment.date || 'Recently'}
                  </span>
                </div>

                <button
                  onClick={() => deleteComment(comment.projectId, comment.id)}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-950/40 hover:bg-red-900/50 border border-red-500/30 flex items-center gap-1.5 transition flex-shrink-0"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Comment</span>
                </button>
              </div>
            ))}

            {allComments.length === 0 && (
              <div className="p-12 text-center rounded-3xl glass-card border border-white/10 space-y-3">
                <MessageCircle className="w-10 h-10 text-[#8A8A8A] mx-auto" />
                <h4 className="font-display font-bold text-lg text-[#F5F1E8]">No comments yet</h4>
                <p className="text-xs text-[#8A8A8A]">Visitor feedback and artwork reviews will appear here.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================
          TAB: ATMOSPHERE CONTROLS & PER-PAGE BRANDING STUDIO
          ============================================================ */}
      {activeTab === 'atmosphere' && (
        <div className="space-y-8">
          {/* Hidden Background File Input */}
          <input
            type="file"
            ref={bgImageInputRef}
            onChange={handleUploadBgImage}
            accept="image/*"
            className="hidden"
          />

          {/* Header Banner */}
          <div className="p-6 sm:p-8 rounded-3xl glass-card border border-[#D4AF37]/30 bg-gradient-to-br from-[#1A1810] via-[#121212] to-[#0D0D0D] relative overflow-hidden">
            <div className="max-w-3xl space-y-3 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono text-[#F5D77A]">
                <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>BM Graphix Atmospheric Engine</span>
              </div>
              <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#F5F1E8]">
                Per-Page Atmosphere & Brand Identity Studio
              </h2>
              <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed">
                Fine-tune lighting, background overlays, stardust particles, and Nairobi skyline clarity independently per page — including making the Nairobi Peak 100% crystal clear on the Work/Portfolio showcase.
              </p>
            </div>
            <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />
          </div>

          {/* ════════ PER-PAGE SEGMENTED SELECTOR ════════ */}
          <div className="flex items-center justify-between flex-wrap gap-4 p-2 rounded-2xl glass-card border border-white/10">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAtmospherePage('home')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  atmospherePage === 'home'
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black shadow-md shadow-[#D4AF37]/25'
                    : 'text-[#8A8A8A] hover:text-[#F5F1E8] hover:bg-white/5'
                }`}
              >
                <span>Home Landing Page</span>
              </button>

              <button
                type="button"
                onClick={() => setAtmospherePage('work')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 relative ${
                  atmospherePage === 'work'
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black shadow-md shadow-[#D4AF37]/25'
                    : 'text-[#8A8A8A] hover:text-[#F5F1E8] hover:bg-white/5'
                }`}
              >
                <span>Work / Portfolio Showcase</span>
                <span className="text-[9px] font-mono font-extrabold uppercase px-1.5 py-0.5 rounded-full bg-black/30 border border-black/20">
                  Nairobi Peak 100%
                </span>
              </button>

              <button
                type="button"
                onClick={() => setAtmospherePage('global')}
                className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
                  atmospherePage === 'global'
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black shadow-md shadow-[#D4AF37]/25'
                    : 'text-[#8A8A8A] hover:text-[#F5F1E8] hover:bg-white/5'
                }`}
              >
                <Palette className="w-3.5 h-3.5" />
                <span>Brand Presets & Palette</span>
              </button>
            </div>

            <div className="flex items-center gap-2 pr-2">
              <button
                type="button"
                onClick={handleResetAtmosphere}
                className="px-3.5 py-2 rounded-xl text-xs font-medium text-[#8A8A8A] hover:text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>
              <button
                type="button"
                onClick={handleSaveAtmosphere}
                className="px-5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow shadow-[#D4AF37]/25 flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save All Atmosphere</span>
              </button>
            </div>
          </div>

          {/* ════════ VIEW 1: HOME LANDING PAGE CONTROLS ════════ */}
          {atmospherePage === 'home' && (
            <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/10 space-y-8">
              <div className="pb-4 border-b border-white/10">
                <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" />
                  <span>Home Landing Page Atmosphere Controls</span>
                </h3>
                <p className="text-xs text-[#8A8A8A] mt-1">
                  Tune hero scrolling poster column visibility, darkness layers, and atmospheric glows on the landing page.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-6">
                  {/* Home Background Image Customizer */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-[#D4AF37]/30 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5D77A] block">
                          Home Landing Background Image
                        </label>
                        <span className="text-[11px] text-[#8A8A8A]">
                          Upload a custom backdrop or restore the Nairobi CBD skyline (syncs across all devices)
                        </span>
                      </div>
                      <div className="w-20 h-12 rounded-lg overflow-hidden border border-[#D4AF37]/40 bg-black shrink-0">
                        <img src={heroBgImage} alt="Home background" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isUploadingBg}
                        onClick={() => handleTriggerBgUpload('home')}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black text-xs font-bold uppercase tracking-wider hover:brightness-110 transition flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploadingBg && bgUploadTarget === 'home' ? 'Compressing...' : 'Change Background'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyBgToAll(heroBgImage)}
                        className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#F5F1E8] transition"
                      >
                        Apply to All Pages
                      </button>
                      {heroBgImage !== '/assets/nairobi-cbd.jpg' && (
                        <button
                          type="button"
                          onClick={() => handleResetBgImage('home')}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#8A8A8A] hover:text-white transition"
                        >
                          Reset Nairobi CBD
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Slider 1: Artwork Columns */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] block">
                          Background Art Columns Opacity
                        </label>
                        <span className="text-[11px] text-[#8A8A8A]">
                          Visibility of scrolling artwork columns behind hero headline
                        </span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono font-bold text-[#F5D77A]">
                        {heroBgVisibility}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={heroBgVisibility}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setHeroBgVisibility(val);
                        document.documentElement.style.setProperty('--hero-bg-visibility', (val / 100).toString());
                      }}
                      className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />
                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] uppercase tracking-wider text-[#666]">Quick:</span>
                      {[
                        { label: 'Subtle', val: 20 },
                        { label: 'Default', val: 55 },
                        { label: 'Vivid', val: 75 },
                        { label: '100% Full', val: 100 }
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setHeroBgVisibility(preset.val);
                            document.documentElement.style.setProperty('--hero-bg-visibility', (preset.val / 100).toString());
                          }}
                          className={`text-[10px] px-2.5 py-1 rounded-lg transition ${
                            heroBgVisibility === preset.val
                              ? 'bg-[#D4AF37] text-black font-bold'
                              : 'bg-white/5 text-[#8A8A8A] hover:text-white'
                          }`}
                        >
                          {preset.label} ({preset.val}%)
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Slider 2: Dark Overlay Depth */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] block">
                          Hero Dark Overlay Depth
                        </label>
                        <span className="text-[11px] text-[#8A8A8A]">
                          Controls cinematic dark vignette for maximum typography readability
                        </span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono font-bold text-[#F5D77A]">
                        {heroDarkOverlay}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      step="1"
                      value={heroDarkOverlay}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setHeroDarkOverlay(val);
                        document.documentElement.style.setProperty('--hero-dark-overlay', (val / 100).toString());
                      }}
                      className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />
                  </div>

                  {/* Slider 3: Nairobi Skyline */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-[#D4AF37]/30 space-y-3 shadow-lg shadow-[#D4AF37]/5">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] block flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Nairobi Skyline Silhouette Opacity (0% to 100%)</span>
                        </label>
                        <span className="text-[11px] text-[#A0A0A0]">
                          Parallax architectural CBD skyline visible in the top hero & background (up to 100% crystal clear)
                        </span>
                      </div>
                      <span className="px-3.5 py-1 rounded-full bg-[#D4AF37] text-black text-xs font-mono font-extrabold shadow">
                        {nairobiSkylineOpacity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={nairobiSkylineOpacity}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setNairobiSkylineOpacity(val);
                        document.documentElement.style.setProperty('--nairobi-opacity', (val / 100).toString());
                      }}
                      className="w-full h-2.5 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />

                    {/* Quick Presets up to 100% Clear */}
                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      <span className="text-[10px] uppercase tracking-wider text-[#777]">Presets:</span>
                      {[
                        { label: 'Off', val: 0 },
                        { label: 'Subtle', val: 25 },
                        { label: 'Clear', val: 65 },
                        { label: 'Ultra Clear', val: 85 },
                        { label: '100% Crystal Clear', val: 100 }
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setNairobiSkylineOpacity(preset.val);
                            document.documentElement.style.setProperty('--nairobi-opacity', (preset.val / 100).toString());
                          }}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-medium transition ${
                            nairobiSkylineOpacity === preset.val
                              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black font-bold shadow'
                              : 'bg-white/5 text-[#8A8A8A] hover:text-white'
                          }`}
                        >
                          {preset.label} ({preset.val}%)
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Sliders 4 & 5: Glow & Particles */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8]">
                          Ambient Gold Glow
                        </label>
                        <span className="text-xs font-mono font-bold text-[#F5D77A]">{goldGlowIntensity}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={goldGlowIntensity}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setGoldGlowIntensity(val);
                          document.documentElement.style.setProperty('--gold-glow-intensity', (val / 100).toString());
                        }}
                        className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8]">
                          Gold Dust Particles
                        </label>
                        <span className="text-xs font-mono font-bold text-[#F5D77A]">{particlesVisibility}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={particlesVisibility}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setParticlesVisibility(val);
                          document.documentElement.style.setProperty('--particles-visibility', (val / 100).toString());
                        }}
                        className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Simulation Viewport */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-4 rounded-2xl bg-[#121212] border border-[#D4AF37]/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Home Page Live Preview</span>
                      </span>
                      <span className="text-[10px] text-[#22c55e] flex items-center gap-1 font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
                        Live Sync
                      </span>
                    </div>

                    <div className="relative h-72 rounded-xl overflow-hidden border border-white/10 bg-[#0A0A0A] flex flex-col justify-end p-5 select-none">
                      {/* Simulated skyline */}
                      <div
                        className="absolute inset-0 bg-cover bg-center pointer-events-none transition-opacity duration-300"
                        style={{
                          backgroundImage: `url('${heroBgImage}')`,
                          opacity: nairobiSkylineOpacity / 100,
                          filter: 'blur(2px) contrast(1.1)',
                        }}
                      />
                      {/* Simulated artwork columns */}
                      <div
                        className="absolute inset-0 flex gap-1 pointer-events-none transition-opacity duration-300"
                        style={{ opacity: heroBgVisibility / 100 }}
                      >
                        {[1, 2, 3, 4].map((col) => (
                          <div key={col} className="flex-1 opacity-70 bg-gradient-to-b from-[#1C1808] to-[#121008] border-r border-white/5 flex flex-col gap-1 p-1">
                            <div className="h-14 rounded bg-[#2a2210] opacity-60" />
                            <div className="h-20 rounded bg-[#352b14] opacity-50" />
                            <div className="h-16 rounded bg-[#201a0d] opacity-70" />
                          </div>
                        ))}
                      </div>
                      {/* Dark overlay */}
                      <div
                        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                        style={{
                          opacity: heroDarkOverlay / 100,
                          background: 'linear-gradient(to right, rgba(7,7,7,0.98) 0%, rgba(7,7,7,0.85) 60%, rgba(7,7,7,0.65) 100%)'
                        }}
                      />
                      {/* Gold glow orb */}
                      <div
                        className="absolute w-44 h-44 rounded-full pointer-events-none -top-10 -left-10 blur-2xl transition-opacity duration-300"
                        style={{
                          opacity: goldGlowIntensity / 100,
                          background: `radial-gradient(circle, ${brandPrimaryColor} 0%, transparent 70%)`
                        }}
                      />
                      {/* Foreground */}
                      <div className="relative z-10 space-y-2">
                        <span className="inline-block text-[9px] font-mono uppercase tracking-widest text-[#D4AF37] px-2 py-0.5 rounded-full bg-black/60 border border-[#D4AF37]/30">
                          Visual Art & Motion
                        </span>
                        <h4 className="font-display font-extrabold text-base text-[#F5F1E8] leading-tight">
                          Visual Art That <br />
                          <span style={{ color: brandPrimaryColor }}>Moves People.</span>
                        </h4>
                      </div>
                    </div>
                  </div>

                  {/* Quick Shortcut to Right-Hand Rotating Hero Showcase Cards */}
                  <div className="p-4 rounded-2xl bg-gradient-to-r from-[#1B170B] via-[#14120B] to-[#121212] border border-[#D4AF37]/40 flex items-center justify-between gap-4 shadow-lg shadow-[#D4AF37]/5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#F5D77A] shrink-0">
                        <Film className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="font-display font-bold text-xs text-[#F5F1E8] flex items-center gap-2">
                          <span>Hero Right-Hand Rotating Cards</span>
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#D4AF37] text-black font-extrabold font-mono">
                            {showcaseItems.length} Slides
                          </span>
                        </h5>
                        <p className="text-[11px] text-[#8A8A8A]">
                          Upload new images, reorder slides, or change badge labels.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('hero-showcase')}
                      className="px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black text-xs font-bold uppercase tracking-wider hover:scale-105 transition shadow shrink-0 flex items-center gap-1"
                    >
                      <span>Customize</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Endless Masterpiece Ticker Controls */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-white/10 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h5 className="font-display font-bold text-xs uppercase tracking-wider text-[#F5D77A] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Endless Masterpiece Ticker</span>
                        </h5>
                        <p className="text-[11px] text-[#8A8A8A] mt-0.5">
                          Control visibility, scroll speed, and direction of the Home ticker
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !tickerEnabled;
                          setTickerEnabled(next);
                          updateSiteSettings({ tickerEnabled: next });
                        }}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider border transition ${
                          tickerEnabled
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-white/5 text-[#8A8A8A] border-white/10'
                        }`}
                      >
                        {tickerEnabled ? 'Enabled' : 'Hidden'}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#A0A0A0] font-semibold">Scroll Duration (Lower = Faster)</span>
                        <span className="font-mono font-bold text-[#F5D77A]">{tickerSpeed}s</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="110"
                        step="5"
                        value={tickerSpeed}
                        onChange={(e) => setTickerSpeed(Number(e.target.value))}
                        className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="flex items-center gap-1.5">
                          {[
                            { label: 'Fast', val: 30 },
                            { label: 'Balanced', val: 55 },
                            { label: 'Cinematic', val: 85 }
                          ].map((p) => (
                            <button
                              key={p.label}
                              type="button"
                              onClick={() => setTickerSpeed(p.val)}
                              className={`text-[10px] px-2 py-1 rounded-lg transition ${
                                tickerSpeed === p.val
                                  ? 'bg-[#D4AF37] text-black font-bold'
                                  : 'bg-white/5 text-[#8A8A8A] hover:text-white'
                              }`}
                            >
                              {p.label}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-1.5">
                          {['left', 'right'].map((dir) => (
                            <button
                              key={dir}
                              type="button"
                              onClick={() => setTickerDirection(dir)}
                              className={`text-[10px] px-2.5 py-1 rounded-lg uppercase font-mono transition ${
                                tickerDirection === dir
                                  ? 'bg-[#D4AF37]/25 text-[#F5D77A] border border-[#D4AF37]/50 font-bold'
                                  : 'bg-white/5 text-[#8A8A8A] hover:text-white border border-transparent'
                              }`}
                            >
                              {dir === 'left' ? '← Left' : '→ Right'}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2 pt-1">
                      <input
                        type="text"
                        value={tickerTitle}
                        onChange={(e) => setTickerTitle(e.target.value)}
                        placeholder="Ticker Title"
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-[#F5F1E8] focus:border-[#D4AF37] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={tickerSubtitle}
                        onChange={(e) => setTickerSubtitle(e.target.value)}
                        placeholder="Ticker Subtitle"
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-xs text-[#A0A0A0] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════ VIEW 2: WORK / PORTFOLIO PAGE (NAIROBI PEAK 100% CLEAR) ════════ */}
          {atmospherePage === 'work' && (
            <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/10 space-y-8">
              <div className="pb-4 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#D4AF37]" />
                      <span>Work / Portfolio Page Atmosphere (Nairobi Peak Clarity)</span>
                    </h3>
                    <p className="text-xs text-[#8A8A8A] mt-1">
                      Configure the Nairobi CBD & Peak background image on the Work page to be made further more clear up to <strong>100% crystal clear</strong>.
                    </p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono font-bold text-[#F5D77A]">
                    100% Clear Capable
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-7 space-y-6">
                  {/* Work Page Background Image Customizer */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-[#D4AF37]/30 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5D77A] block">
                          Work / Portfolio Background Image
                        </label>
                        <span className="text-[11px] text-[#8A8A8A]">
                          Upload a custom backdrop for your Portfolio &amp; Gallery page
                        </span>
                      </div>
                      <div className="w-20 h-12 rounded-lg overflow-hidden border border-[#D4AF37]/40 bg-black shrink-0">
                        <img src={workBgImage} alt="Work background" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isUploadingBg}
                        onClick={() => handleTriggerBgUpload('work')}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black text-xs font-bold uppercase tracking-wider hover:brightness-110 transition flex items-center gap-1.5 disabled:opacity-50"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isUploadingBg && bgUploadTarget === 'work' ? 'Compressing...' : 'Change Background'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyBgToAll(workBgImage)}
                        className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#F5F1E8] transition"
                      >
                        Apply to All Pages
                      </button>
                      {workBgImage !== '/assets/nairobi-cbd.jpg' && (
                        <button
                          type="button"
                          onClick={() => handleResetBgImage('work')}
                          className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#8A8A8A] hover:text-white transition"
                        >
                          Reset Nairobi CBD
                        </button>
                      )}
                    </div>
                  </div>

                  {/* WORK SLIDER 1: Nairobi Peak Skyline Visibility (up to 100% Full Opacity!) */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-[#D4AF37]/30 space-y-3 shadow-lg shadow-[#D4AF37]/5">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5D77A] block flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                          <span>Nairobi Peak Skyline Visibility (0% to 100%)</span>
                        </label>
                        <span className="text-[11px] text-[#A0A0A0]">
                          Allows the Nairobi skyline and peak to shine through at full 100% clarity
                        </span>
                      </div>
                      <span className="px-3.5 py-1 rounded-full bg-[#D4AF37] text-black text-xs font-mono font-extrabold shadow">
                        {workNairobiSkylineOpacity}%
                      </span>
                    </div>

                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="1"
                      value={workNairobiSkylineOpacity}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setWorkNairobiSkylineOpacity(val);
                        document.documentElement.style.setProperty('--work-nairobi-opacity', (val / 100).toString());
                      }}
                      className="w-full h-2.5 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />

                    {/* Quick Presets up to 100% Clear */}
                    <div className="flex items-center gap-2 pt-1 flex-wrap">
                      <span className="text-[10px] uppercase tracking-wider text-[#777]">Presets:</span>
                      {[
                        { label: 'Off', val: 0 },
                        { label: 'Subtle', val: 25 },
                        { label: 'Prominent', val: 60 },
                        { label: 'Ultra Clear', val: 85 },
                        { label: '100% Crystal Clear', val: 100 }
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setWorkNairobiSkylineOpacity(preset.val);
                            document.documentElement.style.setProperty('--work-nairobi-opacity', (preset.val / 100).toString());
                          }}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-medium transition ${
                            workNairobiSkylineOpacity === preset.val
                              ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black font-bold shadow'
                              : 'bg-white/5 text-[#8A8A8A] hover:text-white'
                          }`}
                        >
                          {preset.label} ({preset.val}%)
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* WORK SLIDER 2: Nairobi Peak Clarity & Sharpness (0px blur at 100%) */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-white/10 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] block">
                          Nairobi Peak Sharpness & Micro-Contrast
                        </label>
                        <span className="text-[11px] text-[#8A8A8A]">
                          Reduces blur to 0.0px for razor-sharp peak towers and architectural detail
                        </span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono font-bold text-[#F5D77A]">
                        {workNairobiClarity}% ({workNairobiClarity >= 95 ? '0px Blur' : `${(((100 - workNairobiClarity)/100)*4).toFixed(1)}px`})
                      </span>
                    </div>

                    <input
                      type="range"
                      min="20"
                      max="100"
                      step="1"
                      value={workNairobiClarity}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setWorkNairobiClarity(val);
                        document.documentElement.style.setProperty('--work-nairobi-clarity', (val / 100).toString());
                      }}
                      className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />

                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-[10px] uppercase tracking-wider text-[#666]">Presets:</span>
                      {[
                        { label: 'Cinematic Soft', val: 40 },
                        { label: 'HD Sharp', val: 75 },
                        { label: '100% Pin-Sharp', val: 100 }
                      ].map((preset) => (
                        <button
                          key={preset.label}
                          type="button"
                          onClick={() => {
                            setWorkNairobiClarity(preset.val);
                            document.documentElement.style.setProperty('--work-nairobi-clarity', (preset.val / 100).toString());
                          }}
                          className={`text-[10px] px-2.5 py-1 rounded-lg transition ${
                            workNairobiClarity === preset.val
                              ? 'bg-[#D4AF37] text-black font-bold'
                              : 'bg-white/5 text-[#8A8A8A] hover:text-white'
                          }`}
                        >
                          {preset.label} ({preset.val}%)
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* WORK SLIDER 3: Dark Overlay Depth on Work Page */}
                  <div className="p-5 rounded-2xl bg-[#141414] border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] block">
                          Work Page Dark Overlay Depth
                        </label>
                        <span className="text-[11px] text-[#8A8A8A]">
                          Lower values let the Nairobi Peak shine through with maximum vividness
                        </span>
                      </div>
                      <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono font-bold text-[#F5D77A]">
                        {workDarkOverlay}%
                      </span>
                    </div>

                    <input
                      type="range"
                      min="10"
                      max="100"
                      step="1"
                      value={workDarkOverlay}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setWorkDarkOverlay(val);
                        document.documentElement.style.setProperty('--work-dark-overlay', (val / 100).toString());
                      }}
                      className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                    />
                  </div>

                  {/* Sliders: Glow & Particles on Work */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8]">
                          Work Ambient Glow
                        </label>
                        <span className="text-xs font-mono font-bold text-[#F5D77A]">{workGoldGlow}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={workGoldGlow}
                        onChange={(e) => setWorkGoldGlow(Number(e.target.value))}
                        className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                      />
                    </div>

                    <div className="p-4 rounded-2xl bg-[#141414] border border-white/5 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8]">
                          Work Stardust Particles
                        </label>
                        <span className="text-xs font-mono font-bold text-[#F5D77A]">{workParticles}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="1"
                        value={workParticles}
                        onChange={(e) => setWorkParticles(Number(e.target.value))}
                        className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>

                {/* Right: Work Page Simulation Viewport */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="p-4 rounded-2xl bg-[#121212] border border-[#D4AF37]/30 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Work Page Live Preview</span>
                      </span>
                      <span className="text-[10px] text-[#22c55e] flex items-center gap-1 font-mono">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
                        Live Sync
                      </span>
                    </div>

                    <div className="relative h-80 rounded-xl overflow-hidden border border-white/10 bg-[#0A0A0A] flex flex-col justify-between p-4 select-none">
                      {/* Simulated Nairobi Peak layer with active opacity and clarity */}
                      <div
                        className="absolute inset-0 bg-cover bg-center pointer-events-none transition-all duration-300"
                        style={{
                          backgroundImage: `url('${workBgImage}')`,
                          opacity: workNairobiSkylineOpacity / 100,
                          filter: `blur(${Math.max(0, ((100 - workNairobiClarity) / 100) * 4).toFixed(1)}px) contrast(${(1 + (workNairobiClarity/100)*0.25).toFixed(2)})`
                        }}
                      />

                      {/* Simulated soft dark overlay */}
                      <div
                        className="absolute inset-0 pointer-events-none transition-opacity duration-300"
                        style={{
                          opacity: workDarkOverlay / 100,
                          background: 'linear-gradient(to bottom, rgba(10,10,10,0.35) 0%, rgba(10,10,10,0.85) 100%)'
                        }}
                      />

                      {/* Header inside simulation */}
                      <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-2">
                        <span className="text-[10px] font-mono text-[#F5D77A] font-bold">PORTFOLIO & GALLERY</span>
                        <span className="text-[9px] font-mono text-white/60">{projects.length} Works</span>
                      </div>

                      {/* Simulated Cards Grid over the clear Nairobi Peak */}
                      <div className="relative z-10 grid grid-cols-2 gap-2 my-auto">
                        {[1, 2].map((card) => (
                          <div key={card} className="p-2.5 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 space-y-1.5">
                            <div className="h-16 rounded-lg bg-neutral-900 border border-white/5 flex items-center justify-center">
                              <span className="text-[9px] text-[#D4AF37] font-mono">POSTER #{card}</span>
                            </div>
                            <span className="text-[10px] font-bold text-[#F5F1E8] block truncate">VIP Gala Event</span>
                          </div>
                        ))}
                      </div>

                      <div className="relative z-10 text-center">
                        <span className="text-[10px] font-mono text-[#D4AF37] bg-black/60 px-2 py-0.5 rounded-full border border-[#D4AF37]/30">
                          Nairobi Peak: {workNairobiSkylineOpacity}% Visibility • {workNairobiClarity}% Clarity
                        </span>
                      </div>
                    </div>

                    <p className="text-[11px] text-[#8A8A8A] leading-relaxed">
                      At 100% visibility & 100% sharpness, the Nairobi peak background will be 100% unblurred and fully clear behind your curated portfolio grid.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ════════ VIEW 3: GLOBAL PRESETS & BRAND PALETTE ════════ */}
          {atmospherePage === 'global' && (
            <div className="p-6 sm:p-8 rounded-3xl glass-card border border-white/10 space-y-8">
              <div className="pb-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Palette className="w-5 h-5 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-xl text-[#F5F1E8]">
                    Global Presets & Brand Identity Studio
                  </h3>
                </div>
                <p className="text-xs text-[#8A8A8A] mt-1">
                  Select any curated 1-click brand identity preset to instantly apply harmonized colors, gradients, and atmospheric lighting across the entire site.
                </p>
              </div>

              {/* Global Background Image Customizer */}
              <div className="p-5 rounded-2xl bg-[#141414] border border-[#D4AF37]/30 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#F5D77A] block">
                      Global / Other Pages Background Image
                    </label>
                    <span className="text-[11px] text-[#8A8A8A]">
                      Used on Services, About, and Contact pages (or apply to all pages at once)
                    </span>
                  </div>
                  <div className="w-20 h-12 rounded-lg overflow-hidden border border-[#D4AF37]/40 bg-black shrink-0">
                    <img src={globalBgImage} alt="Global background" className="w-full h-full object-cover" />
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    disabled={isUploadingBg}
                    onClick={() => handleTriggerBgUpload('global')}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black text-xs font-bold uppercase tracking-wider hover:brightness-110 transition flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploadingBg && bgUploadTarget === 'global' ? 'Compressing...' : 'Change Background'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyBgToAll(globalBgImage)}
                    className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#F5F1E8] transition"
                  >
                    Apply to All Pages
                  </button>
                  {globalBgImage !== '/assets/nairobi-cbd.jpg' && (
                    <button
                      type="button"
                      onClick={() => handleResetBgImage('global')}
                      className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#8A8A8A] hover:text-white transition"
                    >
                      Reset Nairobi CBD
                    </button>
                  )}
                </div>
              </div>

              {/* Presets Grid */}
              <div className="space-y-4">
                <label className="text-xs uppercase tracking-wider text-[#A0A0A0] font-bold flex items-center gap-2">
                  <span>Select Brand Identity Preset (1-Click Apply)</span>
                </label>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {BRAND_PRESETS.map((preset) => {
                    const isActive = activeBrandPreset === preset.id;
                    return (
                      <div
                        key={preset.id}
                        onClick={() => handleApplyBrandPreset(preset)}
                        className={`group relative p-5 rounded-2xl cursor-pointer transition-all duration-300 border ${
                          isActive
                            ? 'bg-[#181610] border-[#D4AF37] shadow-lg shadow-[#D4AF37]/20 scale-[1.01]'
                            : 'bg-[#141414] border-white/10 hover:border-[#D4AF37]/50 hover:bg-[#161616]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] font-mono uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/5 border border-white/10 text-[#D4AF37]">
                            {preset.badge}
                          </span>
                          {isActive && (
                            <span className="flex items-center gap-1 text-[10px] font-mono text-[#F5D77A] bg-[#D4AF37]/20 px-2 py-0.5 rounded-full border border-[#D4AF37]/40 font-bold">
                              <Check className="w-3 h-3" />
                              Active
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 mb-3">
                          <span className="w-5 h-5 rounded-full border border-white/30 shadow" style={{ backgroundColor: preset.primary }} />
                          <span className="w-5 h-5 rounded-full border border-white/30 shadow" style={{ backgroundColor: preset.secondary }} />
                          <span className="w-5 h-5 rounded-full border border-white/30 shadow" style={{ backgroundColor: preset.dark }} />
                        </div>

                        <h4 className="font-display font-bold text-sm text-[#F5F1E8] mb-1 group-hover:text-[#F5D77A] transition">
                          {preset.name}
                        </h4>
                        <p className="text-[11px] text-[#8A8A8A] leading-relaxed">
                          {preset.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Custom Palette Fine-Tuner */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-white/10">
                <div className="lg:col-span-7 space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#A0A0A0]">
                    Custom Brand Palette Fine-Tuner
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">Brand Name</label>
                      <input
                        type="text"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">Tagline</label>
                      <input
                        type="text"
                        value={brandTagline}
                        onChange={(e) => setBrandTagline(e.target.value)}
                        className="w-full px-4 py-2.5 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                      />
                    </div>
                  </div>

                  {/* Primary Color Picker */}
                  <div className="space-y-2">
                    <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
                      Primary Brand Accent Color
                    </label>
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={brandPrimaryColor}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBrandPrimaryColor(val);
                          document.documentElement.style.setProperty('--gold-primary', val);
                        }}
                        className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0 p-0"
                      />
                      <input
                        type="text"
                        value={brandPrimaryColor}
                        onChange={(e) => {
                          const val = e.target.value;
                          setBrandPrimaryColor(val);
                          document.documentElement.style.setProperty('--gold-primary', val);
                        }}
                        className="w-32 px-3 py-2 rounded-xl bg-[#161616] border border-white/10 text-xs font-mono text-[#F5D77A]"
                      />
                      <div className="flex items-center gap-1.5">
                        {['#D4AF37', '#FF9F1C', '#E6CA65', '#CD7F32', '#E2E8F0'].map((color) => (
                          <button
                            key={color}
                            type="button"
                            onClick={() => {
                              setBrandPrimaryColor(color);
                              document.documentElement.style.setProperty('--gold-primary', color);
                            }}
                            className="w-6 h-6 rounded-full border border-white/30 hover:scale-110 transition shadow"
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleSaveAtmosphere}
                      className="w-full sm:w-auto px-6 py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] via-[#F5D77A] to-[#B8860B] hover:brightness-110 transition shadow shadow-[#D4AF37]/25"
                    >
                      Save & Apply Brand Settings
                    </button>
                  </div>
                </div>

                <div className="lg:col-span-5">
                  <div className="p-5 rounded-2xl bg-[#141414] border border-white/10 space-y-4">
                    <span className="text-xs uppercase tracking-wider text-[#A0A0A0] font-bold block">
                      Live Identity Card Preview
                    </span>
                    <div className="p-4 rounded-xl border bg-black/60 space-y-2" style={{ borderColor: brandPrimaryColor }}>
                      <span className="text-[10px] font-mono tracking-widest uppercase text-[#D4AF37] block">
                        Official Brand
                      </span>
                      <h4 className="font-display font-bold text-lg text-[#F5F1E8]">
                        {brandName}
                      </h4>
                      <p className="text-xs text-[#8A8A8A]">
                        {brandTagline}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB: HERO ROTATING SHOWCASE CARDS (HOME PAGE RIGHT SECTION)
          ============================================================ */}
      {activeTab === 'hero-showcase' && (
        <div className="space-y-8">
          {/* Hidden File Input (supports images & videos) */}
          <input
            type="file"
            ref={showcaseFileInputRef}
            onChange={handleUploadShowcaseFile}
            accept="image/*,video/mp4,video/webm,video/quicktime,video/x-m4v,.mp4,.webm,.mov,.m4v"
            className="hidden"
          />

          {/* Header Banner */}
          <div className="p-6 sm:p-8 rounded-3xl glass-card border border-[#D4AF37]/30 bg-gradient-to-br from-[#1C180E] via-[#121212] to-[#0A0A0A] relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
              <div className="space-y-3 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-xs font-mono text-[#F5D77A]">
                  <Film className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Home Hero Right Section</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#F5F1E8]">
                  Hero Showcase Cards Customizer
                </h2>
                <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed">
                  You have full access to customize the rotating iPhone showcase card on the right-hand side of your Home page. Upload custom images or videos (MP4/WebM/MOV), pick from your published projects, reorder slides, and update badge labels.
                </p>
              </div>

              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  disabled={isUploadingShowcase}
                  onClick={() => showcaseFileInputRef.current?.click()}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black text-xs font-bold uppercase tracking-wider hover:scale-105 transition shadow-lg shadow-[#D4AF37]/20 flex items-center gap-2 disabled:opacity-60"
                >
                  <Upload className="w-4 h-4" />
                  <span>{isUploadingShowcase ? 'Processing...' : 'Upload Image / Video'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowcaseMediaModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#D4AF37]/50 text-[#F5F1E8] text-xs font-semibold uppercase tracking-wider hover:bg-white/10 transition flex items-center gap-2"
                >
                  <Layers className="w-4 h-4 text-[#D4AF37]" />
                  <span>Pick from Projects</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveShowcase(showcaseItems, showcaseInterval)}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/40 hover:bg-emerald-500/25 text-emerald-300 text-xs font-semibold uppercase tracking-wider transition flex items-center gap-2"
                  title="Force push your current slides to cloud so all phones and other devices see them immediately"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Sync to All Devices</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetShowcase}
                  className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-red-500/50 text-[#8A8A8A] hover:text-red-400 text-xs transition flex items-center gap-1.5"
                  title="Reset to default showcase artworks"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
            <div className="absolute -right-10 -bottom-10 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none" />
          </div>

          {/* Upload Draft Stage (Visible when an image has been picked) */}
          {newShowcaseImage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-6 rounded-3xl glass-card border-2 border-[#D4AF37] bg-gradient-to-r from-[#1E190B] via-[#14120C] to-[#121212] shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h4 className="font-display font-bold text-sm text-[#F5D77A] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <span>Ready to Add New Showcase Slide</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setNewShowcaseImage(null);
                    setNewShowcasePoster(null);
                    setNewShowcaseMediaType('image');
                  }}
                  className="text-xs text-[#8A8A8A] hover:text-white"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
                <div className="sm:col-span-3">
                  <div className="relative w-36 aspect-[9/16] rounded-2xl overflow-hidden border-2 border-[#D4AF37] shadow-lg mx-auto sm:mx-0 bg-black flex items-center justify-center">
                    {newShowcaseMediaType === 'video' ? (
                      <video
                        src={resolveSafeVideoUrl(newShowcaseImage)}
                        poster={newShowcasePoster || undefined}
                        autoPlay
                        muted
                        loop
                        playsInline
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <img
                        src={newShowcaseImage}
                        alt="New Showcase Slide Preview"
                        className="w-full h-full object-contain"
                      />
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-1.5 bg-black/75 text-center text-[10px] text-[#F5D77A] font-mono">
                      {newShowcaseMediaType === 'video' ? 'Video Preview' : 'Preview'}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-9 space-y-4">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] block mb-1.5">
                      Badge Label (Bottom Stinger)
                    </label>
                    <input
                      type="text"
                      value={newShowcaseLabel}
                      onChange={(e) => setNewShowcaseLabel(e.target.value)}
                      placeholder="e.g. Motion Identity, VIP Gala, Concert Key Art, Digital Manipulation"
                      className="w-full px-4 py-3 rounded-xl bg-black/60 border border-white/15 focus:border-[#D4AF37] text-sm text-[#F5F1E8] focus:outline-none"
                    />
                    <span className="text-[11px] text-[#8A8A8A] mt-1 block">
                      This label appears on the black/gold pill badge at the bottom of the card on the Home page.
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={handleAddNewSlide}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black text-xs font-bold uppercase tracking-wider hover:scale-105 transition shadow-lg shadow-[#D4AF37]/30 flex items-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add to Hero Showcase</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => showcaseFileInputRef.current?.click()}
                      className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-xs text-[#8A8A8A] hover:text-white"
                    >
                      Choose Different File
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Main 2-Column Studio */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 Columns: Slide Management & Interval */}
            <div className="lg:col-span-7 space-y-6">
              {/* Rotation Speed Setting */}
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#F5F1E8] block flex items-center gap-2">
                      <Clock className="w-4 h-4 text-[#D4AF37]" />
                      <span>Rotation Speed / Interval</span>
                    </label>
                    <span className="text-[11px] text-[#8A8A8A]">
                      How long each visual artwork stays visible before rotating to the next
                    </span>
                  </div>
                  <span className="px-3.5 py-1 rounded-full bg-[#D4AF37] text-black text-xs font-mono font-extrabold shadow">
                    {(showcaseInterval / 1000).toFixed(1)}s
                  </span>
                </div>

                <input
                  type="range"
                  min="1500"
                  max="7000"
                  step="100"
                  value={showcaseInterval}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    handleSaveShowcase(showcaseItems, val);
                  }}
                  className="w-full h-2.5 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#D4AF37]"
                />

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  <span className="text-[10px] uppercase tracking-wider text-[#777]">Presets:</span>
                  {[
                    { label: 'Fast', ms: 2200 },
                    { label: 'Standard', ms: 3200 },
                    { label: 'Cinematic', ms: 4500 },
                    { label: 'Relaxed', ms: 6000 }
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => handleSaveShowcase(showcaseItems, p.ms)}
                      className={`text-[10px] px-2.5 py-1 rounded-lg font-medium transition ${
                        showcaseInterval === p.ms
                          ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black font-bold shadow'
                          : 'bg-white/5 text-[#8A8A8A] hover:text-white'
                      }`}
                    >
                      {p.label} ({(p.ms / 1000).toFixed(1)}s)
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Slides Manager */}
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#D4AF37]" />
                    <h3 className="font-display font-bold text-sm text-[#F5F1E8]">
                      Active Showcase Slides ({showcaseItems.length})
                    </h3>
                  </div>
                  <span className="text-[11px] text-[#A0A0A0]">
                    Drag or use arrows to reorder
                  </span>
                </div>

                <div className="space-y-3">
                  {showcaseItems.map((item, index) => {
                    const isCurrentlyPlaying = previewSlideIdx === index;
                    return (
                      <div
                        key={item.id || item.src || index}
                        className={`p-3.5 rounded-2xl border transition-all flex flex-col sm:flex-row items-center justify-between gap-4 ${
                          isCurrentlyPlaying
                            ? 'bg-[#18150D] border-[#D4AF37] shadow-lg shadow-[#D4AF37]/10'
                            : 'bg-[#121212] border-white/5 hover:border-white/15'
                        }`}
                      >
                        {/* Slide Thumbnail & Info */}
                        <div className="flex items-center gap-3.5 w-full sm:w-auto">
                          {/* Order Badge */}
                          <div className="w-7 h-7 rounded-lg bg-black/60 border border-white/10 flex items-center justify-center text-xs font-mono font-bold text-[#F5D77A] shrink-0">
                            #{index + 1}
                          </div>

                          {/* Slide Thumbnail (Image or Video) */}
                          <div className="relative w-16 h-20 rounded-xl overflow-hidden border border-[#D4AF37]/40 shrink-0 bg-black flex items-center justify-center">
                            {isVideoSource(item.src, item.mediaType || item.type) ? (
                              item.poster ? (
                                <img
                                  src={item.poster}
                                  alt={item.label}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <video
                                  src={resolveSafeVideoUrl(item.src)}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="w-full h-full object-cover"
                                />
                              )
                            ) : (
                              <img
                                src={item.src}
                                alt={item.label}
                                className="w-full h-full object-cover"
                              />
                            )}
                            {isVideoSource(item.src, item.mediaType || item.type) && (
                              <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/80 border border-[#D4AF37]/50 text-[8px] font-mono font-bold text-[#F5D77A] flex items-center gap-0.5">
                                <Film className="w-2.5 h-2.5" />
                                <span>VID</span>
                              </div>
                            )}
                            {isCurrentlyPlaying && (
                              <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-emerald-400/30 animate-pulse" />
                            )}
                          </div>

                          {/* Label input */}
                          <div className="flex-1 min-w-0">
                            <label className="text-[10px] font-mono uppercase tracking-wider text-[#8A8A8A] block mb-1">
                              Badge Label
                            </label>
                            <input
                              type="text"
                              value={item.label}
                              onChange={(e) => handleUpdateSlideLabel(item.id, e.target.value)}
                              className="w-full sm:w-60 px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 focus:border-[#D4AF37] text-xs font-semibold text-[#F5F1E8] focus:outline-none"
                            />
                            {isCurrentlyPlaying && (
                              <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1 mt-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                Currently on preview
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Slide Controls (Reorder & Delete) */}
                        <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                          <button
                            type="button"
                            onClick={() => handleMoveSlide(index, 'up')}
                            disabled={index === 0}
                            className={`p-2 rounded-lg border transition ${
                              index === 0
                                ? 'opacity-30 cursor-not-allowed border-white/5 text-[#555]'
                                : 'bg-white/5 border-white/10 hover:border-[#D4AF37] hover:text-[#F5D77A] text-[#AAA]'
                            }`}
                            title="Move slide up"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleMoveSlide(index, 'down')}
                            disabled={index === showcaseItems.length - 1}
                            className={`p-2 rounded-lg border transition ${
                              index === showcaseItems.length - 1
                                ? 'opacity-30 cursor-not-allowed border-white/5 text-[#555]'
                                : 'bg-white/5 border-white/10 hover:border-[#D4AF37] hover:text-[#F5D77A] text-[#AAA]'
                            }`}
                            title="Move slide down"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteSlide(item.id)}
                            className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500 hover:text-white transition"
                            title="Remove from showcase"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Live Interactive Preview */}
            <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-8">
              <div className="p-6 rounded-3xl glass-card border border-[#D4AF37]/30 bg-[#121212] space-y-4 shadow-xl">
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Eye className="w-4 h-4 text-[#D4AF37]" />
                    <h3 className="font-display font-bold text-sm text-[#F5F1E8]">
                      Live Synchronized Preview
                    </h3>
                  </div>
                  <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Real-time
                  </span>
                </div>

                <p className="text-[11px] text-[#8A8A8A]">
                  This is the exact component rendered on the right side of the Home hero. Changes made above reflect here and on the live site automatically.
                </p>

                {/* Simulated Showcase Card matching HeroSection.jsx */}
                <div className="pt-2 flex justify-center">
                  <HeroShowcasePhone
                    showcaseList={showcaseItems}
                    rotationSpeed={showcaseInterval}
                    activeIndex={previewSlideIdx}
                    onIndexChange={setPreviewSlideIdx}
                    containerClassName="max-w-[280px]"
                  />
                </div>

                <div className="p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-[#A0A0A0] text-center">
                  Click the dot buttons above to manually test each slide transition.
                </div>
              </div>
            </div>
          </div>

          {/* Modal: Pick from Projects or Media Vault */}
          {showcaseMediaModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-4xl max-h-[85vh] rounded-3xl glass-card border border-[#D4AF37]/40 bg-[#121212] flex flex-col overflow-hidden shadow-2xl"
              >
                {/* Modal Header */}
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                      <Layers className="w-5 h-5 text-[#D4AF37]" />
                      <span>Choose Artwork for Hero Showcase</span>
                    </h3>
                    <p className="text-xs text-[#8A8A8A] mt-0.5">
                      Click any artwork below to add it directly to the Home hero rotating cards.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowcaseMediaModal(false)}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#8A8A8A] hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Modal Tabs */}
                <div className="px-6 pt-4 flex items-center gap-3 border-b border-white/5">
                  <button
                    type="button"
                    onClick={() => setShowcaseModalTab('projects')}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider transition border-b-2 ${
                      showcaseModalTab === 'projects'
                        ? 'border-[#D4AF37] text-[#F5D77A]'
                        : 'border-transparent text-[#8A8A8A] hover:text-white'
                    }`}
                  >
                    Published Projects ({projects.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowcaseModalTab('media')}
                    className={`pb-3 text-xs font-bold uppercase tracking-wider transition border-b-2 ${
                      showcaseModalTab === 'media'
                        ? 'border-[#D4AF37] text-[#F5D77A]'
                        : 'border-transparent text-[#8A8A8A] hover:text-white'
                    }`}
                  >
                    Media Vault ({mediaItems.filter((m) => Boolean(m.path)).length})
                  </button>
                </div>

                {/* Modal Content Scroll */}
                <div className="p-6 overflow-y-auto flex-1">
                  {showcaseModalTab === 'projects' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {projects
                        .filter((p) => Boolean(p.videoUrl || p.thumbnail))
                        .map((p) => {
                          const hasVideo = Boolean(p.videoUrl);
                          const chosenSrc = hasVideo ? p.videoUrl : p.thumbnail;
                          const posterUrl = p.thumbnail && !isVideoSource(p.thumbnail) ? p.thumbnail : undefined;
                          const thumbIsVideo = isVideoSource(p.thumbnail);

                          return (
                            <div
                              key={p.id}
                              onClick={() =>
                                handleAddFromExisting(chosenSrc, p.categoryLabel || p.category, {
                                  mediaType: hasVideo ? 'video' : 'image',
                                  ...(posterUrl ? { poster: posterUrl } : {})
                                })
                              }
                              className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-[#D4AF37] aspect-[3/4] cursor-pointer bg-black shadow transition-all duration-300 hover:scale-105"
                            >
                              {thumbIsVideo || (!p.thumbnail && hasVideo) ? (
                                <video
                                  src={resolveSafeVideoUrl(p.videoUrl || p.thumbnail)}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <img
                                  src={p.thumbnail}
                                  alt={p.title}
                                  className="w-full h-full object-cover"
                                />
                              )}
                              {hasVideo && (
                                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/80 border border-[#D4AF37]/50 text-[9px] font-mono font-bold text-[#F5D77A] flex items-center gap-1 z-10">
                                  <Film className="w-2.5 h-2.5" />
                                  <span>VIDEO</span>
                                </span>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-95 flex flex-col justify-end p-3 transition-opacity">
                                <span className="text-[9px] font-mono text-[#D4AF37] uppercase tracking-wider block truncate">
                                  {p.categoryLabel || p.category}
                                </span>
                                <h5 className="font-display font-bold text-xs text-[#F5F1E8] truncate">
                                  {p.title}
                                </h5>
                                <span className="text-[10px] text-[#F5D77A] font-semibold mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  + Add {hasVideo ? 'Video ' : ''}to Showcase &rarr;
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}

                  {showcaseModalTab === 'media' && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                      {mediaItems
                        .filter((m) => Boolean(m.path))
                        .map((m) => {
                          const isVid = isVideoSource(m.path, m.type);
                          return (
                            <div
                              key={m.id || m.path}
                              onClick={() =>
                                handleAddFromExisting(m.path, m.categoryLabel || m.category || (isVid ? 'Motion Reel' : 'Artwork'), {
                                  mediaType: isVid ? 'video' : 'image'
                                })
                              }
                              className="group relative rounded-2xl overflow-hidden border border-white/10 hover:border-[#D4AF37] aspect-[3/4] cursor-pointer bg-black shadow transition-all duration-300 hover:scale-105"
                            >
                              {isVid ? (
                                <video
                                  src={resolveSafeVideoUrl(m.path)}
                                  muted
                                  playsInline
                                  preload="metadata"
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <img
                                  src={m.path}
                                  alt={m.title}
                                  className="w-full h-full object-cover"
                                />
                              )}
                              {isVid && (
                                <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/80 border border-[#D4AF37]/50 text-[9px] font-mono font-bold text-[#F5D77A] flex items-center gap-1 z-10">
                                  <Film className="w-2.5 h-2.5" />
                                  <span>VIDEO</span>
                                </span>
                              )}
                              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent opacity-80 group-hover:opacity-95 flex flex-col justify-end p-3 transition-opacity">
                                <span className="text-[9px] font-mono text-[#D4AF37] uppercase tracking-wider block truncate">
                                  {m.category || 'Visual Art'}
                                </span>
                                <h5 className="font-display font-bold text-xs text-[#F5F1E8] truncate">
                                  {m.title}
                                </h5>
                                <span className="text-[10px] text-[#F5D77A] font-semibold mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                  + Add {isVid ? 'Video ' : ''}to Showcase &rarr;
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>

                {/* Modal Footer */}
                <div className="p-4 border-t border-white/10 bg-black/40 flex items-center justify-between text-xs text-[#8A8A8A]">
                  <span>Clicking an item adds it to your active Hero Showcase immediately.</span>
                  <button
                    type="button"
                    onClick={() => setShowcaseMediaModal(false)}
                    className="px-4 py-2 rounded-xl bg-white/10 text-[#F5F1E8] hover:bg-white/20 font-medium"
                  >
                    Done
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB: TICKER STUDIO
          Full control over the Endless Masterpiece Ticker —
          upload custom images, adjust size, padding, speed, source
          ============================================================ */}
      {activeTab === 'ticker' && (
        <div className="space-y-6">
          {/* Hidden File Input */}
          <input
            type="file"
            ref={tickerFileInputRef}
            onChange={handleUploadTickerFile}
            accept="image/*"
            className="hidden"
          />

          {/* ── Header Banner ── */}
          <div className="p-6 sm:p-8 rounded-3xl glass-card border border-[#E2AA00]/30 bg-gradient-to-br from-[#1A1508] via-[#121212] to-[#0A0A0A] relative overflow-hidden">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 relative z-10">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E2AA00]/20 border border-[#E2AA00]/40 text-xs font-mono text-[#F5D77A]">
                  <Play className="w-3.5 h-3.5 text-[#E2AA00]" />
                  <span>Ticker Studio</span>
                </div>
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#F5F1E8]">
                  Endless Masterpiece Ticker
                </h2>
                <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed">
                  Upload your own artwork images to run in the ticker, control the card size, section padding, scroll speed, and direction. Changes go live instantly across all devices.
                </p>
              </div>
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  onClick={() => tickerFileInputRef.current?.click()}
                  disabled={isUploadingTicker}
                  className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#E2AA00] via-[#FECD00] to-[#C38C00] text-[#250C00] text-xs font-bold uppercase tracking-wider hover:scale-105 transition shadow-lg shadow-[#E2AA00]/25 flex items-center gap-2 disabled:opacity-50"
                >
                  <Upload className="w-4 h-4 text-[#250C00]" />
                  <span>{isUploadingTicker ? 'Uploading...' : 'Upload Image'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowTickerMediaModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-[#E2AA00]/50 text-[#F5F1E8] text-xs font-semibold uppercase tracking-wider hover:bg-white/10 transition flex items-center gap-2"
                >
                  <Layers className="w-4 h-4 text-[#E2AA00]" />
                  <span>Pick from Projects</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveTickerSettings}
                  className="px-4 py-2.5 rounded-xl bg-[#E2AA00] hover:bg-[#FECD00] text-[#250C00] text-xs font-bold uppercase tracking-wider transition flex items-center gap-2 shadow-md shadow-[#E2AA00]/20"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Save & Sync</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetTicker}
                  className="px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-red-500/50 text-[#8A8A8A] hover:text-red-400 text-xs transition flex items-center gap-1.5"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
            <div className="absolute -right-10 -bottom-10 w-64 h-64 rounded-full bg-[#E2AA00]/10 blur-3xl pointer-events-none" />
          </div>

          {/* ── Upload New Image Staging Area ── */}
          {newTickerImage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-5 rounded-2xl glass-card border-2 border-[#E2AA00] bg-gradient-to-r from-[#201808] via-[#14120C] to-[#121212] space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h4 className="font-display font-bold text-sm text-[#F5D77A] flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#E2AA00]" />
                  <span>New Ticker Image — Set Details</span>
                </h4>
                <button type="button" onClick={() => setNewTickerImage(null)} className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#8A8A8A] hover:text-red-400 transition">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-28 sm:w-36 aspect-[3/4] rounded-xl overflow-hidden border border-[#E2AA00]/50 flex-shrink-0">
                  <img src={newTickerImage} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 space-y-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#A0A0A0] uppercase tracking-wider mb-1">Artwork Title</label>
                    <input
                      type="text"
                      value={newTickerTitle}
                      onChange={(e) => setNewTickerTitle(e.target.value)}
                      placeholder="e.g. Gospel Night Promo"
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#E2AA00] focus:outline-none text-sm text-[#F5F1E8] placeholder-[#555]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#A0A0A0] uppercase tracking-wider mb-1">Category</label>
                    <input
                      type="text"
                      value={newTickerCategory}
                      onChange={(e) => setNewTickerCategory(e.target.value)}
                      placeholder="e.g. Poster Design, Motion, Branding"
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#E2AA00] focus:outline-none text-sm text-[#F5F1E8] placeholder-[#555]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTickerImage}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#E2AA00] via-[#FECD00] to-[#C38C00] text-[#250C00] text-xs font-bold uppercase tracking-wider hover:scale-[1.02] transition shadow-lg shadow-[#E2AA00]/25"
                  >
                    + Add to Ticker
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* ── Settings Grid ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

            {/* Left: Display Settings */}
            <div className="p-5 rounded-2xl glass-card border border-white/10 space-y-5">
              <h3 className="font-display font-bold text-sm text-[#F5F1E8] flex items-center gap-2 pb-2 border-b border-white/10">
                <SlidersHorizontal className="w-4 h-4 text-[#E2AA00]" />
                Display Settings
              </h3>

              {/* Enable/Disable */}
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#F5F1E8]">Ticker Visibility</p>
                  <p className="text-[11px] text-[#8A8A8A] mt-0.5">Show or hide the ticker on the Home page</p>
                </div>
                <button
                  type="button"
                  onClick={() => { const next = !tickerEnabled; setTickerEnabled(next); updateSiteSettings({ tickerEnabled: next }); }}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-wider border transition ${
                    tickerEnabled ? 'bg-[#E2AA00]/20 text-[#F5D77A] border-[#E2AA00]/40' : 'bg-white/5 text-[#8A8A8A] border-white/10'
                  }`}
                >
                  {tickerEnabled ? 'Visible' : 'Hidden'}
                </button>
              </div>

              {/* Card Size */}
              <div>
                <p className="text-xs font-semibold text-[#F5F1E8] mb-2">Card Size</p>
                <div className="flex gap-2">
                  {[
                    { id: 'small', label: 'Small', desc: 'Compact' },
                    { id: 'medium', label: 'Medium', desc: 'Balanced' },
                    { id: 'large', label: 'Large', desc: 'Bold' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setTickerSize(s.id)}
                      className={`flex-1 py-2 px-2 rounded-xl text-[11px] font-bold border transition text-center ${
                        tickerSize === s.id
                          ? 'bg-[#E2AA00]/25 border-[#E2AA00]/60 text-[#F5D77A]'
                          : 'bg-white/5 border-white/10 text-[#8A8A8A] hover:text-white'
                      }`}
                    >
                      <div className="font-bold">{s.label}</div>
                      <div className="text-[9px] opacity-70 mt-0.5">{s.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Section Padding */}
              <div>
                <p className="text-xs font-semibold text-[#F5F1E8] mb-2">Section Padding</p>
                <div className="flex gap-2">
                  {[
                    { id: 'small', label: 'Tight' },
                    { id: 'medium', label: 'Normal' },
                    { id: 'large', label: 'Spacious' },
                  ].map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setTickerPadding(p.id)}
                      className={`flex-1 py-2 rounded-xl text-[11px] font-bold border transition ${
                        tickerPadding === p.id
                          ? 'bg-[#E2AA00]/25 border-[#E2AA00]/60 text-[#F5D77A]'
                          : 'bg-white/5 border-white/10 text-[#8A8A8A] hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Image Source */}
              <div>
                <p className="text-xs font-semibold text-[#F5F1E8] mb-1.5">Image Source</p>
                <p className="text-[11px] text-[#8A8A8A] mb-2">Which images to display in the ticker</p>
                <div className="flex gap-2">
                  {[
                    { id: 'both', label: 'Custom + Projects' },
                    { id: 'custom', label: 'Custom Only' },
                    { id: 'projects', label: 'Projects Only' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setTickerSource(s.id)}
                      className={`flex-1 py-2 px-1 rounded-xl text-[10px] font-bold border transition text-center leading-tight ${
                        tickerSource === s.id
                          ? 'bg-[#E2AA00]/25 border-[#E2AA00]/60 text-[#F5D77A]'
                          : 'bg-white/5 border-white/10 text-[#8A8A8A] hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Motion Settings */}
            <div className="p-5 rounded-2xl glass-card border border-white/10 space-y-5">
              <h3 className="font-display font-bold text-sm text-[#F5F1E8] flex items-center gap-2 pb-2 border-b border-white/10">
                <Activity className="w-4 h-4 text-[#E2AA00]" />
                Motion & Text Settings
              </h3>

              {/* Speed */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-[#F5F1E8]">Scroll Speed</p>
                  <span className="text-xs font-mono text-[#F5D77A] bg-[#E2AA00]/20 px-2 py-0.5 rounded-lg border border-[#E2AA00]/30">{tickerSpeed}s loop</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="110"
                  step="5"
                  value={tickerSpeed}
                  onChange={(e) => setTickerSpeed(Number(e.target.value))}
                  className="w-full h-2 bg-[#222] rounded-lg appearance-none cursor-pointer accent-[#E2AA00]"
                />
                <div className="flex gap-2 mt-2">
                  {[{ label: 'Fast', val: 25 }, { label: 'Balanced', val: 55 }, { label: 'Cinematic', val: 90 }].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => setTickerSpeed(p.val)}
                      className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition ${
                        tickerSpeed === p.val ? 'bg-[#E2AA00] text-[#250C00]' : 'bg-white/5 text-[#8A8A8A] hover:text-white'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Direction */}
              <div>
                <p className="text-xs font-semibold text-[#F5F1E8] mb-2">Scroll Direction</p>
                <div className="flex gap-2">
                  {[
                    { id: 'left', label: '← Left' },
                    { id: 'right', label: '→ Right' },
                  ].map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setTickerDirection(d.id)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold border transition ${
                        tickerDirection === d.id
                          ? 'bg-[#E2AA00]/25 border-[#E2AA00]/60 text-[#F5D77A]'
                          : 'bg-white/5 border-white/10 text-[#8A8A8A] hover:text-white'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] uppercase tracking-wider mb-1.5">Section Title</label>
                <input
                  type="text"
                  value={tickerTitle}
                  onChange={(e) => setTickerTitle(e.target.value)}
                  placeholder="Ticker heading…"
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#E2AA00] focus:outline-none text-xs text-[#F5F1E8]"
                />
              </div>

              {/* Subtitle */}
              <div>
                <label className="block text-xs font-semibold text-[#A0A0A0] uppercase tracking-wider mb-1.5">Section Subtitle</label>
                <input
                  type="text"
                  value={tickerSubtitle}
                  onChange={(e) => setTickerSubtitle(e.target.value)}
                  placeholder="Short description under the heading…"
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#E2AA00] focus:outline-none text-xs text-[#A0A0A0]"
                />
              </div>
            </div>
          </div>

          {/* ── Custom Images Grid ── */}
          <div className="p-5 rounded-2xl glass-card border border-white/10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="font-display font-bold text-sm text-[#F5F1E8] flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#E2AA00]" />
                Custom Ticker Images ({tickerItems.length})
              </h3>
              <span className="text-[11px] text-[#8A8A8A]">Click × to remove</span>
            </div>

            {tickerItems.length === 0 ? (
              <div className="py-10 text-center text-[#555] text-sm">
                No custom images yet — upload some above or pick from projects.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {tickerItems.map((item) => (
                  <div key={item.id} className="relative group aspect-[3/4] rounded-xl overflow-hidden border border-white/10 hover:border-[#E2AA00]/60 transition">
                    <img
                      src={item.src || item.path}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2">
                      <p className="text-[9px] text-[#F5D77A] font-mono uppercase tracking-wider truncate">{item.category}</p>
                      <p className="text-[10px] text-white font-bold truncate leading-tight mt-0.5">{item.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveTickerImage(item.id)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-red-500/90 hover:bg-red-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition shadow-lg"
                      title="Remove from ticker"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* ── Pick from Projects Modal ── */}
          {showTickerMediaModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-4xl max-h-[85vh] rounded-3xl glass-card border border-[#E2AA00]/40 bg-[#121212] flex flex-col overflow-hidden shadow-2xl"
              >
                <div className="p-6 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                      <Layers className="w-5 h-5 text-[#E2AA00]" />
                      <span>Add Project to Ticker</span>
                    </h3>
                    <p className="text-xs text-[#8A8A8A] mt-0.5">Click any artwork to add it to the Ticker image list.</p>
                  </div>
                  <button type="button" onClick={() => setShowTickerMediaModal(false)} className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-[#8A8A8A] hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <div className="p-6 overflow-y-auto flex-1">
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {projects
                      .filter((p) => p.thumbnail && !/\.(mp4|webm|mov)$/i.test(p.thumbnail))
                      .map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => handleAddTickerFromProject(p)}
                          className="relative group aspect-[3/4] rounded-xl overflow-hidden border border-white/10 hover:border-[#E2AA00] transition text-left"
                        >
                          <img src={p.thumbnail} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                            <div className="bg-[#E2AA00] rounded-full p-2">
                              <Plus className="w-5 h-5 text-black" />
                            </div>
                          </div>
                          <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/90 to-transparent">
                            <p className="text-[10px] text-white font-bold truncate">{p.title}</p>
                            <p className="text-[9px] text-[#F5D77A] font-mono truncate">{p.category}</p>
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
                <div className="p-4 border-t border-white/10 bg-black/40 flex justify-end">
                  <button type="button" onClick={() => setShowTickerMediaModal(false)} className="px-5 py-2 rounded-xl bg-[#E2AA00] hover:bg-[#FECD00] text-black font-bold text-xs uppercase tracking-wider transition">
                    Done
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB: BRAND & THEME SETTINGS
          ============================================================ */}
      {activeTab === 'brand-theme' && (
        <div className="space-y-8">
          {/* Header row */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Palette className="w-5 h-5 text-[#E2AA00]" />
                <span className="text-xs font-mono uppercase tracking-widest text-[#E2AA00]">Brand Colour System</span>
              </div>
              <p className="text-xs text-[#8A8A8A] max-w-lg">
                Customize Light Mode & Dark Mode brand colours independently. Changes apply live across the entire website and sync to all devices via cloud.
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handleResetBrandTheme}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-[#8A8A8A] hover:text-[#F5F1E8] hover:border-white/20 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset to BM Defaults
              </button>
              <button
                onClick={handleCancelBrandTheme}
                className="px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-semibold text-[#8A8A8A] hover:text-[#F5F1E8] transition"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveBrandTheme}
                disabled={!brandThemeUnsaved}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#E2AA00] hover:bg-[#FECD00] transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {brandThemeUnsaved ? 'Save & Sync' : 'Saved'}
              </button>
            </div>
          </div>

          {/* One-Click Presets & Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
            {/* Mode Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#8A8A8A] uppercase tracking-wider mr-1">Editing Mode:</span>
              <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-white/10">
                {(['dark', 'light']).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setBrandThemeMode(m);
                      if ((m === 'dark' && !isDark) || (m === 'light' && isDark)) {
                        toggleTheme();
                      }
                    }}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition ${brandThemeMode === m ? 'bg-[#E2AA00] text-[#250C00] shadow' : 'text-[#8A8A8A] hover:text-[#F5F1E8]'}`}
                  >
                    {m === 'dark' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
                    {m === 'dark' ? 'Dark Mode' : 'Light Mode'}
                  </button>
                ))}
              </div>
            </div>

            {/* 1-Click Fast Presets */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#8A8A8A] uppercase tracking-wider mr-1">1-Click Presets:</span>
              <button
                onClick={() => handleApplyPreset('high-contrast')}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-white transition flex items-center gap-1.5 active:scale-95 shadow"
                title="Sets pure #FFFFFF for Dark Mode & #000000 for Light Mode"
              >
                <Zap className="w-3 h-3 text-[#E2AA00]" />
                Pure #000000 / #FFFFFF Contrast
              </button>
              <button
                onClick={() => handleApplyPreset('deep-gold')}
                className="px-3 py-1.5 rounded-xl bg-[#8C5800]/20 hover:bg-[#8C5800]/30 border border-[#8C5800]/50 text-xs font-bold text-[#FECD00] transition flex items-center gap-1.5 active:scale-95 shadow"
                title="Applies rich deep gold typography and warm accents"
              >
                <Sparkles className="w-3 h-3 text-[#E2AA00]" />
                Signature Deep Gold
              </button>
              <button
                onClick={handleResetBrandTheme}
                className="px-3 py-1.5 rounded-xl bg-[#E2AA00]/20 hover:bg-[#E2AA00]/30 border border-[#E2AA00]/40 text-xs font-bold text-[#E2AA00] transition flex items-center gap-1.5 active:scale-95 shadow"
              >
                <RotateCcw className="w-3 h-3" />
                BM Official
              </button>
            </div>
          </div>

          {/* Colour Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(brandThemeMode === 'dark' ? THEME_FIELDS_DARK : THEME_FIELDS_LIGHT).map((field) => {
              const modeKey = brandThemeMode;
              const currentVal = brandTheme[modeKey]?.[field.key] || '';
              const errKey = `${modeKey}-${field.key}`;
              const hasErr = !!hexErrors[errKey];
              return (
                <div key={field.key} className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-3 hover:border-[#E2AA00]/30 transition">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#F5F1E8] uppercase tracking-widest">{field.label}</p>
                      <p className="text-[11px] text-[#8A8A8A] mt-0.5">{field.desc}</p>
                    </div>
                    {/* Colour Swatch Preview */}
                    <div
                      className="w-10 h-10 rounded-xl border-2 border-white/20 flex-shrink-0 shadow-inner"
                      style={{ backgroundColor: isValidHex(currentVal) ? currentVal : '#333' }}
                      title={currentVal}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    {/* Native colour picker */}
                    <div className="relative">
                      <input
                        type="color"
                        value={isValidHex(currentVal) ? currentVal : '#E2AA00'}
                        onChange={(e) => handleBrandThemeChange(modeKey, field.key, e.target.value)}
                        className="w-10 h-9 rounded-lg cursor-pointer border-0 p-0.5 bg-transparent"
                        style={{ accentColor: currentVal }}
                      />
                    </div>
                    {/* HEX text input */}
                    <div className="flex-1 relative">
                      <input
                        type="text"
                        value={currentVal}
                        maxLength={7}
                        placeholder="#E2AA00"
                        onChange={(e) => handleBrandThemeChange(modeKey, field.key, e.target.value)}
                        className={`w-full px-3 py-2 rounded-lg bg-black/40 text-xs font-mono font-bold border transition outline-none focus:ring-1 ${
                          hasErr
                            ? 'border-red-500/70 text-red-400 focus:ring-red-500/40'
                            : 'border-white/15 text-[#F5F1E8] focus:border-[#E2AA00]/60 focus:ring-[#E2AA00]/30'
                        }`}
                      />
                      {hasErr && (
                        <p className="text-[10px] text-red-400 mt-0.5 ml-1">{hexErrors[errKey]}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Live Preview Panel */}
          <div className="p-5 rounded-2xl bg-black/40 border border-[#E2AA00]/30 space-y-4">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-4 h-4 text-[#E2AA00]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#E2AA00]">Live Preview — {brandThemeMode === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
            </div>
            <div
              className="rounded-xl p-5 space-y-3 border"
              style={{
                backgroundColor: brandThemeMode === 'dark' ? '#0A0A0A' : '#F5F0E8',
                borderColor: brandTheme[brandThemeMode]?.border || '#6B3E00'
              }}
            >
              <h3 className="font-display font-extrabold text-2xl" style={{ color: brandTheme[brandThemeMode]?.heading || '#FFFFFF' }}>
                BM GRAPHIX
              </h3>
              <p className="text-sm" style={{ color: brandTheme[brandThemeMode]?.body || '#FFFFFF' }}>
                Designs That Move People — Visual Art & Motion Designer
              </p>
              <p className="text-xs" style={{ color: brandTheme[brandThemeMode]?.secondaryText || '#FECD00' }}>
                Motion Graphics · Brand Identity · Poster Art
              </p>
              <div className="flex items-center gap-3 pt-2">
                <button
                  className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide"
                  style={{ backgroundColor: brandTheme[brandThemeMode]?.shapeButton || '#E2AA00', color: brandTheme[brandThemeMode]?.buttonText || '#250C00' }}
                >
                  Hire Me ↗
                </button>
                <button
                  className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wide border"
                  style={{ borderColor: brandTheme[brandThemeMode]?.primary || '#E2AA00', color: brandTheme[brandThemeMode]?.primary || '#E2AA00', backgroundColor: 'transparent' }}
                >
                  View Work
                </button>
                <span className="text-xs" style={{ color: brandTheme[brandThemeMode]?.icon || '#E2AA00' }}>
                  ✦ Available
                </span>
              </div>
              <div className="pt-2 border-t" style={{ borderColor: brandTheme[brandThemeMode]?.border || '#6B3E00' }}>
                <span className="text-[11px] font-bold uppercase tracking-widest" style={{ color: brandTheme[brandThemeMode]?.primary || '#E2AA00' }}>
                  — Active Nav Link
                </span>
                <span className="text-[11px] ml-4 font-medium" style={{ color: brandTheme[brandThemeMode]?.heading || '#FFFFFF' }}>
                  Home · Work · Services
                </span>
              </div>
            </div>
          </div>

          {/* Official BM GRAPHIX Colour Reference */}
          <div className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-4">
            <div className="flex items-center gap-2 mb-1">
              <Star className="w-4 h-4 text-[#E2AA00]" />
              <span className="text-xs font-bold uppercase tracking-widest text-[#F5F1E8]">Official BM GRAPHIX Brand Palette Reference</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { name: 'Primary Gold', hex: '#E2AA00' },
                { name: 'Deep Gold', hex: '#8C5800' },
                { name: 'Rich Gold', hex: '#C38C00' },
                { name: 'Dark Gold/Brown', hex: '#6B3E00' },
                { name: 'Dark Brown', hex: '#250C00' },
                { name: 'Secondary Brown', hex: '#461F00' },
                { name: 'Bright Yellow', hex: '#FFF200' },
                { name: 'Warm Yellow', hex: '#FECD00' },
              ].map((swatch) => (
                <button
                  key={swatch.hex}
                  onClick={() => {
                    // Copy to clipboard
                    navigator.clipboard?.writeText(swatch.hex).catch(() => {});
                    showToast(`Copied ${swatch.hex} to clipboard!`, 'gold');
                  }}
                  className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-white/10 hover:border-[#E2AA00]/40 transition group text-left"
                  title={`Click to copy ${swatch.hex}`}
                >
                  <div className="w-7 h-7 rounded-lg flex-shrink-0 shadow" style={{ backgroundColor: swatch.hex }} />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold text-[#F5F1E8] truncate leading-tight">{swatch.name}</p>
                    <p className="text-[9px] font-mono text-[#8A8A8A] group-hover:text-[#E2AA00] transition">{swatch.hex}</p>
                  </div>
                </button>
              ))}
            </div>
            <p className="text-[11px] text-[#8A8A8A]">Click any swatch to copy HEX to clipboard. Paste into any colour field above.</p>
          </div>
        </div>
      )}

      {/* ============================================================
          TAB: PAGES & CONTENT STUDIO (ABOUT, SERVICES, CONTACT)
          ============================================================ */}
      {activeTab === 'pages' && (
        <div className="space-y-8">
          {/* Top Header & Save Button */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FileText className="w-5 h-5 text-[#E2AA00]" />
                <span className="text-xs font-mono uppercase tracking-widest text-[#E2AA00]">Page Content Studio</span>
              </div>
              <p className="text-xs text-[#8A8A8A] max-w-lg">
                Edit the text, bio, services, and contact details displayed on your About, Services, and Contact pages. All updates persist to the database.
              </p>
            </div>
            <button
              onClick={handleSavePagesContent}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-[#E2AA00] hover:bg-[#FECD00] transition active:scale-95 shadow-lg shadow-[#E2AA00]/20"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save & Publish Changes</span>
            </button>
          </div>

          {/* Sub-navigation tabs: About | Services | Contact */}
          <div className="flex items-center gap-2 p-1.5 bg-white/5 rounded-2xl w-fit border border-white/10">
            {[
              { id: 'about', label: 'About Me & Bio' },
              { id: 'services', label: 'Services & Offerings' },
              { id: 'contact', label: 'Contact & Channels' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setPagesActiveSection(tab.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  pagesActiveSection === tab.id
                    ? 'bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] text-black shadow-md'
                    : 'text-[#8A8A8A] hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* ========================================== */}
          {/* 1. ABOUT PAGE EDITOR */}
          {/* ========================================== */}
          {pagesActiveSection === 'about' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-base text-[#F5F1E8]">Hero Section & Headings</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Top Badge Text</label>
                    <input
                      type="text"
                      value={aboutBadge}
                      onChange={(e) => setAboutBadge(e.target.value)}
                      placeholder="e.g. The Vision Behind The Craft"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Main Headline</label>
                    <input
                      type="text"
                      value={aboutTitle}
                      onChange={(e) => setAboutTitle(e.target.value)}
                      placeholder="e.g. I craft designs that move people..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Bio Paragraphs */}
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <FileText className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-base text-[#F5F1E8]">About Who I Am (Bio Paragraphs)</h3>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Paragraph 1 — Introduction & Identity</label>
                    <textarea
                      rows={3}
                      value={aboutBio1}
                      onChange={(e) => setAboutBio1(e.target.value)}
                      placeholder="Who you are and your design philosophy..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Paragraph 2 — Commercial Work & Highlights</label>
                    <textarea
                      rows={3}
                      value={aboutBio2}
                      onChange={(e) => setAboutBio2(e.target.value)}
                      placeholder="Your notable client projects, broadcast work, concerts..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none leading-relaxed"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Paragraph 3 — Approach & Creative Standards</label>
                    <textarea
                      rows={3}
                      value={aboutBio3}
                      onChange={(e) => setAboutBio3(e.target.value)}
                      placeholder="Your philosophy on typography, motion, quality..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Award className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-base text-[#F5F1E8]">Key Career Highlights</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Experience</label>
                    <input
                      type="text"
                      value={aboutExpYears}
                      onChange={(e) => setAboutExpYears(e.target.value)}
                      placeholder="e.g. 5+ Years"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Brands Served</label>
                    <input
                      type="text"
                      value={aboutClientsCount}
                      onChange={(e) => setAboutClientsCount(e.target.value)}
                      placeholder="e.g. 40+ Brands"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Projects Completed</label>
                    <input
                      type="text"
                      value={aboutProjectsCount}
                      onChange={(e) => setAboutProjectsCount(e.target.value)}
                      placeholder="e.g. 150+ Projects"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* 2. SERVICES PAGE EDITOR */}
          {/* ========================================== */}
          {pagesActiveSection === 'services' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Layers className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-base text-[#F5F1E8]">Services Page Header</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Badge</label>
                    <input
                      type="text"
                      value={servicesBadge}
                      onChange={(e) => setServicesBadge(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Title</label>
                    <input
                      type="text"
                      value={servicesTitle}
                      onChange={(e) => setServicesTitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Subtitle</label>
                    <textarea
                      rows={2}
                      value={servicesSubtitle}
                      onChange={(e) => setServicesSubtitle(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none leading-relaxed"
                    />
                  </div>
                </div>
              </div>

              {/* Service Cards List */}
              <div className="space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#8A8A8A]">Active Service Offerings ({servicesListItems.length})</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {servicesListItems.map((srv, idx) => (
                    <div key={srv.id || idx} className="p-5 rounded-2xl bg-white/5 border border-white/10 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-[#D4AF37] uppercase tracking-wider">{srv.category}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/10 text-[#8A8A8A]">Est. {srv.turnaround}</span>
                      </div>
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => {
                          const updated = [...servicesListItems];
                          updated[idx] = { ...updated[idx], title: e.target.value };
                          setServicesListItems(updated);
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs font-bold text-white focus:border-[#D4AF37] outline-none"
                      />
                      <textarea
                        rows={3}
                        value={srv.desc}
                        onChange={(e) => {
                          const updated = [...servicesListItems];
                          updated[idx] = { ...updated[idx], desc: e.target.value };
                          setServicesListItems(updated);
                        }}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-[#CCCCCC] focus:border-[#D4AF37] outline-none leading-relaxed"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ========================================== */}
          {/* 3. CONTACT PAGE EDITOR */}
          {/* ========================================== */}
          {pagesActiveSection === 'contact' && (
            <div className="space-y-6">
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Mail className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-base text-[#F5F1E8]">Contact Channels & Details</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">WhatsApp Number</label>
                    <input
                      type="text"
                      value={contactWhatsapp}
                      onChange={(e) => setContactWhatsapp(e.target.value)}
                      placeholder="+254 798 405 726"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Voice Call Number</label>
                    <input
                      type="text"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      placeholder="+254 798 405 726"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none font-mono"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Official Email</label>
                    <input
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="brianmulilu2023@gmail.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Studio Location</label>
                    <input
                      type="text"
                      value={contactLocation}
                      onChange={(e) => setContactLocation(e.target.value)}
                      placeholder="Nairobi Central Business District (CBD), Kenya"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>

                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Default WhatsApp Opening Message</label>
                    <input
                      type="text"
                      value={contactWhatsappMsg}
                      onChange={(e) => setContactWhatsappMsg(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Operating Working Hours</label>
                    <input
                      type="text"
                      value={contactHours}
                      onChange={(e) => setContactHours(e.target.value)}
                      placeholder="Monday — Saturday: 8:00 AM — 8:00 PM EAT"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#8A8A8A] uppercase tracking-wider">Availability Status Note</label>
                    <input
                      type="text"
                      value={contactAvailability}
                      onChange={(e) => setContactAvailability(e.target.value)}
                      placeholder="Currently accepting new freelance projects and corporate contracts."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white focus:border-[#D4AF37] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ============================================================
          TAB: OUR PROCESS STUDIO
          ============================================================ */}
      {activeTab === 'process' && <ProcessStudio />}

      {/* ============================================================
          TAB: TESTIMONIALS MANAGER
          ============================================================ */}
      {activeTab === 'testimonials' && <TestimonialsStudio />}

      {/* ============================================================
          TAB: PRICING PACKAGES STUDIO
          ============================================================ */}
      {activeTab === 'pricing' && <PricingStudio />}

      {/* ============================================================
          TAB: THE CREATIVE JOURNAL BLOG STUDIO
          ============================================================ */}
      {activeTab === 'blog' && <BlogStudio navigate={navigate} />}

      {/* ============================================================
          TAB 7: ADMIN ACCOUNT PROFILE & WEBSITE SETTINGS
          ============================================================ */}
      {activeTab === 'settings' && (        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Admin Profile & Credentials */}
            <div className="lg:col-span-6 space-y-6">
              {/* Profile Card */}
              <form onSubmit={handleSaveProfile} className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <UserCheck className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-lg text-[#F5F1E8]">
                    Admin Account Profile
                  </h3>
                </div>

                {/* Avatar Photo Section */}
                <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
                  <div className="relative w-20 h-20 rounded-2xl overflow-hidden border-2 border-[#D4AF37] shadow-[0_0_20px_rgba(212,175,55,0.35)] flex-shrink-0 bg-black group/avatar">
                    <img
                      src={adminAvatar || adminUser?.avatar || '/assets/brian-mulilu.jpg'}
                      alt="Admin Avatar"
                      className="w-full h-full object-cover object-[center_18%]"
                    />
                    <button
                      type="button"
                      onClick={() => avatarFileInputRef.current?.click()}
                      className="absolute inset-0 bg-black/60 opacity-0 group-hover/avatar:opacity-100 flex items-center justify-center transition-opacity text-[#F5D77A]"
                      title="Upload new photo"
                    >
                      <Camera className="w-6 h-6 drop-shadow" />
                    </button>
                    <span className="absolute bottom-1 right-1 w-3 h-3 rounded-full bg-green-500 border-2 border-black" />
                  </div>

                  <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                    <div>
                      <span className="text-xs font-bold text-[#F5F1E8] block">Admin Profile Photo</span>
                      <p className="text-[11px] text-[#8A8A8A]">
                        Upload your photo. Automatically compressed with high quality for instant loading.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                      <button
                        type="button"
                        disabled={isUpdatingAvatar}
                        onClick={() => avatarFileInputRef.current?.click()}
                        className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 flex items-center gap-1.5 transition shadow"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>{isUpdatingAvatar ? 'Compressing...' : 'Upload New Photo'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleResetAvatar}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium text-[#8A8A8A] hover:text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-1.5 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reset Default</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Admin Display Name
                  </label>
                  <input
                    type="text"
                    required
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Admin Login Email
                  </label>
                  <input
                    type="email"
                    required
                    value={profileEmail}
                    onChange={(e) => setProfileEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Professional Role / Title
                  </label>
                  <input
                    type="text"
                    value={profileRole}
                    onChange={(e) => setProfileRole(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Admin Phone Number
                  </label>
                  <input
                    type="text"
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow"
                >
                  Save Profile Details
                </button>
              </form>

              {/* Password Change Card */}
              <form onSubmit={handleChangePassword} className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Key className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-lg text-[#F5F1E8]">
                    Change Security Password
                  </h3>
                </div>

                {passwordError && (
                  <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/40 text-xs text-red-300">
                    {passwordError}
                  </div>
                )}

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    New Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Enter new password (min 4 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Re-type new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow"
                >
                  Update Admin Password
                </button>
              </form>
            </div>

            {/* Right: Website Public Settings & Contact Channels */}
            <div className="lg:col-span-6 space-y-6">
              <form onSubmit={handleSaveSiteSettings} className="p-6 rounded-3xl glass-card border border-white/10 space-y-5">
                <div className="flex items-center gap-2 pb-3 border-b border-white/10">
                  <Settings className="w-4 h-4 text-[#D4AF37]" />
                  <h3 className="font-display font-bold text-lg text-[#F5F1E8]">
                    Website & Contact Channels
                  </h3>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    WhatsApp Floating & Contact Number
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="254798405726 (International format without +)"
                    value={settingWhatsapp}
                    onChange={(e) => setSettingWhatsapp(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Public Contact Email
                  </label>
                  <input
                    type="email"
                    required
                    value={settingEmail}
                    onChange={(e) => setSettingEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                    Studio Location
                  </label>
                  <input
                    type="text"
                    value={settingLocation}
                    onChange={(e) => setSettingLocation(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                      Availability Status
                    </label>
                    <select
                      value={settingAvailability}
                      onChange={(e) => setSettingAvailability(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                    >
                      <option value="available">🟢 Available for Projects</option>
                      <option value="limited">🟡 Limited Availability</option>
                      <option value="busy">🔴 Fully Booked</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] font-medium">
                      Badge Text
                    </label>
                    <input
                      type="text"
                      value={settingAvailabilityText}
                      onChange={(e) => setSettingAvailabilityText(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl bg-[#161616] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow"
                >
                  Save Website Settings
                </button>
              </form>

              {/* Data & Backup Box */}
              <div className="p-6 rounded-3xl glass-card border border-white/10 space-y-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-[#8A8A8A]">
                  System Management & Reset
                </h4>
                <p className="text-xs text-[#8A8A8A] leading-relaxed">
                  Reset portfolio projects to the default sample dataset if needed.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (confirm('Are you sure you want to restore the default sample projects?')) {
                      resetDefaults();
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center gap-2 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#D4AF37]" />
                  <span>Restore Default Portfolio Set</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
                {/* Hidden Global Avatar Uploader */}
        <input
          type="file"
          ref={avatarFileInputRef}
          accept="image/png,image/jpeg,image/webp,image/jpg"
          onChange={handleAvatarFileChange}
          className="hidden"
        />
        </main>
      </div>

      {/* ============================================================
          MODAL: EDIT PROJECT
          ============================================================ */}
      <AnimatePresence>
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl p-6 sm:p-8 rounded-3xl glass-card border border-[#D4AF37]/40 shadow-2xl bg-[#121212]/95 max-h-[90vh] overflow-y-auto space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                  <Edit3 className="w-4 h-4 text-[#D4AF37]" />
                  <span>Edit Project: {editingProject.title}</span>
                </h3>
                <button
                  onClick={() => setEditingProject(null)}
                  className="p-1 rounded-lg text-[#8A8A8A] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveEditedProject} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">Title</label>
                  <input
                    type="text"
                    required
                    value={editingProject.title}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">Category</label>
                    <select
                      value={editingProject.category}
                      onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                    >
                      <option value="posters">Poster & Flyer Design</option>
                      <option value="branding">Logos & Branding</option>
                      <option value="motion">Motion Graphics</option>
                      <option value="videos">Video Promo Animation</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs uppercase tracking-wider text-[#A0A0A0] flex items-center justify-between">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-[#D4AF37]" />
                        Year / Date
                      </span>
                    </label>
                    <div className="relative flex items-center">
                      <input
                        type="text"
                        value={editingProject.year}
                        onChange={(e) => setEditingProject({ ...editingProject, year: e.target.value })}
                        className="w-full pl-3 pr-10 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                      />
                      <input
                        ref={editDatePickerRef}
                        type="date"
                        className="sr-only"
                        onChange={(e) => {
                          if (e.target.value) {
                            setEditingProject({ ...editingProject, year: e.target.value });
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          try {
                            editDatePickerRef.current?.showPicker?.();
                          } catch {
                            editDatePickerRef.current?.focus?.();
                          }
                        }}
                        className="absolute right-2 p-1 rounded-lg bg-white/5 hover:bg-[#D4AF37]/20 text-[#8A8A8A] hover:text-[#F5D77A] transition"
                        title="Open Calendar Date Picker"
                      >
                        <Calendar className="w-3.5 h-3.5 text-[#D4AF37]" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">Client</label>
                  <input
                    type="text"
                    value={editingProject.client}
                    onChange={(e) => setEditingProject({ ...editingProject, client: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">Video URL</label>
                  <input
                    type="text"
                    value={editingProject.videoUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, videoUrl: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">Description</label>
                  <textarea
                    rows={3}
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-[#181818]">
                  <span className="text-xs font-semibold text-[#F5F1E8]">Featured Project</span>
                  <button
                    type="button"
                    onClick={() => setEditingProject({ ...editingProject, featured: !editingProject.featured })}
                    className={`w-10 h-5 rounded-full relative p-0.5 ${editingProject.featured ? 'bg-[#D4AF37]' : 'bg-white/10'}`}
                  >
                    <div className={`w-4 h-4 rounded-full bg-black transition-transform ${editingProject.featured ? 'translate-x-5' : 'translate-x-0'}`} />
                  </button>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-[#8A8A8A] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================
          MODAL: MEDIA VAULT PREVIEW LIGHTBOX
          ============================================================ */}
      <AnimatePresence>
        {previewMedia && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-3xl rounded-3xl glass-card border border-[#D4AF37]/40 shadow-2xl bg-[#121212]/95 overflow-hidden flex flex-col"
            >
              {/* Top Modal Bar */}
              <div className="flex items-center justify-between p-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#F5D77A] border border-[#D4AF37]/40">
                    {previewMedia.format}
                  </span>
                  <h3 className="font-display font-bold text-sm text-[#F5F1E8]">
                    {previewMedia.title}
                  </h3>
                </div>
                <button
                  onClick={() => setPreviewMedia(null)}
                  className="p-1 rounded-lg text-[#8A8A8A] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Media Display Area */}
              <div className="p-4 bg-black flex items-center justify-center min-h-[350px] max-h-[60vh] overflow-hidden">
                {previewMedia.type === 'video' ? (
                  <ResponsiveVideoPlayer
                    src={previewMedia.path}
                    controls
                    autoPlay
                    muted
                    playsInline
                    className="max-h-[55vh] max-w-full rounded-xl"
                  />
                ) : (
                  <img
                    src={previewMedia.path}
                    alt={previewMedia.title}
                    className="max-h-[55vh] max-w-full object-contain rounded-xl"
                  />
                )}
              </div>

              {/* Footer Controls */}
              <div className="p-4 bg-[#141414] border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                <span className="font-mono text-[#8A8A8A] truncate max-w-sm">
                  {previewMedia.path}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => copyMediaLink(previewMedia.path, previewMedia.id)}
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[#F5F1E8] flex items-center gap-1.5 transition"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Path</span>
                  </button>

                  <a
                    href={previewMedia.path}
                    download
                    className="px-3.5 py-2 rounded-xl bg-[#D4AF37] text-black font-bold flex items-center gap-1.5 hover:brightness-110 transition shadow"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ============================================================
          MODAL: UPLOAD NEW ASSET TO MEDIA VAULT
          ============================================================ */}
      <AnimatePresence>
        {showMediaUploadModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg p-6 sm:p-8 rounded-3xl glass-card border border-[#D4AF37]/40 shadow-2xl bg-[#121212]/95 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h3 className="font-display font-bold text-lg text-[#F5F1E8] flex items-center gap-2">
                  <Upload className="w-4 h-4 text-[#D4AF37]" />
                  <span>Upload Media to Vault</span>
                </h3>
                <button
                  onClick={() => setShowMediaUploadModal(false)}
                  className="p-1 rounded-lg text-[#8A8A8A] hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleMediaUploadSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Asset Title / Label (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. VIP Gala Ticket Artwork 2026"
                    value={mediaUploadTitle}
                    onChange={(e) => setMediaUploadTitle(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Category
                  </label>
                  <select
                    value={mediaUploadCategory}
                    onChange={(e) => setMediaUploadCategory(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  >
                    <option value="posters">Posters & Artwork</option>
                    <option value="logos">Logos & Brand Identity</option>
                    <option value="videos">Motion & Promo Videos</option>
                    <option value="portraits">Site Visuals & Portraits</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Tags (comma-separated)
                  </label>
                  <input
                    type="text"
                    placeholder="gold, vip, flyer, concert"
                    value={mediaUploadTags}
                    onChange={(e) => setMediaUploadTags(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs uppercase tracking-wider text-[#A0A0A0]">
                    Select Media Files *
                  </label>
                  <input
                    type="file"
                    multiple
                    accept=".jpg,.jpeg,.png,.mp4,image/jpeg,image/png,image/jpg,image/webp,video/mp4,video/*"
                    required
                    onChange={(e) => setMediaUploadFiles(Array.from(e.target.files || []))}
                    className="w-full px-4 py-2.5 rounded-xl bg-[#181818] border border-white/10 focus:border-[#D4AF37] focus:outline-none text-xs text-[#F5F1E8] file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-[#D4AF37] file:text-black file:font-semibold"
                  />
                </div>

                {mediaUploadFiles.length > 0 && (
                  <p className="text-xs text-[#F5D77A]">
                    {mediaUploadFiles.length} {mediaUploadFiles.length === 1 ? 'file' : 'files'} selected ready for upload
                  </p>
                )}

                <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowMediaUploadModal(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-[#8A8A8A] hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={mediaUploadProcessing}
                    className="px-6 py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow flex items-center gap-2"
                  >
                    {mediaUploadProcessing ? 'Uploading...' : 'Save to Vault'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* ============================================================
            CROSS-DEVICE SYNC & MOBILE CONNECT MODAL
            ============================================================ */}
        {showSyncModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg rounded-3xl glass-card border border-[#D4AF37]/40 bg-[#121212] overflow-hidden shadow-2xl p-6 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/30 flex items-center justify-center text-[#F5D77A]">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base text-[#F5F1E8]">
                      Mobile Device Sync & Live Preview
                    </h3>
                    <p className="text-xs text-[#8A8A8A]">
                      View and sync uploaded media seamlessly on mobile & Windows
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowSyncModal(false)}
                  className="p-1 rounded-full hover:bg-white/10 text-[#8A8A8A] hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 1. Mobile Scan & Connect */}
              <div className="p-4 rounded-2xl bg-[#161616] border border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#F5D77A] uppercase tracking-wider flex items-center gap-1.5">
                    <QrCode className="w-4 h-4 text-[#D4AF37]" />
                    Option 1: Scan with Mobile Phone Camera
                  </span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono">
                    Host Active
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-4 pt-1">
                  <div className="p-2 rounded-xl bg-white border border-white/20 shadow-md flex-shrink-0">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(
                        typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'
                      )}`}
                      alt="Scan to open on mobile"
                      className="w-28 h-28 object-contain"
                    />
                  </div>
                  <div className="space-y-2 text-center sm:text-left flex-1 min-w-0">
                    <p className="text-xs text-[#F5F1E8] font-medium leading-relaxed">
                      Point your iPhone or Android phone camera at the QR code to open the portfolio on your phone.
                    </p>
                    <p className="text-[11px] text-[#8A8A8A] break-all font-mono bg-black/50 p-2 rounded-lg border border-white/5">
                      {typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'}
                    </p>
                    <button
                      onClick={() => {
                        if (typeof window !== 'undefined') {
                          navigator.clipboard.writeText(window.location.origin);
                          showToast('Mobile URL copied to clipboard!', 'success');
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#F5D77A] bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 border border-[#D4AF37]/30 transition"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Mobile Link</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* 2. One-Click Server Sync */}
              <div className="p-4 rounded-2xl bg-[#161616] border border-white/5 space-y-3">
                <span className="text-xs font-semibold text-[#F5D77A] uppercase tracking-wider flex items-center gap-1.5">
                  <ArrowRightLeft className="w-4 h-4 text-[#D4AF37]" />
                  Option 2: Live Network Sync
                </span>
                <p className="text-xs text-[#8A8A8A] leading-relaxed">
                  Pushes any media uploaded on this Windows PC to the shared server store so mobile devices immediately receive the latest artworks and MP4 videos.
                </p>
                <button
                  onClick={handlePushToServer}
                  disabled={isSyncing}
                  className="w-full py-2.5 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-[#D4AF37] to-[#F5D77A] hover:brightness-110 transition shadow flex items-center justify-center gap-2"
                >
                  {isSyncing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRightLeft className="w-4 h-4" />
                  )}
                  <span>{isSyncing ? 'Syncing...' : 'Push Media & Projects to Server'}</span>
                </button>
              </div>

              {/* 3. Export / Import Backup (Cross-Device File Sharing) */}
              <div className="p-4 rounded-2xl bg-[#161616] border border-white/5 space-y-3">
                <span className="text-xs font-semibold text-[#F5D77A] uppercase tracking-wider flex items-center gap-1.5">
                  <Download className="w-4 h-4 text-[#D4AF37]" />
                  Option 3: Direct File Backup & Restore
                </span>
                <p className="text-xs text-[#8A8A8A] leading-relaxed">
                  Export all your projects, custom artwork, and videos as a single portable bundle file, then import it on any phone or device without internet.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <button
                    onClick={handleExportData}
                    className="py-2.5 px-3 rounded-xl text-xs font-medium text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center gap-1.5 transition"
                  >
                    <Download className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Export Bundle (.json)</span>
                  </button>

                  <label className="py-2.5 px-3 rounded-xl text-xs font-medium text-[#F5F1E8] bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center gap-1.5 transition cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#D4AF37]" />
                    <span>Import Bundle</span>
                    <input
                      type="file"
                      accept=".json,application/json"
                      onChange={handleImportData}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setShowSyncModal(false)}
                  className="px-5 py-2 rounded-xl text-xs font-semibold text-black bg-white hover:bg-white/90 transition"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
