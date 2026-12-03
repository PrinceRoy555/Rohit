import React from 'react';
import { LucideIcon, CircleDot } from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';

export interface CrmMetricStripItem {
  label: string;
  value: string | number;
  hint?: string;
  accent?: 'default' | 'blue' | 'cyan' | 'emerald' | 'amber' | 'rose';
  icon?: LucideIcon;
  onClick?: () => void;
}

interface CrmMetricStripProps {
  items: CrmMetricStripItem[];
  columnsClass?: string;
  compact?: boolean;
}

/**
 * Ported from TailwindAdmin React TopCards + CardBox system (MIT License),
 * adapted to Rohitwork CRM metrics with semantic soft pastel accents & clear typography.
 */
export const CrmMetricStrip: React.FC<CrmMetricStripProps> = ({
  items,
  columnsClass,
  compact = false,
}) => {
  const accentMap: Record<
    NonNullable<CrmMetricStripItem['accent']>,
    { cardBg: string; iconBg: string; text: string }
  > = {
    default: {
      cardBg: 'bg-card border-border hover:border-primary/35',
      iconBg: 'bg-muted text-foreground',
      text: 'text-foreground',
    },
    blue: {
      cardBg: 'bg-lightprimary border-none shadow-none',
      iconBg: 'bg-primary text-white',
      text: 'text-primary',
    },
    cyan: {
      cardBg: 'bg-lightsecondary border-none shadow-none',
      iconBg: 'bg-secondary text-white',
      text: 'text-sky-600 dark:text-secondary',
    },
    emerald: {
      cardBg: 'bg-lightsuccess border-none shadow-none',
      iconBg: 'bg-emerald-600 dark:bg-success dark:text-slate-950 text-white',
      text: 'text-emerald-700 dark:text-success',
    },
    amber: {
      cardBg: 'bg-lightwarning border-none shadow-none',
      iconBg: 'bg-amber-500 dark:bg-warning dark:text-slate-950 text-white',
      text: 'text-amber-700 dark:text-warning',
    },
    rose: {
      cardBg: 'bg-lighterror border-none shadow-none',
      iconBg: 'bg-error text-white',
      text: 'text-error',
    },
  };

  const gridCols =
    columnsClass ||
    (items.length >= 4
      ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      : items.length === 3
      ? 'grid-cols-1 sm:grid-cols-3'
      : 'grid-cols-1 sm:grid-cols-2');

  return (
    <div className={`grid ${gridCols} gap-4`}>
      {items.map((item) => {
        const tone = item.accent || 'blue';
        const s = accentMap[tone];
        const Icon = item.icon || CircleDot;

        const content = (
          <CardBox
            className={`${s.cardBg} ${compact ? 'p-4' : 'p-5'} gap-2 transition-all ${
              item.onClick ? 'cursor-pointer hover:-translate-y-0.5' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-3 min-w-0">
              <div className="min-w-0 flex-1">
                <p
                  className={`${
                    compact ? 'text-[12.5px]' : 'text-[13.5px]'
                  } font-semibold text-foreground/80 truncate`}
                >
                  {item.label}
                </p>
                <h4
                  className={`${
                    compact ? 'text-[22px] mt-1.5' : 'text-[26px] sm:text-[28px] mt-2'
                  } font-bold tracking-tight tabular-nums leading-none ${s.text}`}
                >
                  {item.value}
                </h4>
              </div>

              <div
                className={`${
                  compact ? 'w-10 h-10 rounded-full' : 'w-12 h-12 rounded-full'
                } ${s.iconBg} flex items-center justify-center shrink-0`}
              >
                <Icon className={compact ? 'w-4.5 h-4.5' : 'w-5 h-5'} />
              </div>
            </div>

            {item.hint && (
              <p className="text-[12px] font-medium text-muted-foreground mt-1 truncate">
                {item.hint}
              </p>
            )}
          </CardBox>
        );

        if (item.onClick) {
          return (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className="text-left block w-full focus-visible:outline-none"
            >
              {content}
            </button>
          );
        }

        return <div key={item.label}>{content}</div>;
      })}
    </div>
  );
};
