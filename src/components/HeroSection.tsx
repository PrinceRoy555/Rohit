import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion, type Variants } from 'motion/react';
import { 
  ArrowRight, 
  Play, 
  MessageCircle, 
  Phone, 
  Mail, 
  Award, 
  Users, 
  Smile, 
  Handshake 
} from 'lucide-react';
import { WHATSAPP_BUSINESS_URL, contactConfig, ROHIT_PROFILE_IMAGE_URL, getAuthoritativeProfileImage } from '../data';
import { useSiteConfig } from '../context/SiteConfigContext';
import { useTheme } from '../context/ThemeContext';

/**
 * Custom hook to count up from 0 to target over durationMs using easeOutCubic.
 * Runs only once when triggered by IntersectionObserver.
 */
function useCountUp(target: number, durationMs: number = 2000, trigger: boolean = false, shouldReduceMotion: boolean = false): number {
  const [count, setCount] = useState<number>(shouldReduceMotion ? target : 0);

  useEffect(() => {
    if (shouldReduceMotion) {
      setCount(target);
      return;
    }
    if (!trigger) return;

    let startTimestamp: number | null = null;
    let animId: number;

    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const elapsed = timestamp - startTimestamp;
      const progress = Math.min(elapsed / durationMs, 1);

      // easeOutCubic easing formula: 1 - Math.pow(1 - progress, 3)
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(easeProgress * target));

      if (progress < 1) {
        animId = requestAnimationFrame(step);
      } else {
        setCount(target);
      }
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [trigger, target, durationMs, shouldReduceMotion]);

  return count;
}

export default function HeroSection({ onNavigate }: { onNavigate?: (routeId: string) => void }) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const { activeConfig } = useSiteConfig();
  const hero = activeConfig?.sections?.hero;
  const branding = activeConfig?.branding;

  const location = hero?.location || branding?.location || 'Jaipur & Across India';

  const rawSubtitle = hero?.subtitle;
  const isPlaceholderSubtitle = !rawSubtitle || rawSubtitle.trim().toLowerCase() === 'main introduction banner on homepage';
  const description = (!isPlaceholderSubtitle && rawSubtitle)
    ? rawSubtitle
    : (branding?.bio || "Professional Graphic Designer, Video Editor, Website Developer and Digital Marketing Professional based in Jaipur, India. Dedicated to helping businesses build memorable visual brands with clarity and craft.");

  const primaryCtaText = hero?.ctaPrimaryText || 'Start a Project';
  const secondaryCtaText = hero?.ctaSecondaryText || 'Explore Portfolio';

  const portrait = getAuthoritativeProfileImage(branding?.avatarImage);
  const cutoutImage = '/images/rohit-cutout.webp';

  // Verified CMS statistics
  const yearsExperience = branding?.yearsExperience ? parseInt(branding.yearsExperience, 10) || 4 : 4;
  const projectsCompleted = branding?.projectsCompleted ? parseInt(branding.projectsCompleted, 10) || 80 : 80;
  const totalClients = branding?.satisfiedClients ? parseInt(branding.satisfiedClients, 10) || 100 : 100;

  const shouldReduceMotion = useReducedMotion();

  // Stats bar viewport observer & count-up states
  const statsRef = useRef<HTMLDivElement>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState<boolean>(false);

  useEffect(() => {
    if (shouldReduceMotion) {
      setHasEnteredViewport(true);
      return;
    }

    const node = statsRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasEnteredViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setHasEnteredViewport(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [shouldReduceMotion]);

  // Eased count-up for statistics numbers (0 -> target over 2s with easeOutCubic)
  const countProjects = useCountUp(projectsCompleted, 650, hasEnteredViewport, !!shouldReduceMotion);
  const countYears = useCountUp(yearsExperience, 650, hasEnteredViewport, !!shouldReduceMotion);
  const countSatisfaction = useCountUp(98, 650, hasEnteredViewport, !!shouldReduceMotion);
  const countClients = useCountUp(totalClients, 650, hasEnteredViewport, !!shouldReduceMotion);

  // Framer Motion animation variants for Entrance & Stagger
  const statsCardVariants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 40,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.01 : 0.46,
        ease: 'easeOut',
        staggerChildren: shouldReduceMotion ? 0 : 0.05,
        delayChildren: shouldReduceMotion ? 0 : 0.1,
      },
    },
  };

  const statItemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: shouldReduceMotion ? 0.01 : 0.36,
        ease: 'easeOut',
      },
    },
  };


  const scrollToContact = () => {
    const element = document.getElementById('contact');
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
    }
  };

  const scrollToPortfolio = () => {
    if (onNavigate) onNavigate('portfolio');
    else window.location.assign('/portfolio');
  };

  const handlePrimaryCta = () => {
    if (hero?.ctaPrimaryLink && hero.ctaPrimaryLink !== '#contact') {
      if (hero.ctaPrimaryLink.startsWith('http') || hero.ctaPrimaryLink.startsWith('mailto:') || hero.ctaPrimaryLink.startsWith('tel:')) {
        window.open(hero.ctaPrimaryLink, '_blank', 'noopener,noreferrer');
        return;
      }
      if (hero.ctaPrimaryLink.startsWith('#')) {
        const id = hero.ctaPrimaryLink.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
    }
    scrollToContact();
  };

  const handleSecondaryCta = () => {
    if (hero?.ctaSecondaryLink && hero.ctaSecondaryLink !== '#portfolio') {
      if (hero.ctaSecondaryLink.startsWith('http')) {
        window.open(hero.ctaSecondaryLink, '_blank', 'noopener,noreferrer');
        return;
      }
      if (hero.ctaSecondaryLink.startsWith('#')) {
        const id = hero.ctaSecondaryLink.replace('#', '');
        const el = document.getElementById(id);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
          return;
        }
      }
    }
    scrollToPortfolio();
  };

  if (hero && hero.isVisible === false) return null;

  return (
    <section
      id="home"
      className="relative w-full pt-4 sm:pt-6 lg:pt-8 pb-10 sm:pb-14 transition-colors duration-300 bg-[#F7F9FF] dark:bg-[#030B1E]"
    >
      {/* Background Soft Organic Lights & Grid */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden" aria-hidden="true">
        {/* Soft radial ambient lights */}
        <div className="absolute -top-24 -left-24 w-[500px] h-[500px] rounded-full bg-[#0866F5]/[0.05] dark:bg-[#0866F5]/[0.10] blur-[140px]" />
        <div className="absolute top-1/4 -right-24 w-[550px] h-[550px] rounded-full bg-[#0866F5]/[0.08] dark:bg-[#0866F5]/[0.15] blur-[150px]" />
        <div className="absolute bottom-0 left-1/4 w-[450px] h-[450px] rounded-full bg-[#155EEF]/[0.04] dark:bg-[#155EEF]/[0.08] blur-[130px]" />

        {/* Dynamic sweeping blue organic curves in background */}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-35 dark:opacity-15"
          viewBox="0 0 1600 900"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M -100,180 C 350,120 680,440 1120,240 C 1380,120 1520,200 1750,150 L 1750,950 L -100,950 Z"
            fill="url(#hero-soft-grad-1)"
          />
          <defs>
            <linearGradient id="hero-soft-grad-1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#0866F5" stopOpacity="0.08" />
              <stop offset="50%" stopColor="#155EEF" stopOpacity="0.04" />
              <stop offset="100%" stopColor="#071B49" stopOpacity="0.10" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 w-full box-border relative z-10">
        
        {/* TWO-COLUMN HERO LAYOUT: Left 52%, Right 48%, Vertically Centered */}
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-10 xl:gap-14 w-full">
          
          {/* =========================================================================
              LEFT COLUMN (52% width on desktop): Clean Typography & CTAs
             ========================================================================= */}
          <div className="w-full lg:w-[52%] flex flex-col items-start text-left" id="hero-left-content">
            
            {/* Small Availability Badge: Available for Freelance Projects · Jaipur & Across India */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 1, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="inline-flex items-center gap-2 sm:gap-2.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#071B49] border border-[#DCE7F8] dark:border-[#1E3A8A]/50 mb-4 sm:mb-5 shadow-[0_2px_10px_rgba(7,27,73,0.04)]"
              id="hero-availability-status"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
              </span>
              <span className="font-bold text-xs sm:text-sm text-[#071B49] dark:text-white tracking-tight">
                Available for Freelance Projects
              </span>
              <span className="text-xs text-[#94A3B8] font-bold">·</span>
              <span className="text-xs sm:text-sm font-semibold text-[#0866F5] dark:text-[#60A5FA]">
                {location}
              </span>
            </motion.div>

            {/* Main Primary Heading: Rohit Verma. (Large, prominent, one line on desktop) */}
            <motion.h1
              initial={shouldReduceMotion ? false : { opacity: 1, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="text-4xl min-[400px]:text-5xl sm:text-6xl md:text-7xl lg:text-[68px] xl:text-[80px] font-black text-[#071B49] dark:text-white tracking-tight leading-[1.02] mb-3 select-none lg:whitespace-nowrap"
              id="hero-name"
            >
              Rohit <span className="text-[#0866F5]">Verma.</span>
            </motion.h1>

            {/* Subtitle with Hand-drawn Underline Swoop: Creative Design for Modern Brands. */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 1, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.14 }}
              className="relative inline-block mb-4 sm:mb-5"
              id="hero-subtitle-container"
            >
              <h2 className="text-xl min-[400px]:text-2xl sm:text-3xl lg:text-[34px] xl:text-[38px] font-extrabold text-[#071B49] dark:text-white tracking-tight leading-tight">
                Creative Design for{' '}
                <span className="text-[#0866F5] relative inline-block">
                  Modern
                  {/* Hand-drawn blue underline swoop beneath 'Modern' */}
                  <svg
                    className="absolute -bottom-1.5 sm:-bottom-2 left-0 w-full h-2.5 sm:h-3 text-[#0866F5] overflow-visible pointer-events-none"
                    viewBox="0 0 100 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M2 9C26 3 70 2 98 8"
                      stroke="#0866F5"
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>{' '}
                Brands.
              </h2>
            </motion.div>

            {/* Description Paragraph */}
            <motion.p
              initial={shouldReduceMotion ? false : { opacity: 1, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 }}
              className="text-[#53627C] dark:text-[#94A3B8] text-sm sm:text-base lg:text-[17px] leading-relaxed mb-6 sm:mb-7 max-w-xl font-normal"
              id="hero-description"
            >
              {description}
            </motion.p>

            {/* CTA Buttons Group (Side by side) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 1, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.22 }}
              className="flex flex-wrap items-center gap-3 sm:gap-4 w-full max-w-xl mb-5 sm:mb-6"
              id="hero-primary-actions"
            >
              {/* Primary Royal Blue Button: Start a Project -> */}
              <button
                type="button"
                onClick={handlePrimaryCta}
                className="group inline-flex items-center justify-center gap-2 bg-[#0866F5] hover:bg-[#155EEF] text-white font-bold px-6 sm:px-7 py-3 sm:py-3.5 rounded-full shadow-[0_10px_25px_rgba(8,102,245,0.35)] hover:shadow-[0_12px_28px_rgba(8,102,245,0.48)] active:scale-[0.98] transition-all cursor-pointer text-xs sm:text-sm min-h-[44px] whitespace-nowrap"
                id="hero-cta-hire"
                aria-label={`${primaryCtaText} - Contact Rohit Verma`}
              >
                <span className="text-white font-bold tracking-wide">{primaryCtaText}</span>
                <ArrowRight className="w-4 h-4 text-white stroke-[2.5] shrink-0 group-hover:translate-x-1 transition-transform" />
              </button>

              {/* Secondary Clean Button: Play Explore Portfolio */}
              <button
                type="button"
                onClick={handleSecondaryCta}
                className="group inline-flex items-center justify-center gap-2.5 bg-white dark:bg-[#071B49] hover:bg-[#F8FAFC] dark:hover:bg-[#0A2566] text-[#071B49] dark:text-white border border-[#DCE7F8] dark:border-[#1E3A8A]/50 font-bold px-5 sm:px-6 py-3 sm:py-3.5 rounded-full shadow-[0_2px_10px_rgba(7,27,73,0.04)] hover:shadow-md hover:border-[#0866F5]/40 active:scale-[0.98] transition-all cursor-pointer text-xs sm:text-sm min-h-[44px] whitespace-nowrap"
                id="hero-cta-work"
                aria-label={`${secondaryCtaText} - View Projects`}
              >
                <div className="w-5 h-5 rounded-full bg-[#071B49] dark:bg-white flex items-center justify-center text-white dark:text-[#071B49] shrink-0 shadow-xs">
                  <Play className="w-2 h-2 fill-current ml-0.5" />
                </div>
                <span className="font-bold tracking-wide">{secondaryCtaText}</span>
              </button>
            </motion.div>

            {/* Clean Horizontal Contact Details Row (In one aligned row) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 1, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.26 }}
              className="inline-flex flex-wrap sm:flex-nowrap items-center gap-3 sm:gap-4 px-4 sm:px-5 py-2.5 rounded-full bg-white dark:bg-[#071B49] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 shadow-[0_4px_16px_rgba(7,27,73,0.04)] text-xs sm:text-sm font-semibold text-[#1E293B] dark:text-[#E2E8F0]"
              id="hero-contact-row"
            >
              <a
                href={WHATSAPP_BUSINESS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#0866F5] transition-colors whitespace-nowrap"
                id="hero-contact-whatsapp"
              >
                <MessageCircle className="w-4 h-4 text-[#25D366] fill-[#25D366]/20 shrink-0" />
                <span>WhatsApp</span>
              </a>
              <span className="text-[#CBD5E1] dark:text-[#334155]">•</span>
              <a
                href={contactConfig.emailHref}
                className="inline-flex items-center gap-1.5 hover:text-[#0866F5] transition-colors whitespace-nowrap truncate max-w-[200px] sm:max-w-none"
                id="hero-contact-email"
              >
                <Mail className="w-4 h-4 text-[#0866F5] shrink-0" />
                <span>{contactConfig.emailDisplay}</span>
              </a>
              <span className="text-[#CBD5E1] dark:text-[#334155]">•</span>
              <a
                href={contactConfig.phoneHref}
                className="inline-flex items-center gap-1.5 hover:text-[#0866F5] transition-colors whitespace-nowrap"
                id="hero-contact-phone"
              >
                <Phone className="w-4 h-4 text-[#0866F5] shrink-0" />
                <span>{contactConfig.phoneDisplay}</span>
              </a>
            </motion.div>

          </div>

          {/* =========================================================================
              RIGHT COLUMN (48% width on desktop): Prominent Portrait & Floating Cards
             ========================================================================= */}
          <div 
            className="w-full lg:w-[48%] relative flex items-end justify-center my-4 lg:my-0"
            id="hero-right-content"
          >
            {/* 3. The Organic Blue Abstract Shape (Layered behind portrait) */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[1]">
              <svg
                className="w-[360px] sm:w-[460px] md:w-[520px] lg:w-[540px] xl:w-[580px] h-[360px] sm:h-[460px] md:h-[520px] lg:h-[540px] xl:h-[580px] overflow-visible"
                viewBox="0 0 500 500"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <linearGradient id="hero-blob-grad" x1="15%" y1="10%" x2="85%" y2="90%">
                    <stop offset="0%" stopColor="#0866F5" />
                    <stop offset="50%" stopColor="#155EEF" />
                    <stop offset="100%" stopColor="#071B49" />
                  </linearGradient>
                  <radialGradient id="hero-blob-glow" cx="50%" cy="40%" r="50%">
                    <stop offset="0%" stopColor="#0866F5" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#0866F5" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="250" cy="250" r="230" fill="url(#hero-blob-glow)" />
                <path
                  d="M410 290C450 370 380 460 300 480C210 500 130 460 80 390C30 320 20 220 70 140C120 70 220 50 300 70C390 100 450 160 440 240C430 300 400 240 410 290Z"
                  fill="url(#hero-blob-grad)"
                />
              </svg>
            </div>

            {/* 4. Rohit's Complete Original Portrait (No bottom cropping, full waist/belt visible) */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 1, scale: 0.985 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="relative z-10 w-full max-w-[320px] sm:max-w-[390px] md:max-w-[440px] lg:max-w-[480px] xl:max-w-[520px] flex items-end justify-center pointer-events-none select-none"
              id="hero-portrait-container"
            >
              <img
                src={cutoutImage}
                alt="Rohit Verma – Graphic Designer and Video Editor in Jaipur"
                width="617"
                height="1024"
                fetchPriority="high"
                className="w-full h-auto block drop-shadow-[0_20px_35px_rgba(7,27,73,0.28)]"
                style={{
                  objectFit: 'contain',
                  objectPosition: 'center bottom',
                  maxHeight: 'none',
                  height: 'auto',
                  display: 'block'
                }}
                onError={(e) => {
                  if (!e.currentTarget.dataset.fallbackApplied) {
                      e.currentTarget.dataset.fallbackApplied = 'true';
                      e.currentTarget.src = portrait;
                    }
                }}
              />
            </motion.div>

            {/* 8. Subtle Jaipur Palace Heritage Silhouette (Bottom-Right Corner) */}
            <div className="absolute -bottom-8 -right-6 w-40 sm:w-48 pointer-events-none opacity-40 dark:opacity-20 z-[2]" aria-hidden="true">
              <img
                src="/images/jaipur-palace.png"
                alt="Jaipur Heritage Architecture Silhouette"
                width="204"
                height="130"
                className="w-full h-auto object-contain filter grayscale contrast-125"
              />
            </div>

          </div>

        </div>

        {/* =========================================================================
            STATISTICS SECTION: Large White Rounded Horizontal Card (4 Equal Columns)
            With Entrance, Stagger, Count-Up, Floating Icons, Hover Lift, Dividers, Shimmer & Pulse
           ========================================================================= */}
        <motion.div
          ref={statsRef}
          initial="hidden"
          animate={hasEnteredViewport ? 'visible' : 'hidden'}
          variants={statsCardVariants}
          className="relative z-20 -mt-14 sm:-mt-18 lg:-mt-24 w-full rounded-2xl sm:rounded-3xl bg-white dark:bg-[#071B49] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 shadow-[0_12px_35px_rgba(7,27,73,0.06)] dark:shadow-[0_20px_50px_rgba(3,11,30,0.6)] p-5 sm:p-6 lg:p-7 overflow-hidden"
          id="hero-stats-card"
        >
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 relative z-10">
            
            {/* Stat 1: 100+ Projects Completed */}
            <motion.div
              variants={statItemVariants}
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="group relative flex items-center gap-3.5 sm:gap-4 px-2 sm:px-4 py-2 sm:py-2.5 rounded-2xl transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(8,102,245,0.12)] dark:hover:shadow-[0_8px_24px_rgba(8,102,245,0.25)] hover:bg-[#F7F9FF]/60 dark:hover:bg-[#0866F5]/5 cursor-default"
            >
              {/* 4. Icon: subtle floating animation + scale & rotate on hover */}
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EAF2FF] dark:bg-[#0866F5]/20 flex items-center justify-center text-[#0866F5] shrink-0 shadow-inner cursor-pointer"
              >
                <Award className="w-5 h-5 sm:w-6 sm:h-6 text-[#0866F5]" />
              </motion.div>
              <div>
                {/* 3. Count-up: 0 -> 80+ over 2s with easeOutCubic */}
                <div className="text-2xl sm:text-3xl lg:text-[32px] font-black text-[#071B49] dark:text-white leading-none tracking-tight">
                  {countProjects}+
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Completed Projects
                </div>
              </div>

              {/* 6. Divider: Desktop vertical line animating scaleY 0 -> 1 from top to bottom */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={hasEnteredViewport ? { scaleY: 1 } : { scaleY: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.95,
                  delay: shouldReduceMotion ? 0 : 0.35,
                  ease: 'easeOut',
                }}
                style={{ originY: 0 }}
                className="hidden md:block absolute right-0 top-3 bottom-3 w-[1px] bg-[#E2E8F0] dark:bg-[#1E3A8A]/40 pointer-events-none"
                aria-hidden="true"
              />
              {/* Mobile column divider */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={hasEnteredViewport ? { scaleY: 1 } : { scaleY: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.95,
                  delay: shouldReduceMotion ? 0 : 0.35,
                  ease: 'easeOut',
                }}
                style={{ originY: 0 }}
                className="md:hidden block absolute right-0 top-3 bottom-3 w-[1px] bg-[#E2E8F0] dark:bg-[#1E3A8A]/40 pointer-events-none"
                aria-hidden="true"
              />
            </motion.div>

            {/* Stat 2: 4 Years Professional Experience */}
            <motion.div
              variants={statItemVariants}
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="group relative flex items-center gap-3.5 sm:gap-4 px-2 sm:px-4 py-2 sm:py-2.5 rounded-2xl transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(8,102,245,0.12)] dark:hover:shadow-[0_8px_24px_rgba(8,102,245,0.25)] hover:bg-[#F7F9FF]/60 dark:hover:bg-[#0866F5]/5 cursor-default"
            >
              {/* 4. Icon: subtle floating animation + scale & rotate on hover */}
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EAF2FF] dark:bg-[#0866F5]/20 flex items-center justify-center text-[#0866F5] shrink-0 shadow-inner cursor-pointer"
              >
                <Users className="w-5 h-5 sm:w-6 sm:h-6 text-[#0866F5]" />
              </motion.div>
              <div>
                {/* 3. Count-up: 0 -> 4 Years over 2s with easeOutCubic */}
                <div className="text-2xl sm:text-3xl lg:text-[32px] font-black text-[#071B49] dark:text-white leading-none tracking-tight">
                  {countYears} Years
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Professional Experience
                </div>
              </div>

              {/* 6. Divider: Desktop vertical line animating scaleY 0 -> 1 from top to bottom */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={hasEnteredViewport ? { scaleY: 1 } : { scaleY: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.95,
                  delay: shouldReduceMotion ? 0 : 0.45,
                  ease: 'easeOut',
                }}
                style={{ originY: 0 }}
                className="hidden md:block absolute right-0 top-3 bottom-3 w-[1px] bg-[#E2E8F0] dark:bg-[#1E3A8A]/40 pointer-events-none"
                aria-hidden="true"
              />
            </motion.div>

            {/* Stat 3: 98% Client Satisfaction */}
            <motion.div
              variants={statItemVariants}
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="group relative flex items-center gap-3.5 sm:gap-4 px-2 sm:px-4 py-2 sm:py-2.5 rounded-2xl transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(8,102,245,0.12)] dark:hover:shadow-[0_8px_24px_rgba(8,102,245,0.25)] hover:bg-[#F7F9FF]/60 dark:hover:bg-[#0866F5]/5 cursor-default"
            >
              {/* 4. Icon: subtle floating animation + scale & rotate on hover */}
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EAF2FF] dark:bg-[#0866F5]/20 flex items-center justify-center text-[#0866F5] shrink-0 shadow-inner cursor-pointer"
              >
                <Smile className="w-5 h-5 sm:w-6 sm:h-6 text-[#0866F5]" />
              </motion.div>
              <div>
                {/* 3. Count-up: 0 -> 98% over 2s with easeOutCubic */}
                <div className="text-2xl sm:text-3xl lg:text-[32px] font-black text-[#071B49] dark:text-white leading-none tracking-tight">
                  {countSatisfaction}%
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Client Satisfaction
                </div>
              </div>

              {/* 6. Divider: Desktop vertical line animating scaleY 0 -> 1 from top to bottom */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={hasEnteredViewport ? { scaleY: 1 } : { scaleY: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.95,
                  delay: shouldReduceMotion ? 0 : 0.55,
                  ease: 'easeOut',
                }}
                style={{ originY: 0 }}
                className="hidden md:block absolute right-0 top-3 bottom-3 w-[1px] bg-[#E2E8F0] dark:bg-[#1E3A8A]/40 pointer-events-none"
                aria-hidden="true"
              />
              {/* Mobile column divider */}
              <motion.div
                initial={{ scaleY: 0 }}
                animate={hasEnteredViewport ? { scaleY: 1 } : { scaleY: 0 }}
                transition={{
                  duration: shouldReduceMotion ? 0.01 : 0.95,
                  delay: shouldReduceMotion ? 0 : 0.55,
                  ease: 'easeOut',
                }}
                style={{ originY: 0 }}
                className="md:hidden block absolute right-0 top-3 bottom-3 w-[1px] bg-[#E2E8F0] dark:bg-[#1E3A8A]/40 pointer-events-none"
                aria-hidden="true"
              />
            </motion.div>

            {/* Stat 4: Trusted by Growing Businesses */}
            <motion.div
              variants={statItemVariants}
              whileHover={shouldReduceMotion ? undefined : { y: -4 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="group relative flex items-center gap-3.5 sm:gap-4 px-2 sm:px-4 py-2 sm:py-2.5 rounded-2xl transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(8,102,245,0.12)] dark:hover:shadow-[0_8px_24px_rgba(8,102,245,0.25)] hover:bg-[#F7F9FF]/60 dark:hover:bg-[#0866F5]/5 cursor-default"
            >
              {/* 4. Icon: subtle floating animation + scale & rotate on hover */}
              <motion.div
                whileHover={shouldReduceMotion ? undefined : { scale: 1.04 }}
                className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#EAF2FF] dark:bg-[#0866F5]/20 flex items-center justify-center text-[#0866F5] shrink-0 shadow-inner cursor-pointer"
              >
                {/* 8. Handshake Icon: Gentle pulse/glow that plays once on entry */}
                <motion.div
                  className="flex items-center justify-center"
                >
                  <Handshake className="w-5 h-5 sm:w-6 sm:h-6 text-[#0866F5]" />
                </motion.div>
              </motion.div>
              <div>
                <div className="text-2xl sm:text-3xl lg:text-[32px] font-black text-[#071B49] dark:text-white leading-none tracking-tight">
                  {countClients}+
                </div>
                <div className="text-xs sm:text-sm font-semibold text-[#64748B] dark:text-[#94A3B8] mt-1">
                  Total Clients
                </div>
              </div>
            </motion.div>

          </div>
        </motion.div>

      </div>
    </section>
  );
}
