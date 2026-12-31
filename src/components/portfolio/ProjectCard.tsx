import React, { useState, useEffect } from 'react';
import {
  Maximize2,
  ExternalLink,
  ArrowRight,
  Play,
  Image as ImageIcon,
  Calendar,
  Layers
} from 'lucide-react';
import { PortfolioPresentationMode, UnifiedPortfolioItem } from '../../data/portfolioCategories';

interface ProjectCardProps {
  key?: string | number;
  item: UnifiedPortfolioItem;
  mode: PortfolioPresentationMode;
  categoryTitle: string;
  onOpenDetail: (item: UnifiedPortfolioItem) => void;
}

function CardVisual({
  src,
  fallbackSrc,
  alt,
  className = ''
}: {
  src: string;
  fallbackSrc?: string;
  alt: string;
  className?: string;
}) {
  const [imgSrc, setImgSrc] = useState(src);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setImgSrc(src);
    setFailed(false);
  }, [src]);

  if (failed || !imgSrc || /\/social-media-campaign\.jpg$/i.test(imgSrc)) {
    return (
      <div className={`w-full h-full flex flex-col items-center justify-center bg-[#EEF4FF] dark:bg-[#0B2054] text-[#0866F5] p-4 text-center ${className}`}>
        <ImageIcon className="w-7 h-7 mb-1.5 opacity-80" aria-hidden="true" />
        <span className="text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8] line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      loading="lazy"
      decoding="async"
      className={className}
      referrerPolicy="no-referrer"
      onError={() => {
        if (fallbackSrc && imgSrc !== fallbackSrc) {
          setImgSrc(fallbackSrc);
        } else {
          setFailed(true);
        }
      }}
    />
  );
}

export default function ProjectCard({ item, mode, categoryTitle, onOpenDetail }: ProjectCardProps) {
  const isShowcasePoster = Boolean(item.isShowcasePoster);
  const isWebsitePresentation = (mode === 'website' || Boolean(item.liveUrl)) && !isShowcasePoster;
  const isVideoPresentation = (mode === 'video' || mode === 'motion' || Boolean(item.videoUrl)) && !isShowcasePoster;
  const visibleTools = item.tools.slice(0, 3);
  const extraTools = Math.max(0, item.tools.length - 3);

  return (
    <article
      className="group bg-white dark:bg-[#071B49] rounded-[20px] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 shadow-[0_6px_24px_rgba(7,27,73,0.05)] hover:shadow-[0_14px_34px_rgba(8,102,245,0.12)] hover:border-[#0866F5]/40 transition-all duration-200 overflow-hidden flex flex-col"
      id={`portfolio-card-${item.id}`}
    >
      {/* Visual Preview Stage */}
      <div
        className={`relative ${
          isShowcasePoster ? 'aspect-video w-full' : 'h-[196px] sm:h-[205px]'
        } bg-gradient-to-br from-[#F4F8FF] via-[#EDF4FF] to-[#E2EDFF] dark:from-[#04102E] dark:via-[#081C4B] dark:to-[#0C2663] border-b border-[#E2E8F0]/80 dark:border-[#1E3A8A]/40 overflow-hidden`}
      >
        {/* Expand Preview Action */}
        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          aria-label={`Expand preview for ${item.title}`}
          className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/95 dark:bg-[#071B49]/95 border border-[#E2E8F0] dark:border-[#1E3A8A]/60 text-[#071B49] dark:text-white hover:bg-[#0866F5] hover:text-white hover:border-[#0866F5] flex items-center justify-center shadow-xs transition-colors cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        {/* Presentation Format by Category */}
        <button
          type="button"
          onClick={() => onOpenDetail(item)}
          className="w-full h-full block text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0866F5] focus-visible:ring-inset"
          aria-label={`View details for ${item.title}`}
        >
          {isWebsitePresentation ? (
            <div className="w-full h-full flex items-end justify-center px-5 pt-11 pb-3">
              <div className="relative w-full max-w-[340px] flex items-end justify-center">
                {/* Desktop Laptop Frame */}
                <div className="w-[84%] rounded-t-xl bg-[#0F172A] p-1.5 pb-2 border border-[#334155] shadow-lg">
                  <div className="aspect-[16/10] w-full rounded-md overflow-hidden bg-slate-900">
                    <CardVisual
                      src={item.image}
                      fallbackSrc={item.fallbackImage}
                      alt={`${item.title} desktop preview`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </div>
                </div>
                {/* Mobile Phone Frame */}
                <div className="w-[26%] -ml-7 z-10 rounded-xl bg-[#0F172A] p-1 border border-[#475569] shadow-xl">
                  <div className="aspect-[9/16] w-full rounded-lg overflow-hidden bg-slate-900">
                    <CardVisual
                      src={item.mobileImage || item.image}
                      fallbackSrc={item.fallbackImage}
                      alt={`${item.title} mobile preview`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-full relative">
              <CardVisual
                src={item.image}
                fallbackSrc={item.fallbackImage}
                alt={`${item.title} - ${categoryTitle}`}
                className={
                  isShowcasePoster
                    ? 'w-full h-full object-contain'
                    : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300'
                }
              />
              {isVideoPresentation && (
                <div className="absolute inset-0 bg-[#071B49]/25 group-hover:bg-[#071B49]/15 transition-colors flex items-center justify-center">
                  <span className="w-12 h-12 rounded-full bg-[#0866F5]/95 text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                    <Play className="w-5 h-5 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                </div>
              )}
            </div>
          )}
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col">
        {/* Title, Actual Client Logo (if available) & Category Pill */}
        <div className="flex items-start justify-between gap-2.5 mb-2">
          <div className="flex items-center gap-2.5 min-w-0">
            {item.clientLogo && (
              <div className="w-9 h-9 rounded-xl border border-[#E2E8F0] dark:border-[#1E3A8A]/60 bg-[#F8FAFC] dark:bg-[#04102E] flex items-center justify-center shrink-0 overflow-hidden">
                <CardVisual
                  src={item.clientLogo}
                  alt={`${item.client} logo`}
                  className="w-full h-full object-contain p-1"
                />
              </div>
            )}
            <div className="min-w-0">
              <h3 className="text-[15px] font-extrabold text-[#071B49] dark:text-white leading-snug truncate flex items-center gap-1.5">
                <span className="truncate">{item.title}</span>
                {item.liveUrl && (
                  <ExternalLink className="w-3.5 h-3.5 text-[#0866F5] shrink-0" aria-hidden="true" />
                )}
              </h3>
              <p className="text-[11.5px] font-medium text-[#64748B] dark:text-[#94A3B8] truncate">
                {item.clientIndustry || item.client}
              </p>
            </div>
          </div>

          <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#EFF6FF] dark:bg-[#1E3A8A]/50 text-[#0866F5] dark:text-[#93C5FD] text-[11px] font-bold whitespace-nowrap shrink-0">
            {item.categoryLabel}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-[#475569] dark:text-[#CBD5E1] leading-relaxed line-clamp-2 mb-3">
          {item.description}
        </p>

        {/* Technologies / Tools Chips */}
        {visibleTools.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 mb-3.5">
            <span className="text-[11px] font-semibold text-[#64748B] dark:text-[#94A3B8] mr-0.5">
              {isWebsitePresentation ? 'Tech Used:' : 'Tools:'}
            </span>
            {visibleTools.map((tool, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-[#F8FAFC] dark:bg-[#04102E] border border-[#E2E8F0] dark:border-[#1E3A8A]/50 text-[11px] font-semibold text-[#071B49] dark:text-[#E2E8F0]"
              >
                {tool}
              </span>
            ))}
            {extraTools > 0 && (
              <span className="px-1.5 py-0.5 rounded-md bg-[#EFF6FF] dark:bg-[#1E3A8A]/40 text-[11px] font-bold text-[#0866F5] dark:text-[#93C5FD]">
                +{extraTools}
              </span>
            )}
          </div>
        )}

        {/* Footer: Verified Deliverables / Results + Action CTA */}
        <div className="mt-auto pt-3 border-t border-[#F1F5F9] dark:border-[#1E3A8A]/40 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0 text-[11px] font-semibold text-[#475569] dark:text-[#94A3B8]">
            {item.results.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2.5 truncate">
                {item.results.slice(0, 2).map((metric, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1">
                    <strong className="text-[#071B49] dark:text-white font-bold">{metric.value}</strong>
                    <span>{metric.label}</span>
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex items-center gap-3 truncate">
                {item.deliverables && (
                  <span className="inline-flex items-center gap-1 truncate">
                    <Layers className="w-3.5 h-3.5 text-[#0866F5] shrink-0" aria-hidden="true" />
                    {item.deliverables}
                  </span>
                )}
                {item.date && (
                  <span className="inline-flex items-center gap-1 shrink-0">
                    <Calendar className="w-3.5 h-3.5 text-[#0866F5] shrink-0" aria-hidden="true" />
                    {item.date}
                  </span>
                )}
                {!item.deliverables && !item.date && item.solution && (
                  <button
                    type="button"
                    onClick={() => onOpenDetail(item)}
                    className="text-xs font-bold text-[#0866F5] hover:underline cursor-pointer"
                  >
                    View Project Details
                  </button>
                )}
              </div>
            )}
          </div>

          {item.liveUrl ? (
            <a
              href={item.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0866F5] hover:bg-[#155EEF] text-white text-xs font-bold whitespace-nowrap shadow-xs transition-colors shrink-0"
            >
              <span>Live Preview</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onOpenDetail(item)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#0866F5] hover:bg-[#155EEF] text-white text-xs font-bold whitespace-nowrap shadow-xs transition-colors cursor-pointer shrink-0"
            >
              <span>View Project</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
