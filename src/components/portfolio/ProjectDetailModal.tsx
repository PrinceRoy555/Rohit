import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  Calendar,
  User,
  Layers,
  Wrench,
  Sparkles,
  Image as ImageIcon,
  Play
} from 'lucide-react';
import { useBodyScrollLock } from '../../lib/scrollLock';
import { PortfolioCategoryMeta, UnifiedPortfolioItem } from '../../data/portfolioCategories';

interface ProjectDetailModalProps {
  item: UnifiedPortfolioItem | null;
  categoryMeta: PortfolioCategoryMeta;
  onClose: () => void;
  onGetSimilarProject: (category: PortfolioCategoryMeta) => void;
}

export default function ProjectDetailModal({
  item,
  categoryMeta,
  onClose,
  onGetSimilarProject
}: ProjectDetailModalProps) {
  const [activeImage, setActiveImage] = useState<string>('');
  const [imgFailed, setImgFailed] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useBodyScrollLock(Boolean(item));

  useEffect(() => {
    if (!item) return;
    setActiveImage(item.image);
    setImgFailed(false);
    setIsPlayingVideo(false);

    const previousFocus = document.activeElement as HTMLElement | null;
    const frame = requestAnimationFrame(() => dialogRef.current?.querySelector<HTMLElement>('button')?.focus());
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onCloseRef.current(); }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const focusables = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]')).filter(el => el.getClientRects().length > 0);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first && last) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last && first) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [item]);

  if (!item || typeof document === 'undefined') return null;

  const previewAvailable = Boolean(activeImage || item.image) && !/\/social-media-campaign\.jpg$/i.test(activeImage || item.image);
  const gallery = item.gallery.filter(src => !/\/social-media-campaign\.jpg$/i.test(src));
  const isShowcasePoster = Boolean(item.isShowcasePoster);
  const isWebsite = (categoryMeta.mode === 'website' || Boolean(item.liveUrl)) && !isShowcasePoster;

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] bg-black/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="portfolio-modal-title"
      onClick={onClose}
      id="portfolio-detail-modal-overlay"
    >
      <div
        className="w-full max-w-4xl bg-white dark:bg-[#071B49] rounded-2xl border border-[#E2E8F0] dark:border-[#1E3A8A]/60 shadow-2xl overflow-hidden my-auto max-h-[90dvh] flex flex-col"
        ref={dialogRef}
        onClick={(e) => e.stopPropagation()}
        id="portfolio-detail-modal-card"
      >
        {/* Top Modal Header */}
        <div className="px-5 sm:px-7 py-4 border-b border-[#E2E8F0] dark:border-[#1E3A8A]/50 flex items-start justify-between gap-4 bg-[#F8FBFF] dark:bg-[#04102E] shrink-0">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 text-[#0866F5] dark:text-[#93C5FD] text-xs font-bold mb-1.5">
              {item.categoryLabel}
            </span>
            <h2
              id="portfolio-modal-title"
              className="text-xl sm:text-2xl font-black text-[#071B49] dark:text-white leading-tight"
            >
              {item.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project detail viewer"
            id="portfolio-modal-close-btn"
            className="w-9 h-9 rounded-full bg-white dark:bg-[#071B49] border border-[#E2E8F0] dark:border-[#1E3A8A]/60 text-[#475569] dark:text-[#CBD5E1] hover:text-[#071B49] dark:hover:text-white flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Media Stage */}
          <div className="rounded-2xl overflow-hidden border border-[#E2E8F0] dark:border-[#1E3A8A]/50 bg-gradient-to-br from-[#F4F8FF] to-[#E8F1FF] dark:from-[#04102E] dark:to-[#0A2054]">
            {item.videoUrl && isPlayingVideo ? (
              <div className="aspect-video w-full bg-black">
                <video
                  src={item.videoUrl}
                  controls
                  autoPlay
                  className="w-full h-full object-contain"
                />
              </div>
            ) : isWebsite ? (
              <div className="p-6 sm:p-8 flex items-end justify-center">
                <div className="relative w-full max-w-2xl flex items-end justify-center">
                  <div className="w-[82%] rounded-t-2xl bg-[#0F172A] p-2 border border-[#334155] shadow-xl">
                    <div className="aspect-[16/10] rounded-lg overflow-hidden bg-slate-900">
                      {!imgFailed && previewAvailable ? (
                        <img
                          src={activeImage || item.image}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          onError={() => setImgFailed(true)}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/60 text-xs">
                          Preview unavailable
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="w-[24%] -ml-10 z-10 rounded-2xl bg-[#0F172A] p-1.5 border border-[#475569] shadow-2xl">
                    <div className="aspect-[9/16] rounded-xl overflow-hidden bg-slate-900">
                      <img
                        src={item.mobileImage || activeImage || item.image}
                        alt={`${item.title} mobile view`}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className={`relative ${isShowcasePoster ? 'aspect-video w-full' : 'aspect-[16/9] max-h-[420px] w-full'} flex items-center justify-center bg-slate-950/5 dark:bg-black/20`}>
                {!imgFailed && previewAvailable ? (
                  <img
                    src={activeImage || item.image}
                    alt={item.title}
                    className={isShowcasePoster ? 'w-full h-full object-contain' : 'w-full h-full object-cover'}
                    referrerPolicy="no-referrer"
                    onError={() => {
                      if (item.fallbackImage && activeImage !== item.fallbackImage) {
                        setActiveImage(item.fallbackImage);
                      } else {
                        setImgFailed(true);
                      }
                    }}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-[#64748B] p-8">
                    <ImageIcon className="w-10 h-10 mb-2 text-[#0866F5]" aria-hidden="true" />
                    <span className="text-sm font-medium">Project preview unavailable</span>
                  </div>
                )}

                {item.videoUrl && !isPlayingVideo && (
                  <button
                    type="button"
                    onClick={() => setIsPlayingVideo(true)}
                    aria-label="Play project video"
                    className="absolute inset-0 bg-[#071B49]/35 hover:bg-[#071B49]/25 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0866F5] text-white font-bold text-sm shadow-xl">
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      Play Video Preview
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Multi-Image Project Gallery (when > 1 verified image exists) */}
          {gallery.length > 1 && (
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#64748B] dark:text-[#94A3B8] mb-2.5">
                Project Gallery
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveImage(imgUrl);
                      setImgFailed(false);
                    }}
                    className={`w-20 h-14 rounded-lg overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImage === imgUrl
                        ? 'border-[#0866F5] ring-2 ring-[#0866F5]/25'
                        : 'border-[#E2E8F0] dark:border-[#1E3A8A]/50 opacity-80 hover:opacity-100'
                    }`}
                  >
                    <img src={imgUrl} alt={`${item.title} gallery item ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Client & Meta Summary */}
          <div className={`grid grid-cols-1 ${item.date ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-3.5`}>
            <div className="p-3.5 rounded-xl bg-[#F8FBFF] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 flex items-center gap-3">
              <User className="w-4 h-4 text-[#0866F5] shrink-0" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">Client / Scope</div>
                <div className="text-xs sm:text-sm font-bold text-[#071B49] dark:text-white">{item.client}</div>
              </div>
            </div>

            {item.date && (
              <div className="p-3.5 rounded-xl bg-[#F8FBFF] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 flex items-center gap-3">
                <Calendar className="w-4 h-4 text-[#0866F5] shrink-0" aria-hidden="true" />
                <div>
                  <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">Timeline</div>
                  <div className="text-xs sm:text-sm font-bold text-[#071B49] dark:text-white">{item.date}</div>
                </div>
              </div>
            )}

            <div className="p-3.5 rounded-xl bg-[#F8FBFF] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 flex items-center gap-3">
              <Layers className="w-4 h-4 text-[#0866F5] shrink-0" aria-hidden="true" />
              <div>
                <div className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8]">
                  {item.clientIndustry ? 'Industry' : 'Category'}
                </div>
                <div className="text-xs sm:text-sm font-bold text-[#071B49] dark:text-white">
                  {item.clientIndustry || categoryMeta.shortTitle}
                </div>
              </div>
            </div>
          </div>

          {/* Overview, Requirements & Solution */}
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-extrabold text-[#071B49] dark:text-white mb-1.5">Project Overview</h3>
              <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{item.overview}</p>
            </div>

            {item.requirements && (
              <div>
                <h3 className="text-sm font-extrabold text-[#071B49] dark:text-white mb-1.5">Client Requirements</h3>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{item.requirements}</p>
              </div>
            )}

            {item.solution && item.solution !== item.overview && (
              <div>
                <h3 className="text-sm font-extrabold text-[#071B49] dark:text-white mb-1.5">Solution Delivered</h3>
                <p className="text-sm text-[#475569] dark:text-[#CBD5E1] leading-relaxed">{item.solution}</p>
              </div>
            )}
          </div>

          {/* Services Delivered & Tools */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {item.servicesDelivered.length > 0 && (
              <div className="p-4 rounded-xl bg-[#F8FBFF] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/50">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071B49] dark:text-white mb-2.5 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#0866F5]" aria-hidden="true" />
                  Services Delivered
                </h3>
                <ul className="space-y-1.5">
                  {item.servicesDelivered.map((srv, idx) => (
                    <li key={idx} className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1] flex items-center gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0866F5] shrink-0" aria-hidden="true" />
                      <span>{srv}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {item.tools.length > 0 && (
              <div className="p-4 rounded-xl bg-[#F8FBFF] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/50">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#071B49] dark:text-white mb-2.5 flex items-center gap-1.5">
                  <Wrench className="w-3.5 h-3.5 text-[#0866F5]" aria-hidden="true" />
                  Tools &amp; Technologies
                </h3>
                <div className="flex flex-wrap gap-2">
                  {item.tools.map((tool, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#071B49] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 text-xs font-bold text-[#071B49] dark:text-white"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Branding System Tokens (when verified colors / typography exist) */}
          {(item.brandColors?.length || item.typography?.length) && (
            <div className="p-4 rounded-xl bg-[#F8FBFF] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 flex flex-wrap gap-6">
              {item.brandColors && item.brandColors.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#071B49] dark:text-white mb-2">Brand Palette</h4>
                  <div className="flex items-center gap-2">
                    {item.brandColors.map((hex, idx) => (
                      <div key={idx} className="flex items-center gap-1.5">
                        <span
                          className="w-6 h-6 rounded-md border border-black/10"
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                        <span className="text-[11px] font-mono text-[#64748B] dark:text-[#94A3B8]">{hex}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {item.typography && item.typography.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-[#071B49] dark:text-white mb-2">Typography</h4>
                  <div className="flex flex-wrap gap-2">
                    {item.typography.map((font, idx) => (
                      <span key={idx} className="text-xs font-semibold text-[#475569] dark:text-[#CBD5E1]">
                        {font}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Verified Results (only when factual verified metrics exist) */}
          {item.results.length > 0 && (
            <div className="p-4 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-3">
                Verified Results
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {item.results.map((metric, idx) => (
                  <div key={idx} className="bg-white/90 dark:bg-[#071B49] p-3 rounded-lg border border-emerald-100 dark:border-emerald-800/40">
                    <div className="text-lg font-black text-emerald-700 dark:text-emerald-300">{metric.value}</div>
                    <div className="text-xs font-semibold text-[#475569] dark:text-[#94A3B8]">{metric.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sticky Modal Action Footer */}
        <div className="px-5 sm:px-7 py-4 border-t border-[#E2E8F0] dark:border-[#1E3A8A]/50 bg-[#F8FBFF] dark:bg-[#04102E] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex flex-wrap items-center gap-2.5">
            {item.liveUrl && (
              <a
                href={item.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#071B49] border border-[#CBD5E1] dark:border-[#1E3A8A]/60 text-xs sm:text-sm font-bold text-[#071B49] dark:text-white hover:border-[#0866F5] transition-colors"
              >
                <span>Live Preview</span>
                <ExternalLink className="w-4 h-4 text-[#0866F5]" aria-hidden="true" />
              </a>
            )}
            {!item.liveUrl && item.portfolioLink && (
              <a
                href={item.portfolioLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-[#071B49] border border-[#CBD5E1] dark:border-[#1E3A8A]/60 text-xs sm:text-sm font-bold text-[#071B49] dark:text-white hover:border-[#0866F5] transition-colors"
              >
                <span>View Portfolio Showcase</span>
                <ExternalLink className="w-4 h-4 text-[#0866F5]" aria-hidden="true" />
              </a>
            )}
          </div>

          <button
            type="button"
            onClick={() => onGetSimilarProject(categoryMeta)}
            id="portfolio-modal-get-similar-btn"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0866F5] hover:bg-[#155EEF] text-white text-xs sm:text-sm font-bold shadow-md shadow-[#0866F5]/20 transition-colors cursor-pointer"
          >
            <span>Get Similar Project</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
