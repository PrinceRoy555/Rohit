import React, { useMemo } from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export interface CrmStatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  colorScheme?: 'blue' | 'purple' | 'cyan' | 'indigo' | 'violet' | 'emerald' | 'amber' | 'pink';
  badgeType?: 'live' | 'action_req';
  isLiveConnected?: boolean;
  trendText?: string;
  trendDirection?: 'up' | 'down' | 'neutral';
  sparklineData?: number[];
  sublabel?: string;
  actionText?: string;
  onAction?: () => void;
  onClick?: () => void;
}

/**
 * Recovered & refined 8-Card Premium Dashboard KPI Component.
 * Preserves elevated light/dark card geometry, pastel icon chips, truthful 30-day trend,
 * SVG sparklines (honest flat baseline at zero), subtle horizontal divider, and action link.
 */
export const CrmStatCard: React.FC<CrmStatCardProps> = ({
  title,
  value,
  icon: Icon,
  colorScheme = 'blue',
  badgeType = 'live',
  isLiveConnected = false,
  trendText = '—',
  trendDirection = 'neutral',
  sparklineData,
  sublabel,
  actionText,
  onAction,
  onClick,
}) => {
  const schemeStyles: Record<
    NonNullable<CrmStatCardProps['colorScheme']>,
    { iconBg: string; sparkStroke: string; sparkFill: string }
  > = {
    blue: {
      iconBg:
        'bg-blue-50 text-[#0057D9] border border-blue-100 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/20',
      sparkStroke: '#0057D9',
      sparkFill: '#3b82f6',
    },
    purple: {
      iconBg:
        'bg-purple-50 text-purple-600 border border-purple-100 dark:bg-purple-500/15 dark:text-purple-400 dark:border-purple-500/20',
      sparkStroke: '#8b5cf6',
      sparkFill: '#a78bfa',
    },
    cyan: {
      iconBg:
        'bg-sky-50 text-sky-600 border border-sky-100 dark:bg-sky-500/15 dark:text-sky-400 dark:border-sky-500/20',
      sparkStroke: '#0ea5e9',
      sparkFill: '#38bdf8',
    },
    indigo: {
      iconBg:
        'bg-indigo-50 text-indigo-600 border border-indigo-100 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-500/20',
      sparkStroke: '#6366f1',
      sparkFill: '#818cf8',
    },
    violet: {
      iconBg:
        'bg-violet-50 text-violet-600 border border-violet-100 dark:bg-violet-500/15 dark:text-violet-400 dark:border-violet-500/20',
      sparkStroke: '#8b5cf6',
      sparkFill: '#c084fc',
    },
    emerald: {
      iconBg:
        'bg-emerald-50 text-emerald-600 border border-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/20',
      sparkStroke: '#10b981',
      sparkFill: '#34d399',
    },
    amber: {
      iconBg:
        'bg-amber-50 text-amber-600 border border-amber-100 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/20',
      sparkStroke: '#f59e0b',
      sparkFill: '#fbbf24',
    },
    pink: {
      iconBg:
        'bg-pink-50 text-pink-600 border border-pink-100 dark:bg-pink-500/15 dark:text-pink-400 dark:border-pink-500/20',
      sparkStroke: '#ec4899',
      sparkFill: '#f472b6',
    },
  };

  const scheme = schemeStyles[colorScheme] || schemeStyles.blue;
  const sparkWidth = 56;
  const sparkHeight = 22;

  const rawSeries = Array.isArray(sparklineData) && sparklineData.length >= 2 ? sparklineData : [];
  const hasRealActivity = rawSeries.some((v) => v > 0);

  const { sparklinePath, sparklineArea } = useMemo(() => {
    if (!hasRealActivity) {
      return { sparklinePath: '', sparklineArea: '' };
    }
    const min = Math.min(...rawSeries);
    const max = Math.max(...rawSeries);
    const range = max - min || 1;
    const pts = rawSeries.map((v) => 20 - ((v - min) / range) * 15);
    const stepX = sparkWidth / (pts.length - 1);
    let d = `M 0 ${pts[0].toFixed(1)}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const x0 = i * stepX;
      const y0 = pts[i];
      const x1 = (i + 1) * stepX;
      const y1 = pts[i + 1];
      const cx = (x0 + x1) / 2;
      d += ` C ${cx.toFixed(1)} ${y0.toFixed(1)}, ${cx.toFixed(1)} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
    }
    const area = `${d} L ${sparkWidth} ${sparkHeight} L 0 ${sparkHeight} Z`;
    return { sparklinePath: d, sparklineArea: area };
  }, [hasRealActivity, rawSeries]);

  const gradId = `kpiSpark_${colorScheme}_${title.replace(/[^a-zA-Z0-9]/g, '')}`;
  const numericValue = Number(String(value).replace(/[^\d.-]/g, '')) || 0;

  const renderBadge = () => {
    if (badgeType === 'action_req') {
      if (numericValue > 0) {
        return (
          <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#8b5cf6] text-white shrink-0">
            ACTION REQUIRED
          </span>
        );
      }
      return (
        <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 shrink-0">
          CLEAR
        </span>
      );
    }

    if (isLiveConnected) {
      return (
        <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-500 text-white shrink-0">
          LIVE
        </span>
      );
    }

    return (
      <span className="text-[11px] font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 shrink-0">
        LOCAL CACHE
      </span>
    );
  };

  const displayTrend = trendText && trendText !== '—' ? trendText : '—';
  const effectiveDirection = displayTrend === '—' ? 'neutral' : trendDirection;

  return (
    <div
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`group bg-white dark:bg-[#1c2536] border border-[#dfe5ef] dark:border-[#333f55] rounded-[20px] p-5 shadow-sm hover:shadow-md hover:border-[#0057D9]/35 dark:hover:border-[#5d87ff]/45 transition-all flex flex-col justify-between min-h-[225px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0057D9] ${
        onClick ? 'cursor-pointer' : ''
      }`}
    >
      <div>
        {/* Top Row: 44px Pastel Icon Container + Status Badge */}
        <div className="flex items-start justify-between gap-2">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-105 ${scheme.iconBg}`}
          >
            <Icon className="w-5 h-5" strokeWidth={2} />
          </div>

          {renderBadge()}
        </div>

        {/* Metric Title */}
        <div className="mt-4 text-[15px] font-semibold text-slate-500 dark:text-slate-400 truncate">
          {title}
        </div>

        {/* Large Bold Metric Value */}
        <div className="mt-1.5 text-[30px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#111827] dark:text-white tabular-nums leading-tight truncate">
          {value}
        </div>

        {/* Comparison vs Last 30 Days + Mini Sparkline */}
        <div className="flex items-end justify-between gap-2 mt-3">
          <div className="flex items-center gap-1 min-w-0 text-[11.5px] font-semibold whitespace-nowrap">
            {effectiveDirection === 'up' && (
              <ArrowUpRight className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            )}
            {effectiveDirection === 'down' && (
              <ArrowDownRight className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            )}
            {effectiveDirection === 'neutral' && (
              <Minus className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span
              className={
                effectiveDirection === 'down'
                  ? 'text-rose-500 tabular-nums'
                  : effectiveDirection === 'up'
                  ? 'text-emerald-600 dark:text-emerald-400 tabular-nums'
                  : 'text-slate-400 dark:text-slate-500'
              }
            >
              {displayTrend}
            </span>
            <span className="font-medium text-slate-400 dark:text-slate-500">
              vs. last 30 days
            </span>
          </div>

          {/* Honest SVG Sparkline */}
          <div className="w-[56px] h-[22px] shrink-0 overflow-hidden" aria-hidden="true">
            <svg width={sparkWidth} height={sparkHeight} viewBox={`0 0 ${sparkWidth} ${sparkHeight}`} className="overflow-visible">
              {hasRealActivity ? (
                <>
                  <defs>
                    <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={scheme.sparkFill} stopOpacity="0.28" />
                      <stop offset="100%" stopColor={scheme.sparkFill} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path d={sparklineArea} fill={`url(#${gradId})`} />
                  <path
                    d={sparklinePath}
                    fill="none"
                    stroke={scheme.sparkStroke}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </>
              ) : (
                <line
                  x1="2"
                  y1="15"
                  x2="54"
                  y2="15"
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-700"
                  strokeWidth="1.5"
                  strokeDasharray="3 3"
                  strokeLinecap="round"
                />
              )}
            </svg>
          </div>
        </div>
      </div>

      {/* Horizontal Divider + Supporting Text & Action Link */}
      <div className="flex items-center justify-between gap-2 pt-3 mt-3.5 border-t border-[#dfe5ef] dark:border-[#333f55] text-[12px]">
        <span className="text-slate-500 dark:text-slate-400 font-medium truncate">
          {sublabel}
        </span>

        {actionText && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onAction) onAction();
              else if (onClick) onClick();
            }}
            className="text-[12px] font-semibold text-[#0057D9] dark:text-[#5d87ff] hover:underline shrink-0 cursor-pointer whitespace-nowrap"
          >
            {actionText}
          </button>
        )}
      </div>
    </div>
  );
};
