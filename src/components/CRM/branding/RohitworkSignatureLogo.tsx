import React, { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Approved Rohitwork Square Squircle Path (1000x1000 viewBox).
 * Exact vector path verified against approved brand asset.
 */
const SQUIRCLE_PATH =
  'M 275 14 L 725 14 C 892 14 986 108 986 275 L 986 725 C 986 892 892 986 725 986 L 275 986 C 108 986 14 892 14 725 L 14 275 C 14 108 108 14 275 14 Z';

/**
 * White primary "R" symbol path (1000x1000 viewBox).
 */
const WHITE_R_PATH =
  'M 181 208 L 592 208 C 742 208 824 294 824 415 C 824 510 765 578 693 607 L 832 784 L 672 784 L 444 483 L 574 483 C 646 483 684 456 684 413 C 684 370 645 346 574 346 L 290 346 Z';

/**
 * Cyan lower-left accent path (1000x1000 viewBox).
 */
const CYAN_ACCENT_PATH =
  'M 326 483 L 409 483 L 495 598 L 456 598 C 447 598 440 603 434 611 L 325 768 C 318 779 306 786 293 786 L 138 786 C 127 786 122 775 129 765 L 279 514 C 291 495 308 483 326 483 Z';

// Timeline constants matching Rohitwork Mandatory 4000ms Signature Logo Assembly specification:
// Stages 01-07 finish by 2200ms -> Stage 09 mandatory 1500ms hold (2200..3700ms) -> Stage 10 exit fades 3700..4000ms.
export const SIGNATURE_ASSEMBLY_DURATION_MS = 2200;
export const SIGNATURE_MANDATORY_HOLD_UNTIL_MS = 3700;
export const SIGNATURE_EXIT_FADE_MS = 300;

// Session guard: plays once on CRM cold startup / new tab / full browser refresh,
// and never replays during internal CRM module navigation or routine refreshes.
let hasPlayedStartupInTab = false;

export interface RohitworkApprovedIconProps {
  size?: number | string;
  className?: string;
}

/**
 * Static approved Royal Blue Rohitwork brand icon (pure vector SVG, zero glow/shadow).
 */
export const RohitworkApprovedIcon: React.FC<RohitworkApprovedIconProps> = ({
  size = 64,
  className = ''
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 1000 1000"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label="Rohitwork Logo"
    >
      <defs>
        <linearGradient id="rw_approved_blue" x1="0.5" y1="0" x2="0.5" y2="1">
          <stop offset="0%" stopColor="#0044DC" />
          <stop offset="50%" stopColor="#0136C9" />
          <stop offset="100%" stopColor="#012CBF" />
        </linearGradient>
        <linearGradient id="rw_approved_cyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#02CCFE" />
          <stop offset="100%" stopColor="#00A8F8" />
        </linearGradient>
      </defs>
      <path d={SQUIRCLE_PATH} fill="url(#rw_approved_blue)" />
      <path d={WHITE_R_PATH} fill="#FFFFFF" />
      <path d={CYAN_ACCENT_PATH} fill="url(#rw_approved_cyan)" />
      <path d={SQUIRCLE_PATH} stroke="#FFFFFF" strokeWidth="7" fill="none" />
    </svg>
  );
};

export interface CrmSignatureLoaderProps {
  /**
   * When true, transitions smoothly into Stage 10 opacity fade-out without interrupting assembly.
   */
  isExiting?: boolean;
  /**
   * True once assembly (0..1.8s) completes (Stage 09 hold active).
   */
  isHoldPhase?: boolean;
  /**
   * Optional status message for screen readers.
   */
  ariaLabel?: string;
}

/**
 * Rohitwork Signature Logo Assembly Loading Screen (Pure GPU CSS + SVG Presentation).
 *
 * Timeline (4000ms):
 *  - Stage 01 (0-200ms): Matte charcoal-black canvas reveal (#111317)
 *  - Stage 02 (200-500ms): Royal Blue rounded-square base scale/opacity reveal
 *  - Stage 03 (500-1000ms): White "R" symbol glides smoothly from upper-right
 *  - Stage 04 (800-1300ms): Cyan accent glides smoothly from lower-left into place
 *  - Stage 05 (1300-1700ms): Thin white rounded-square border SVG stroke draw
 *  - Stage 06 (1700-2000ms): "Rohitwork" wordmark reveal ("Rohit" white + "work" Royal Blue)
 *  - Stage 07 (2000-2200ms): "YOUR BUSINESS WORKSPACE" subtitle reveal
 *  - Stage 08 (2050ms+): Minimal compact Royal Blue indeterminate bar
 *  - Stage 09 (2200-3700ms): Mandatory >= 1500ms complete logo hold
 *  - Stage 10 (3700-4000ms): Smooth 300ms opacity transition revealing Login or Dashboard
 */
export const CrmSignatureLoader: React.FC<CrmSignatureLoaderProps> = ({
  isExiting = false,
  isHoldPhase = false,
  ariaLabel = 'Loading Rohitwork CRM Workspace'
}) => {
  return (
    <div
      id="crm-signature-loader"
      role="status"
      aria-live="polite"
      aria-busy={!isExiting}
      aria-label={ariaLabel}
      data-phase={isExiting ? 'exiting' : isHoldPhase ? 'hold' : 'assembling'}
      className={`fixed inset-0 z-[9999] min-h-dvh w-full bg-[#111317] flex flex-col items-center justify-center px-6 select-none overflow-hidden transition-opacity duration-[300ms] ease-out ${
        isExiting ? 'opacity-0 pointer-events-none' : 'opacity-100 rw-sig-stage-bg'
      }`}
    >
      <div className="flex flex-col items-center justify-center max-w-xs w-full text-center">
        {/* Stages 02-05: Hardware-Accelerated Approved Logo Geometry Assembly */}
        <div
          className="relative w-[68px] h-[68px] sm:w-[76px] sm:h-[76px] md:w-[84px] md:h-[84px] shrink-0"
          aria-hidden="true"
        >
          {/* Stage 02: Royal Blue Squircle Base */}
          <svg
            viewBox="0 0 1000 1000"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full rw-sig-base"
          >
            <defs>
              <linearGradient id="rw_sig_blue" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#0044DC" />
                <stop offset="50%" stopColor="#0136C9" />
                <stop offset="100%" stopColor="#012CBF" />
              </linearGradient>
            </defs>
            <path d={SQUIRCLE_PATH} fill="url(#rw_sig_blue)" />
          </svg>

          {/* Stage 03: White Primary "R" Symbol (slides smoothly from upper-right) */}
          <svg
            viewBox="0 0 1000 1000"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full rw-sig-white-r"
          >
            <path d={WHITE_R_PATH} fill="#FFFFFF" />
          </svg>

          {/* Stage 04: Cyan Accent (slides smoothly from lower-left) */}
          <svg
            viewBox="0 0 1000 1000"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full rw-sig-cyan-accent"
          >
            <defs>
              <linearGradient id="rw_sig_cyan" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#02CCFE" />
                <stop offset="100%" stopColor="#00A8F8" />
              </linearGradient>
            </defs>
            <path d={CYAN_ACCENT_PATH} fill="url(#rw_sig_cyan)" />
          </svg>

          {/* Stage 05: Crisp Thin White Border Stroke Draw */}
          <svg
            viewBox="0 0 1000 1000"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="absolute inset-0 w-full h-full"
          >
            <path
              d={SQUIRCLE_PATH}
              pathLength={100}
              stroke="#FFFFFF"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              className="rw-sig-border"
            />
          </svg>
        </div>

        {/* Stage 06: Brand Wordmark ("Rohit" white + "work" Royal Blue) */}
        <div className="mt-5 rw-sig-wordmark">
          <span className="font-sans font-semibold text-[21px] sm:text-[23px] tracking-[-0.025em] leading-none">
            <span className="text-white">Rohit</span>
            <span className="text-[#246BFD]">work</span>
          </span>
        </div>

        {/* Stage 07: Workspace Subtitle */}
        <div className="mt-1.5 rw-sig-subtitle">
          <span className="font-sans font-medium text-[10px] sm:text-[10.5px] uppercase tracking-[0.24em] text-[#8B93A1] leading-none block whitespace-nowrap">
            YOUR BUSINESS WORKSPACE
          </span>
        </div>

        {/* Stage 08: Minimal Compact Horizontal Royal Blue Indeterminate Indicator */}
        <div className="mt-6 rw-sig-indicator-wrap" aria-hidden="true">
          <div className="w-28 sm:w-32 h-[2px] rounded-full bg-white/[0.09] overflow-hidden relative">
            <div
              className={`h-full w-2/5 rounded-full bg-[#246BFD] ${
                isExiting ? '' : 'rw-sig-indicator-bar'
              }`}
            />
          </div>
        </div>

        <span className="sr-only">{ariaLabel}</span>
      </div>
    </div>
  );
};

export interface CrmStartupBoundaryProps {
  children: (notifyAuthSettled: () => void) => React.ReactNode;
}

/**
 * Persistent CRM Startup Animation Controller.
 *
 * Prevents premature unmounting from Suspense resolution, early Firebase Auth completion,
 * parent re-renders, or route state changes. Coordinates 4 independent gates:
 *  1. App & lazy bundle mounted (`children` settles `notifyAuthSettled`)
 *  2. Auth / RBAC verification settled
 *  3. Logo assembly completed (0.00-1.80s)
 *  4. Mandatory completed logo hold (>= 1.00s, ending at 2.80s)
 *
 * Reduced-motion users receive the clean static fallback without the 2.8s hold delay.
 * Strictly localhost dev `?preview=true` functional sandbox skips splash unless `?loader=preview`.
 */
export const CrmStartupBoundary: React.FC<CrmStartupBoundaryProps> = ({ children }) => {
  const isProdBuild = Boolean(import.meta.env.PROD || !import.meta.env.DEV);
  const isLocalhost =
    !isProdBuild &&
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isLoaderPreview = !isProdBuild && isLocalhost && params?.get('loader') === 'preview';
  const isDevSandboxPreview =
    !isProdBuild &&
    isLocalhost &&
    !isLoaderPreview &&
    params?.get('view') !== 'login' &&
    params?.get('preview') !== 'login' &&
    Boolean(params?.get('preview') === 'true' || params?.get('preview') === 'dashboard' || params?.get('dev') === 'true');

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  const shouldSkipSplash = !isLoaderPreview && (hasPlayedStartupInTab || isDevSandboxPreview);

  const [authSettled, setAuthSettled] = useState<boolean>(shouldSkipSplash);
  const [assemblyDone, setAssemblyDone] = useState<boolean>(shouldSkipSplash || prefersReducedMotion);
  const [holdDone, setHoldDone] = useState<boolean>(shouldSkipSplash || prefersReducedMotion);
  const [isExiting, setIsExiting] = useState<boolean>(false);
  const [isDismissed, setIsDismissed] = useState<boolean>(shouldSkipSplash);

  const mountTsRef = useRef<number>(typeof performance !== 'undefined' ? performance.now() : Date.now());
  const dismissedRef = useRef(shouldSkipSplash);
  const exitStartedRef = useRef(false);

  const notifyAuthSettled = useCallback(() => {
    setAuthSettled(true);
  }, []);

  // Track Assembly (2200ms) & Mandatory Complete Hold (3700ms) cleanly via elapsed delta
  // so React StrictMode double-effects never shift the 4000ms choreography.
  useEffect(() => {
    if (shouldSkipSplash || prefersReducedMotion) return;

    const elapsed =
      typeof performance !== 'undefined' ? Math.max(0, performance.now() - mountTsRef.current) : 0;
    const assemblyRemaining = Math.max(0, SIGNATURE_ASSEMBLY_DURATION_MS - elapsed);
    const holdRemaining = Math.max(0, SIGNATURE_MANDATORY_HOLD_UNTIL_MS - elapsed);

    const assemblyTimer = window.setTimeout(() => {
      setAssemblyDone(true);
    }, assemblyRemaining);

    const holdTimer = window.setTimeout(() => {
      setHoldDone(true);
    }, holdRemaining);

    return () => {
      window.clearTimeout(assemblyTimer);
      window.clearTimeout(holdTimer);
    };
  }, [shouldSkipSplash, prefersReducedMotion]);

  // Begin Stage 10 exit transition ONLY when all gates satisfy simultaneously
  useEffect(() => {
    if (isLoaderPreview || dismissedRef.current || exitStartedRef.current) return;
    if (authSettled && assemblyDone && holdDone) {
      exitStartedRef.current = true;
      setIsExiting(true);

      const finishTimer = window.setTimeout(() => {
        dismissedRef.current = true;
        hasPlayedStartupInTab = true;
        setIsDismissed(true);
      }, SIGNATURE_EXIT_FADE_MS + 20);

      return () => {
        window.clearTimeout(finishTimer);
      };
    }
  }, [isLoaderPreview, authSettled, assemblyDone, holdDone]);

  return (
    <>
      {children(notifyAuthSettled)}
      {!isDismissed && (
        <CrmSignatureLoader
          isExiting={isExiting}
          isHoldPhase={assemblyDone && !isExiting}
        />
      )}
    </>
  );
};
