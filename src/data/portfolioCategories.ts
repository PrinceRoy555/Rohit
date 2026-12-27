import { Project, ProjectResultMetric } from '../types';

export type PortfolioPresentationMode =
  | 'website'
  | 'graphic'
  | 'branding'
  | 'social'
  | 'video'
  | 'motion'
  | 'print'
  | 'marketing'
  | 'solutions'
  | 'technical';

export interface PortfolioCategoryMeta {
  id: string;
  title: string;
  shortTitle: string;
  description: string;
  mode: PortfolioPresentationMode;
  contactService: string;
}

export const PORTFOLIO_CATEGORY_LIST: PortfolioCategoryMeta[] = [
  {
    id: 'website-development',
    title: 'Website Design & Development',
    shortTitle: 'Website Development',
    description: 'Custom, responsive and performance-focused websites designed to support business growth.',
    mode: 'website',
    contactService: 'Website Design & Development'
  },
  {
    id: 'graphic-design',
    title: 'Graphic Design',
    shortTitle: 'Graphic Design',
    description: 'Commercial visuals, YouTube thumbnails, promotional posters, and marketing layouts crafted for clarity.',
    mode: 'graphic',
    contactService: 'Graphic Design'
  },
  {
    id: 'logo-brand-identity',
    title: 'Logo & Brand Identity',
    shortTitle: 'Logo & Brand Identity',
    description: 'Memorable logo marks, color systems, typography standards, and complete visual brand guidelines.',
    mode: 'branding',
    contactService: 'Brand Identity Design'
  },
  {
    id: 'social-media-design',
    title: 'Social Media Design',
    shortTitle: 'Social Media Design',
    description: 'High-engagement Instagram carousels, feed posts, banners, and cohesive social campaign creatives.',
    mode: 'social',
    contactService: 'Social Media Campaign'
  },
  {
    id: 'video-editing',
    title: 'Video Editing',
    shortTitle: 'Video Editing',
    description: 'High-retention promotional edits, social reels, pacing optimization, sound design, and color grading.',
    mode: 'video',
    contactService: 'Video Editing & Motion Graphics'
  },
  {
    id: 'motion-graphics',
    title: 'Motion Graphics',
    shortTitle: 'Motion Graphics',
    description: 'Kinetic typography, logo animations, explainer visuals, and smooth After Effects transitions.',
    mode: 'motion',
    contactService: 'Video Editing & Motion Graphics'
  },
  {
    id: 'print-packaging-design',
    title: 'Print & Packaging Design',
    shortTitle: 'Print & Packaging',
    description: 'Print-ready brochures, exhibition collateral, custom product labels, and retail box packaging.',
    mode: 'print',
    contactService: 'Packaging & Label Design'
  },
  {
    id: 'social-media-marketing',
    title: 'Social Media Marketing',
    shortTitle: 'Social Media Marketing',
    description: 'Campaign ad creatives, digital promotion assets, and social growth creative strategy.',
    mode: 'marketing',
    contactService: 'Digital Marketing & Growth'
  },
  {
    id: 'business-digital-solutions',
    title: 'Business & Digital Solutions',
    shortTitle: 'Business & Digital Solutions',
    description: 'Custom web applications, digital workflows, client portals, and practical business automation.',
    mode: 'solutions',
    contactService: 'Website Design & Development'
  },
  {
    id: 'it-technical-support',
    title: 'IT & Technical Support',
    shortTitle: 'IT & Technical Support',
    description: 'Domain & hosting setup, website troubleshooting, workspace optimization, and technical assistance.',
    mode: 'technical',
    contactService: 'Full Creative Retainer'
  }
];

export const DEFAULT_PORTFOLIO_CATEGORY_ID = 'website-development';

export interface UnifiedPortfolioItem {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  categoryId: string;
  image: string;
  fallbackImage?: string;
  mobileImage?: string;
  gallery: string[];
  description: string;
  overview: string;
  requirements?: string;
  solution?: string;
  servicesDelivered: string[];
  deliverables?: string;
  tools: string[];
  client: string;
  clientIndustry?: string;
  clientLogo?: string;
  isRealClientProject: boolean;
  isShowcasePoster: boolean;
  date: string;
  liveUrl?: string;
  portfolioLink?: string;
  videoUrl?: string;
  results: ProjectResultMetric[];
  brandColors?: string[];
  typography?: string[];
  isFeatured?: boolean;
}

/**
 * Safely maps legacy portfolio category labels (e.g. 'Branding', 'Packaging', 'Marketing Design')
 * and new 10-category labels into one of the 10 standardized category IDs.
 */
export function mapCategoryToId(rawCategory?: string, rawFilterCategory?: string, title?: string): string {
  const catText = `${rawFilterCategory || ''} ${rawCategory || ''}`.trim().toLowerCase();
  const titleLower = (title || '').trim().toLowerCase();
  const combined = catText || titleLower;
  if (!combined) return 'graphic-design';

  if (
    catText.includes('website') ||
    catText.includes('web design') ||
    catText.includes('web dev') ||
    catText.includes('ui/ux') ||
    titleLower.includes('creative portfolio ui/ux') ||
    titleLower.includes('ui/ux design system')
  ) {
    return 'website-development';
  }
  if (combined.includes('business') || combined.includes('digital solution') || combined.includes('automation')) {
    return 'business-digital-solutions';
  }
  if ((combined.includes('it') && combined.includes('support')) || combined.includes('technical')) {
    return 'it-technical-support';
  }
  if (combined.includes('brand') || combined.includes('logo') || combined.includes('identity')) {
    return 'logo-brand-identity';
  }
  if (combined.includes('social media marketing') || combined.includes('marketing')) {
    return 'social-media-marketing';
  }
  if (combined.includes('social')) {
    return 'social-media-design';
  }
  if (/\bmotion\b/.test(combined)) {
    return 'motion-graphics';
  }
  if (/\bvideo\b/.test(combined)) {
    return 'video-editing';
  }
  if (combined.includes('packag') || combined.includes('print')) {
    return 'print-packaging-design';
  }
  if (combined.includes('graphic') || combined.includes('thumbnail')) {
    return 'graphic-design';
  }
  return 'graphic-design';
}

function normalizeImageAsset(src?: string): string {
  if (!src) return '/images/creative-portfolio-cover.jpg';
  if (src === '/images/portfolio/thumbnail-design.png') return '/images/portfolio/thumbnail-design.webp';
  if (src === '/images/youtube-thumbnail-portfolio.png') return '/images/youtube-thumbnail-portfolio.webp';
  return src;
}

/**
 * Checks whether an external URL is a live website/application preview rather than a gallery link.
 */
function resolveLiveWebsiteUrl(project: Partial<Project>): string | undefined {
  const candidate = project.liveUrl || project.externalLink;
  if (!candidate) return undefined;
  const lower = candidate.toLowerCase();
  if (lower.includes('behance.net') || lower.includes('dribbble.com')) return undefined;
  return candidate;
}

export function normalizeToUnifiedPortfolio(items: Partial<Project>[]): UnifiedPortfolioItem[] {
  return items.map((raw, idx) => {
    const id = raw.id || `proj-${idx + 1}`;
    const primaryImage = normalizeImageAsset(raw.image);
    const categoryId = mapCategoryToId(raw.category, raw.filterCategory, raw.title);
    const categoryMeta =
      PORTFOLIO_CATEGORY_LIST.find((c) => c.id === categoryId) || PORTFOLIO_CATEGORY_LIST[1];

    const gallerySet = new Set<string>([primaryImage]);
    if (Array.isArray(raw.gallery)) {
      raw.gallery.filter(Boolean).forEach((g) => gallerySet.add(normalizeImageAsset(g)));
    }

    const clientName = raw.client && !/unicivix/i.test(raw.client) ? raw.client : 'RohitWork';
    const servicesDelivered =
      Array.isArray(raw.servicesDelivered) && raw.servicesDelivered.length > 0
        ? raw.servicesDelivered
        : Array.isArray(raw.features) && raw.features.length > 0
        ? raw.features
        : [];

    const clientLower = clientName.toLowerCase();
    const isVerifiedRealClient =
      Boolean(raw.isRealClientProject) ||
      clientLower.includes('hodu academy') ||
      clientLower.includes('cbt industrial');

    const inferredLiveUrl =
      resolveLiveWebsiteUrl(raw) ||
      (categoryId === 'website-development' && clientLower.includes('rohitwork')
        ? 'https://www.rohitwork.in'
        : undefined);

    return {
      id,
      title: raw.title || 'Untitled Project',
      subtitle: raw.subtitle || raw.description || '',
      categoryLabel: categoryId === 'website-development' ? 'Website Development' : (raw.category || categoryMeta.shortTitle),
      categoryId,
      image: primaryImage,
      fallbackImage: raw.fallbackImage,
      mobileImage: raw.mobileImage ? normalizeImageAsset(raw.mobileImage) : undefined,
      gallery: Array.from(gallerySet),
      description: raw.subtitle || raw.description || '',
      overview: raw.description || raw.details || raw.subtitle || '',
      requirements: raw.requirements,
      solution: raw.solution || raw.details,
      servicesDelivered,
      deliverables: raw.deliverables,
      tools: Array.isArray(raw.tools) ? raw.tools : [],
      client: clientName,
      clientIndustry: raw.clientIndustry,
      clientLogo: raw.clientLogo,
      isRealClientProject: isVerifiedRealClient,
      isShowcasePoster: Boolean(raw.isShowcasePoster),
      date: raw.date || raw.year || '',
      liveUrl: inferredLiveUrl,
      portfolioLink: raw.link,
      videoUrl: raw.videoUrl,
      results: Array.isArray(raw.results) ? raw.results : [],
      brandColors: Array.isArray(raw.brandColors) ? raw.brandColors : undefined,
      typography: Array.isArray(raw.typography) ? raw.typography : undefined,
      isFeatured: raw.isFeatured
    };
  });
}
