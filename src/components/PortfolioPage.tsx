import React, { useState, useMemo, useRef } from 'react';
import {
  LayoutGrid,
  Monitor,
  PenTool,
  Layers,
  Image as ImageIcon,
  Video,
  Sparkles,
  Printer,
  Megaphone,
  Cpu,
  Headphones,
  Briefcase,
  Users,
  Trophy,
  ChevronRight,
  ArrowRight,
  FolderOpen
} from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import {
  PORTFOLIO_CATEGORY_LIST,
  DEFAULT_PORTFOLIO_CATEGORY_ID,
  PortfolioCategoryMeta,
  UnifiedPortfolioItem,
  normalizeToUnifiedPortfolio
} from '../data/portfolioCategories';
import ProjectCard from './portfolio/ProjectCard';
import ProjectDetailModal from './portfolio/ProjectDetailModal';

export interface PortfolioItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  filterCategory: string;
  image: string;
  fallbackImage: string;
  deliverables: string;
  isFeatured?: boolean;
  isRealClientProject?: boolean;
  isShowcasePoster?: boolean;
  clientIndustry?: string;
  liveUrl?: string;
  solution?: string;
  features: string[];
  description: string;
  tools: string[];
  client: string;
  date: string;
  link: string;
}

// Preserved verified portfolio projects mapped safely into the 10-category architecture
export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'saanjhh-events',
    title: 'Saanjhh Events',
    subtitle: 'A premium website for an event management company showcasing weddings, corporate events, celebrations and consultation services.',
    category: 'Website Design & Development',
    filterCategory: 'Website Design & Development',
    image: '/images/portfolio/saanjhh-events.jpg',
    fallbackImage: '/images/portfolio/saanjhh-events.jpg',
    deliverables: '',
    isFeatured: true,
    isRealClientProject: true,
    isShowcasePoster: true,
    clientIndustry: 'Event Management',
    liveUrl: 'https://www.saanjhhevents.com/',
    features: [],
    description: 'A premium website for an event management company showcasing weddings, corporate events, celebrations and consultation services.',
    solution: 'Elegant black and gold website design, responsive layouts, service presentation and client enquiry functionality.',
    tools: [],
    client: 'Saanjhh Events',
    date: '',
    link: 'https://www.saanjhhevents.com/'
  },
  {
    id: 'tirupati-international-services',
    title: 'Tirupati International Services Limited',
    subtitle: 'A B2B e-commerce website specializing in eMitra stationery, printing materials, biometric devices and office supplies for businesses across Rajasthan.',
    category: 'Website Design & Development',
    filterCategory: 'Website Design & Development',
    image: '/images/portfolio/tirupati-international-services.jpg',
    fallbackImage: '/images/portfolio/tirupati-international-services.jpg',
    deliverables: '',
    isFeatured: true,
    isRealClientProject: true,
    isShowcasePoster: true,
    clientIndustry: 'B2B E-commerce & Office Supplies',
    liveUrl: 'https://www.tirupatieservices.in/',
    features: [
      'Responsive website design',
      'E-commerce product catalogue',
      'Product search and category navigation',
      'Shopping cart',
      'Cash on Delivery ordering',
      'Order tracking interface',
      'WhatsApp integration',
      'English and Hindi language interface'
    ],
    description: 'A B2B e-commerce website specializing in eMitra stationery, printing materials, biometric devices and office supplies for businesses across Rajasthan.',
    solution: 'Responsive website design, E-commerce product catalogue, Product search and category navigation, Shopping cart, Cash on Delivery ordering, Order tracking interface, WhatsApp integration, and English and Hindi language interface.',
    tools: [],
    client: 'Tirupati International Services Limited',
    date: '',
    link: 'https://www.tirupatieservices.in/'
  },
  {
    id: 'rohitwork-crm',
    title: 'RohitWork CRM',
    subtitle: 'Centralized CRM for client inquiries, projects, team operations & finance. Preview figures are illustrative demo data (private, auth-protected system).',
    category: 'Business & Digital Solutions',
    filterCategory: 'Business & Digital Solutions',
    image: '/images/portfolio/rohitwork-crm.jpg',
    fallbackImage: '/images/portfolio/rohitwork-crm.jpg',
    deliverables: '',
    isFeatured: true,
    isRealClientProject: false,
    isShowcasePoster: true,
    clientIndustry: 'Internal Business Management System',
    liveUrl: 'https://crm.rohitwork.in/',
    features: [
      'Lead and Inquiry Management',
      'Client Management',
      'AI Inquiry Assistant',
      'Project and Task Management',
      'Freelancer Hub',
      'Quotations and Proposals',
      'Invoices and Billing',
      'Payments and Expenses',
      'Reports and Analytics',
      'Business Dashboard'
    ],
    description: 'A centralized CRM platform designed to manage client relationships, business inquiries, creative projects, team operations and financial workflows. Note: The numbers displayed in the showcase image are illustrative demo data. RohitWork CRM is a private, authentication-protected platform with no public demo login or exposed client data.',
    solution: 'Includes Lead and Inquiry Management, Client Management, AI Inquiry Assistant, Project and Task Management, Freelancer Hub, Quotations and Proposals, Invoices and Billing, Payments and Expenses, Reports and Analytics, and a Business Dashboard. Metrics shown in the preview image are illustrative demo data.',
    tools: [],
    client: 'RohitWork',
    date: '',
    link: 'https://crm.rohitwork.in/'
  },
  {
    id: 'pdfease',
    title: 'PDFEase',
    subtitle: 'Online PDF tools web application demo with live tool search, pricing toggle, workflow builder UI, and interactive PDF workspaces.',
    category: 'Website Design & Development',
    filterCategory: 'Website Design & Development',
    image: '/images/portfolio/pdfease.jpg',
    fallbackImage: '/images/portfolio/pdfease.jpg',
    deliverables: '',
    isFeatured: true,
    isRealClientProject: false,
    isShowcasePoster: true,
    clientIndustry: 'Digital Productivity & Document Management',
    liveUrl: 'https://pdf-tools-demo-xi.vercel.app/',
    features: [
      'Live client-side tool search & real-time filtering',
      'Merge & Split PDF workspace UI (with sample download fallback)',
      'Compress, Rotate, Watermark & Page Numbers configuration UI',
      'Image/Text/Office conversion & Protect/Unlock workspace UI',
      'Interactive Monthly/Annual pricing switcher',
      'Multi-stage visual PDF workflow builder UI'
    ],
    description: 'A modern online PDF tools web application designed to simplify document management through a clean and accessible browser-based interface. Note: Live preview is a frontend web application demo where live tool search, pricing toggle, interactive configuration workspaces, and the workflow builder UI run in the browser, while server processing APIs and Coming Soon tools (Edit PDF, Sign PDF, Fill Forms, Redact PDF, PDF-to-Office) are demo placeholders.',
    solution: 'Clean browser-based interface with live tool search filtering, interactive file-upload and configuration workspaces, a dynamic Monthly/Annual pricing switcher, and a multi-stage workflow builder UI. Backend PDF processing endpoints and Coming Soon modules remain inactive on this frontend demo.',
    tools: [],
    client: 'RohitWork · Web Application Demo',
    date: '',
    link: 'https://pdf-tools-demo-xi.vercel.app/'
  },
  {
    id: 'dr-ashok-clinic',
    title: 'Dr. Ashok Kumar Saini – Clinic Website',
    subtitle: 'A professionally designed healthcare website presenting psychiatric consultation, psychotherapy and mental health services in Jaipur.',
    category: 'Website Design & Development',
    filterCategory: 'Website Design & Development',
    image: '/images/portfolio/dr-ashok-clinic.jpg',
    fallbackImage: '/images/portfolio/dr-ashok-clinic.jpg',
    deliverables: '',
    isFeatured: true,
    isRealClientProject: false,
    isShowcasePoster: true,
    clientIndustry: 'Healthcare & Mental Health',
    liveUrl: 'https://dr-ashok-kumar-saini-clinic-main.vercel.app/#services',
    features: [
      'Responsive website design',
      'Dark header/hero & readable light content sections',
      'Healthcare services presentation (8 care areas)',
      'Appointment enquiry interface',
      'Doctor profile section',
      'Clinic location & consultation hours',
      'Interactive FAQs accordion',
      'Mobile-friendly navigation'
    ],
    description: 'A professionally designed healthcare website presenting psychiatric consultation, psychotherapy and mental health services in Jaipur through a clean, patient-focused digital experience.',
    solution: 'Built with responsive desktop and mobile layouts, dark header and hero sections paired with clear clinical service cards, an appointment enquiry form, doctor profile, clinic location and consultation hours, interactive FAQs, and mobile navigation.',
    tools: [],
    client: 'RohitWork · Healthcare Website',
    date: '',
    link: 'https://dr-ashok-kumar-saini-clinic-main.vercel.app/#services'
  },
  {
    id: 'p1',
    title: 'Brand Identity Design',
    subtitle: 'Complete brand identity system including logo, stationery, color palette, and guidelines.',
    category: 'Branding',
    filterCategory: 'Branding',
    image: '/images/portfolio/brand-identity.jpg',
    fallbackImage: '/images/categories/branding.jpg',
    deliverables: '12 Designs',
    isFeatured: true,
    features: ['Logo & Identity', 'Brand Guidelines', 'Stationery Design'],
    description: 'A comprehensive corporate brand identity system featuring custom logo geometry, visual guidelines, typography hierarchy, business stationery suite, and high-impact brand standards.',
    tools: ['Adobe Illustrator', 'Adobe Photoshop', 'Figma'],
    client: 'RohitWork Showcase',
    date: '2025',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p2',
    title: 'Social Media Campaign',
    subtitle: 'Instagram & Facebook campaign design with creative posts, carousels, and ad creatives.',
    category: 'Social Media Design',
    filterCategory: 'Social Media',
    image: '/images/portfolio/social-media-campaign.jpg',
    fallbackImage: '/images/categories/social-media-design.jpg',
    deliverables: '8 Designs',
    isFeatured: true,
    isRealClientProject: true,
    features: ['Campaign Creatives', 'Carousel Designs', 'Ad Banners'],
    description: 'High-converting social media creatives, promotional campaign templates, and story ads created for educational channels and brand campaigns.',
    tools: ['Adobe Photoshop', 'Canva', 'Adobe Illustrator'],
    client: 'Hodu Academy, Jaipur',
    date: '2024',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p3',
    title: 'Packaging Design',
    subtitle: 'Premium product packaging with modern label design and print-ready assets.',
    category: 'Packaging',
    filterCategory: 'Packaging',
    image: '/images/portfolio/packaging-design.jpg',
    fallbackImage: '/images/categories/packaging.jpg',
    deliverables: '6 Designs',
    isFeatured: true,
    features: ['Product Packaging', 'Label Design', 'Print Files'],
    description: 'Modern craft stand-up pouch packaging design with custom typography, die-cut layout precision, and print-ready specifications.',
    tools: ['Adobe Illustrator', 'Adobe Photoshop', 'CorelDRAW'],
    client: 'RohitWork Showcase',
    date: '2026',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p4',
    title: 'Print Design',
    subtitle: 'Brochure, flyer, and business collateral for marketing and brand promotion.',
    category: 'Print Design',
    filterCategory: 'Print Design',
    image: '/images/portfolio/print-design.jpg',
    fallbackImage: '/images/categories/print-design.jpg',
    deliverables: '10 Designs',
    isFeatured: true,
    features: ['Brochure Design', 'Flyer & Poster', 'Business Collateral'],
    description: 'Corporate trifold and bifold brochure suites, exhibition flyers, and print collateral designed with crisp CMYK precision and typographic clarity.',
    tools: ['CorelDRAW', 'Adobe InDesign', 'Adobe Illustrator'],
    client: 'RohitWork Showcase',
    date: '2024',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p5',
    title: 'Marketing Design',
    subtitle: 'Digital marketing creatives including ad designs, campaign visuals, and promotions.',
    category: 'Marketing',
    filterCategory: 'Social Media Marketing',
    image: '/images/portfolio/marketing-design.jpg',
    fallbackImage: '/images/categories/marketing-design.jpg',
    deliverables: '15 Designs',
    isFeatured: true,
    features: ['Ad Creatives', 'Campaign Visuals', 'Promotional Banners'],
    description: 'Digital marketing campaign visuals, performance ad banners, conversion-focused promotional graphics, and campaign presentation visuals.',
    tools: ['Adobe Photoshop', 'Adobe Illustrator', 'Canva'],
    client: 'RohitWork Showcase',
    date: '2025',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p6',
    title: 'Video Editing',
    subtitle: 'Professional promotional video editing with pacing cuts, sound design, and color grading.',
    category: 'Video Editing',
    filterCategory: 'Video Editing',
    image: '/images/portfolio/video-editing.jpg',
    fallbackImage: '/images/categories/video-editing.jpg',
    deliverables: '7 Edits',
    isFeatured: true,
    isRealClientProject: true,
    features: ['Video Editing', 'Motion Overlays', 'Sound Design'],
    description: 'Commercial advertisement and educational promo video editing featuring rapid pacing cuts, dynamic sound design, kinetic typography overlays, and color grading.',
    tools: ['Adobe Premiere Pro', 'Adobe After Effects', 'Audition'],
    client: 'Hodu Academy, Jaipur',
    date: '2024 - 2025',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p7',
    title: 'Thumbnail Design',
    subtitle: 'High-CTR custom YouTube thumbnails, title cards, and engaging video hooks.',
    category: 'Thumbnail Design',
    filterCategory: 'Graphic Design',
    image: '/images/portfolio/thumbnail-design.webp',
    fallbackImage: '/images/categories/thumbnail-design.jpg',
    deliverables: '15 Thumbnails',
    isFeatured: true,
    features: ['Expressive Cutouts', 'Dramatic Lighting', 'Visual Hierarchy'],
    description: 'YouTube thumbnail designs featuring clean subject cutouts, lighting effects, readable hooks, and visual hierarchy for creators.',
    tools: ['Adobe Photoshop', 'Adobe Firefly'],
    client: 'RohitWork Showcase',
    date: '2025',
    link: 'https://www.behance.net/gallery/254359065/Thumbnail-Design'
  },
  {
    id: 'p8',
    title: 'Motion Graphics',
    subtitle: 'Kinetic typography, logo intro animations, and dynamic UI visual effects.',
    category: 'Motion Graphics',
    filterCategory: 'Motion Graphics',
    image: '/images/portfolio/motion-graphics.jpg',
    fallbackImage: '/images/categories/motion-graphics.jpg',
    deliverables: '4 Animations',
    isFeatured: true,
    features: ['Kinetic Typography', 'Logo Reveals', 'Visual Effects'],
    description: 'Promotional animations featuring glowing UI overlays, vector shape layer transitions, and synchronized sound design.',
    tools: ['Adobe After Effects', 'Adobe Illustrator', 'Photoshop'],
    client: 'RohitWork Showcase',
    date: '2025',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p9',
    title: 'UI/UX Design System',
    subtitle: 'Responsive interface design layouts and reusable UI system components.',
    category: 'UI/UX Design',
    filterCategory: 'Graphic Design',
    image: '/images/portfolio/ui-ux-design.jpg',
    fallbackImage: '/images/categories/ui-ux-design.jpg',
    deliverables: '10 Screens',
    isFeatured: true,
    features: ['Component Systems', 'Interactive Prototypes', 'Responsive Layouts'],
    description: 'Clean digital interface layouts, modular UI component systems, and responsive grids prototyped for modern digital brands.',
    tools: ['Figma', 'React.js', 'Tailwind CSS'],
    client: 'RohitWork',
    date: '2026',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  },
  {
    id: 'p10',
    title: 'Creative Master Showcase',
    subtitle: 'Multi-discipline creative collection spanning branding, print, and social visuals.',
    category: 'Graphic Design',
    filterCategory: 'Graphic Design',
    image: '/images/portfolio/creative-portfolio-cover.jpg',
    fallbackImage: '/images/categories/graphic-design.jpg',
    deliverables: '50+ Creatives',
    isFeatured: true,
    features: ['Brand Identity', 'Print Collateral', 'Digital Creatives'],
    description: 'Curated graphic design showcase spanning visual identity, campaign posters, print brochures, and social creatives.',
    tools: ['Photoshop', 'Illustrator', 'CorelDRAW', 'Canva', 'Figma'],
    client: 'Rohit Verma Creative',
    date: '2026',
    link: 'https://www.behance.net/gallery/254351431/Rohit-Verma-Creative-Portfolio-2026'
  }
];

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean }>> = {
  'website-development': Monitor,
  'graphic-design': PenTool,
  'logo-brand-identity': Layers,
  'social-media-design': ImageIcon,
  'video-editing': Video,
  'motion-graphics': Sparkles,
  'print-packaging-design': Printer,
  'social-media-marketing': Megaphone,
  'business-digital-solutions': Cpu,
  'it-technical-support': Headphones
};

interface PortfolioPageProps {
  onNavigate?: (routeId: string) => void;
}

export default function PortfolioPage({ onNavigate }: PortfolioPageProps) {
  const { activeConfig } = useSiteConfig();
  const branding = activeConfig?.branding;

  const [activeCategoryId, setActiveCategoryId] = useState<string>(DEFAULT_PORTFOLIO_CATEGORY_ID);
  const [selectedProject, setSelectedProject] = useState<UnifiedPortfolioItem | null>(null);
  const sidebarRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Combine verified baseline records with any CMS-published portfolio entries
  const unifiedItems = useMemo(() => {
    const showcaseIds = new Set(['saanjhh-events', 'tirupati-international-services', 'rohitwork-crm', 'pdfease', 'dr-ashok-clinic']);
    const rawCmsItems = activeConfig?.portfolio && activeConfig.portfolio.length > 0 ? activeConfig.portfolio : [];
    const cmsItems = rawCmsItems.map((item) => {
      if (item.id === 'p10' || /creative portfolio ui\/ux/i.test(item.title || '')) {
        return {
          ...item,
          id: item.id || 'p10',
          title: 'RohitWork – Creative & Digital Solutions',
          subtitle: 'A professional creative and digital services website showcasing our services, portfolio, business capabilities and client enquiry system.',
          category: 'Website Design & Development',
          filterCategory: 'Website Design & Development',
          image: '/images/portfolio/rohitwork-website.jpg',
          fallbackImage: '/images/portfolio/rohitwork-website.jpg',
          deliverables: '',
          isFeatured: true,
          isRealClientProject: false,
          isShowcasePoster: true,
          clientIndustry: 'Own Business Website',
          liveUrl: 'https://www.rohitwork.in/',
          externalLink: 'https://www.rohitwork.in/',
          link: 'https://www.rohitwork.in/',
          client: 'RohitWork',
          date: '',
          year: '',
          tools: [],
          description: 'A professional creative and digital services website showcasing our services, portfolio, business capabilities and client enquiry system.',
          details: 'Responsive website design and development, Service catalogue, Category-wise portfolio showcase, Project detail viewer, Pricing and quotation system, Contact and WhatsApp integration, Light and dark modes, and AI chatbot integration.',
          solution: 'Responsive website design and development, Service catalogue, Category-wise portfolio showcase, Project detail viewer, Pricing and quotation system, Contact and WhatsApp integration, Light and dark modes, and AI chatbot integration.',
          features: [
            'Responsive website design and development',
            'Service catalogue',
            'Category-wise portfolio showcase',
            'Project detail viewer',
            'Pricing and quotation system',
            'Contact and WhatsApp integration',
            'Light and dark modes',
            'AI chatbot integration'
          ],
          servicesDelivered: [
            'Responsive website design and development',
            'Service catalogue',
            'Category-wise portfolio showcase',
            'Project detail viewer',
            'Pricing and quotation system',
            'Contact and WhatsApp integration',
            'Light and dark modes',
            'AI chatbot integration'
          ]
        };
      }
      return item;
    });
    const cmsIds = new Set(cmsItems.map((i) => i.id));
    const showcaseFallbacks = PORTFOLIO_ITEMS.filter((p) => showcaseIds.has(p.id) && !cmsIds.has(p.id));
    const remainingFallback = PORTFOLIO_ITEMS.filter((p) => !showcaseIds.has(p.id) && !cmsIds.has(p.id));
    const rawSource = cmsItems.length > 0 ? [...showcaseFallbacks, ...cmsItems, ...remainingFallback] : PORTFOLIO_ITEMS;
    return normalizeToUnifiedPortfolio(rawSource);
  }, [activeConfig?.portfolio]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    PORTFOLIO_CATEGORY_LIST.forEach((cat) => {
      counts[cat.id] = 0;
    });
    unifiedItems.forEach((item) => {
      counts[item.categoryId] = (counts[item.categoryId] || 0) + 1;
    });
    return counts;
  }, [unifiedItems]);

  const activeCategoryMeta: PortfolioCategoryMeta = useMemo(
    () =>
      PORTFOLIO_CATEGORY_LIST.find((cat) => cat.id === activeCategoryId) ||
      PORTFOLIO_CATEGORY_LIST[0],
    [activeCategoryId]
  );

  const visibleProjects = useMemo(
    () => unifiedItems.filter((item) => item.categoryId === activeCategoryId),
    [unifiedItems, activeCategoryId]
  );

  const ActiveCategoryIcon = CATEGORY_ICONS[activeCategoryMeta.id] || Monitor;

  const projectsCompletedStat = branding?.projectsCompleted || '80+';
  const totalClientsStat = branding?.satisfiedClients || '100+';
  const categoriesStat = branding?.creativeToolsCount || '30+';

  const handleSelectCategory = (categoryId: string) => {
    setActiveCategoryId(categoryId);
  };

  const handleSidebarKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = (idx + 1) % PORTFOLIO_CATEGORY_LIST.length;
      setActiveCategoryId(PORTFOLIO_CATEGORY_LIST[next].id);
      sidebarRefs.current[next]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = (idx - 1 + PORTFOLIO_CATEGORY_LIST.length) % PORTFOLIO_CATEGORY_LIST.length;
      setActiveCategoryId(PORTFOLIO_CATEGORY_LIST[prev].id);
      sidebarRefs.current[prev]?.focus();
    }
  };

  const handleGetSimilarProject = (category: PortfolioCategoryMeta) => {
    setSelectedProject(null);
    try {
      sessionStorage.setItem('rohitwork_selected_service', category.contactService);
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(
      new CustomEvent('select-service-enquiry', {
        detail: { serviceTitle: category.contactService }
      })
    );
    if (onNavigate) {
      onNavigate('contact');
    } else if (window.history?.pushState) {
      window.history.pushState(null, '', '/contact');
      window.dispatchEvent(new Event('popstate'));
    }
  };

  // Helper to jump from an empty category to a populated category
  const firstPopulatedCategory = useMemo(
    () =>
      PORTFOLIO_CATEGORY_LIST.find((cat) => (categoryCounts[cat.id] || 0) > 0) ||
      PORTFOLIO_CATEGORY_LIST[1],
    [categoryCounts]
  );

  return (
    <div
      className="bg-gradient-to-b from-[#EDF4FF] via-[#F7FAFF] to-[#F4F8FF] dark:from-[#030B1E] dark:via-[#030B1E] dark:to-[#04102E] text-[#071B49] dark:text-[#E2E8F0] min-h-screen transition-colors duration-300"
      id="portfolio-page-root"
    >
      {/* Top Soft Geometric Blue Background Accents */}
      <div className="relative overflow-hidden">
        <div
          className="absolute -top-28 right-[-80px] w-[620px] h-[380px] bg-gradient-to-bl from-[#0866F5]/20 via-[#60A5FA]/12 to-transparent -rotate-12 rounded-3xl blur-2xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="hidden lg:block absolute top-10 right-[6%] w-64 h-44 bg-gradient-to-br from-[#38BDF8]/15 to-[#0866F5]/5 rotate-12 rounded-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-[72px] sm:pt-[78px] pb-12 relative z-10">
          {/* 1. Hero Banner Section */}
          <section className="mb-4 sm:mb-5" aria-labelledby="portfolio-hero-heading">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 lg:gap-8">
              {/* Left Title & Description */}
              <div className="max-w-lg">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/90 dark:bg-[#071B49] border border-[#DCE7F8] dark:border-[#1E3A8A]/50 shadow-xs mb-2.5">
                  <Layers className="w-3.5 h-3.5 text-[#0866F5]" aria-hidden="true" />
                  <span className="text-[11px] font-bold text-[#071B49] dark:text-white tracking-wide">Our Work</span>
                </div>

                <h1
                  id="portfolio-hero-heading"
                  className="text-3xl sm:text-[42px] font-black tracking-tight text-[#071B49] dark:text-white leading-[1.08] mb-2"
                >
                  Our{' '}
                  <span className="relative inline-block text-[#0866F5]">
                    Portfolio
                    <svg
                      className="w-full h-2 text-[#0866F5] mt-0.5"
                      viewBox="0 0 180 10"
                      fill="none"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M2 7.5C45 2.5 110 1.5 178 6.5"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>

                <p className="text-xs sm:text-sm text-[#475569] dark:text-[#94A3B8] leading-relaxed font-medium">
                  Explore our creative work, digital solutions, and real projects built to help businesses grow.
                </p>
              </div>

              {/* Right 3 Compact Statistic Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:min-w-[530px]" id="portfolio-hero-stats">
                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#071B49]/95 backdrop-blur-sm border border-[#DCE7F8] dark:border-[#1E3A8A]/50 shadow-[0_8px_24px_rgba(7,27,73,0.05)]">
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#DBEAFE] dark:border-[#3B82F6]/30 flex items-center justify-center text-[#0866F5] shrink-0">
                    <Briefcase className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-[#071B49] dark:text-white leading-none mb-0.5">
                      {projectsCompletedStat}
                    </div>
                    <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                      Projects Completed
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#071B49]/95 backdrop-blur-sm border border-[#DCE7F8] dark:border-[#1E3A8A]/50 shadow-[0_8px_24px_rgba(7,27,73,0.05)]">
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#DBEAFE] dark:border-[#3B82F6]/30 flex items-center justify-center text-[#0866F5] shrink-0">
                    <Users className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-[#071B49] dark:text-white leading-none mb-0.5">
                      {totalClientsStat}
                    </div>
                    <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                      Clients
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/95 dark:bg-[#071B49]/95 backdrop-blur-sm border border-[#DCE7F8] dark:border-[#1E3A8A]/50 shadow-[0_8px_24px_rgba(7,27,73,0.05)]">
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 border border-[#DBEAFE] dark:border-[#3B82F6]/30 flex items-center justify-center text-[#0866F5] shrink-0">
                    <Trophy className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-[#071B49] dark:text-white leading-none mb-0.5">
                      {categoriesStat}
                    </div>
                    <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] whitespace-nowrap">
                      Business Categories
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* 2. Horizontal 10-Category Cards Strip */}
          <section className="mb-4 sm:mb-5" aria-label="Horizontal Portfolio Categories">
            <div
              className="flex sm:grid sm:grid-cols-5 xl:grid-cols-10 gap-2 overflow-x-auto sm:overflow-visible pb-2 sm:pb-0 snap-x"
              id="portfolio-horizontal-categories"
              role="tablist"
              aria-label="Portfolio categories quick switcher"
            >
              {PORTFOLIO_CATEGORY_LIST.map((cat) => {
                const Icon = CATEGORY_ICONS[cat.id] || Monitor;
                const isActive = cat.id === activeCategoryId;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    title={cat.title}
                    id={`portfolio-top-cat-${cat.id}`}
                    onClick={() => handleSelectCategory(cat.id)}
                    className={`snap-start shrink-0 min-w-[116px] sm:min-w-0 flex flex-col items-center justify-center text-center px-2 py-2 min-h-[68px] rounded-2xl border transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-b from-[#0A6EFF] to-[#0055D4] border-[#0866F5] text-white shadow-[0_8px_20px_rgba(8,102,245,0.28)]'
                        : 'bg-white/95 dark:bg-[#071B49] border-[#E2E8F0] dark:border-[#1E3A8A]/50 text-[#071B49] dark:text-[#E2E8F0] hover:border-[#0866F5]/45 hover:bg-[#F8FBFF] dark:hover:bg-[#0A235C] shadow-xs'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mb-1.5 shrink-0 transition-colors ${
                        isActive ? 'text-white' : 'text-[#0866F5] dark:text-[#60A5FA]'
                      }`}
                      aria-hidden={true}
                    />
                    <span className="text-[10.5px] sm:text-[11px] font-bold leading-[1.2] text-center whitespace-normal break-words">
                      {cat.shortTitle}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3. Main Two-Column Content Area: Left Sticky Sidebar + Right Projects Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
            {/* Desktop Left Sticky Sidebar */}
            <aside
              className="hidden lg:block lg:col-span-3 lg:sticky lg:top-20"
              aria-label="Portfolio Categories"
              id="portfolio-desktop-sidebar"
            >
              <div className="bg-white/95 dark:bg-[#071B49] rounded-2xl border border-[#E2E8F0] dark:border-[#1E3A8A]/50 shadow-[0_10px_28px_rgba(7,27,73,0.05)] p-3.5">
                <div className="flex items-center gap-2.5 px-2.5 pb-3 mb-2 border-b border-[#F1F5F9] dark:border-[#1E3A8A]/40">
                  <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 flex items-center justify-center text-[#0866F5] shrink-0">
                    <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <h2 className="text-sm font-black text-[#071B49] dark:text-white tracking-tight">
                    Portfolio Categories
                  </h2>
                </div>

                <nav
                  className="space-y-1"
                  role="tablist"
                  aria-orientation="vertical"
                  aria-label="Portfolio Categories List"
                >
                  {PORTFOLIO_CATEGORY_LIST.map((cat, idx) => {
                    const Icon = CATEGORY_ICONS[cat.id] || Monitor;
                    const isActive = cat.id === activeCategoryId;
                    const count = categoryCounts[cat.id] || 0;
                    return (
                      <button
                        key={cat.id}
                        ref={(el) => {
                          sidebarRefs.current[idx] = el;
                        }}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        id={`portfolio-side-cat-${cat.id}`}
                        onClick={() => handleSelectCategory(cat.id)}
                        onKeyDown={(e) => handleSidebarKeyDown(e, idx)}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-left text-[12.5px] font-bold transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#0866F5] text-white shadow-sm'
                            : 'text-[#334155] dark:text-[#CBD5E1] hover:bg-[#F1F5FF] dark:hover:bg-[#0B245E] hover:text-[#0866F5] dark:hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-white' : 'text-[#0866F5] dark:text-[#60A5FA]'
                            }`}
                            aria-hidden={true}
                          />
                          <span className="leading-snug whitespace-normal">{cat.title}</span>
                        </span>

                        {isActive ? (
                          <ChevronRight className="w-4 h-4 shrink-0 text-white" aria-hidden="true" />
                        ) : (
                          <span className="text-[11px] font-semibold text-[#94A3B8] shrink-0">
                            {count}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Right Main Category Content Area */}
            <main className="lg:col-span-9 min-w-0" id="portfolio-main-content">
              {/* Category Active Header Row (clean borderless presentation matching reference) */}
              <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-0.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#071B49] border border-[#DCE7F8] dark:border-[#3B82F6]/30 flex items-center justify-center text-[#0866F5] shadow-xs shrink-0">
                    <ActiveCategoryIcon className="w-5 h-5" aria-hidden={true} />
                  </div>
                  <div>
                    <h2
                      className="text-lg sm:text-xl font-black text-[#071B49] dark:text-white leading-tight"
                      id="portfolio-active-category-title"
                    >
                      {activeCategoryMeta.title}
                    </h2>
                    <p
                      className="text-xs sm:text-[13px] text-[#475569] dark:text-[#94A3B8] font-medium mt-0.5"
                      id="portfolio-active-category-desc"
                    >
                      {activeCategoryMeta.description}
                    </p>
                  </div>
                </div>

                <span
                  className="self-start sm:self-center inline-flex items-center px-3.5 py-1.5 rounded-full bg-white dark:bg-[#071B49] border border-[#DCE7F8] dark:border-[#3B82F6]/30 text-[#071B49] dark:text-[#93C5FD] text-xs font-extrabold whitespace-nowrap shadow-xs shrink-0"
                  id="portfolio-active-category-count"
                >
                  Projects: {visibleProjects.length}
                </span>
              </div>

              {/* Project Cards Grid OR Honest Empty State */}
              {visibleProjects.length > 0 ? (
                <div
                  className="grid grid-cols-1 md:grid-cols-2 gap-5"
                  id="portfolio-projects-grid"
                >
                  {visibleProjects.map((item) => (
                    <ProjectCard
                      key={item.id}
                      item={item}
                      mode={activeCategoryMeta.mode}
                      categoryTitle={activeCategoryMeta.title}
                      onOpenDetail={setSelectedProject}
                    />
                  ))}
                  {visibleProjects.length === 1 && (
                    <div
                      className="rounded-[20px] border border-dashed border-[#CBD5E1] dark:border-[#1E3A8A]/70 bg-white/75 dark:bg-[#071B49]/60 p-6 flex flex-col items-center justify-center text-center min-h-[280px]"
                      id="portfolio-commission-slot"
                    >
                      <div className="w-12 h-12 rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 text-[#0866F5] flex items-center justify-center mb-3.5">
                        <FolderOpen className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <h3 className="text-base font-extrabold text-[#071B49] dark:text-white mb-1.5">
                        Need a {activeCategoryMeta.shortTitle} Project?
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-[#94A3B8] max-w-xs leading-relaxed mb-5">
                        Additional approved client case studies are added once finalized. Start a project brief tailored to your brand goals.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleGetSimilarProject(activeCategoryMeta)}
                        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0866F5] hover:bg-[#155EEF] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                      >
                        <span>Start a {activeCategoryMeta.shortTitle} Project</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="bg-white dark:bg-[#071B49] rounded-2xl border border-dashed border-[#CBD5E1] dark:border-[#1E3A8A]/70 p-8 sm:p-12 text-center shadow-xs"
                  id="portfolio-empty-state"
                >
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 text-[#0866F5] flex items-center justify-center mb-4">
                    <FolderOpen className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#071B49] dark:text-white mb-2">
                    No Published Case Studies Yet in {activeCategoryMeta.title}
                  </h3>
                  <p className="text-sm text-[#475569] dark:text-[#94A3B8] max-w-lg mx-auto mb-6 leading-relaxed">
                    We only publish verified client work and approved project assets here. Need a custom{' '}
                    {activeCategoryMeta.shortTitle.toLowerCase()} solution? Reach out to discuss your requirements or browse our published creative work.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleGetSimilarProject(activeCategoryMeta)}
                      id="portfolio-empty-start-project-btn"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0866F5] hover:bg-[#155EEF] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors cursor-pointer"
                    >
                      <span>Start a {activeCategoryMeta.shortTitle} Project</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSelectCategory(firstPopulatedCategory.id)}
                      id="portfolio-empty-browse-verified-btn"
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F8FBFF] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/60 text-[#071B49] dark:text-white hover:border-[#0866F5] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
                    >
                      <span>Explore {firstPopulatedCategory.shortTitle} ({categoryCounts[firstPopulatedCategory.id] || 0})</span>
                    </button>
                  </div>
                </div>
              )}
            </main>
          </div>
        </div>
      </div>

      {/* Project Detail Viewer Modal */}
      <ProjectDetailModal
        item={selectedProject}
        categoryMeta={activeCategoryMeta}
        onClose={() => setSelectedProject(null)}
        onGetSimilarProject={handleGetSimilarProject}
      />
    </div>
  );
}
