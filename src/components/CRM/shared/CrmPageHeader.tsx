import React, { ReactNode } from 'react';
import { LucideIcon, RefreshCw } from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';
import customerSupportImg from '../template-ui/assets/customer-support-img.png';

interface CrmPageHeaderProps {
  title: string;
  subtitle?: string;
  icon?: LucideIcon;
  badge?: string;
  badgeColor?: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple';
  lastUpdated?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
  actions?: ReactNode;
}

/**
 * Ported directly from TailwindAdmin React BreadcrumbComp.tsx (MIT License):
 * Uses bg-lightsecondary banner header with Dashboard breadcrumb dot, module actions,
 * and subtle right workspace artwork.
 */
export const CrmPageHeader: React.FC<CrmPageHeaderProps> = ({
  title,
  subtitle,
  badge,
  badgeColor = 'blue',
  lastUpdated,
  onRefresh,
  isRefreshing = false,
  actions,
}) => {
  const badgeColors = {
    blue: 'bg-lightprimary text-primary',
    emerald: 'bg-lightsuccess text-successemphasis',
    amber: 'bg-lightwarning text-warningemphasis',
    rose: 'bg-lighterror text-erroremphasis',
    purple: 'bg-lightinfo text-infoemphasis',
  };

  return (
    <CardBox className="py-4 px-6 bg-lightsecondary dark:bg-lightsecondary overflow-hidden rounded-lg border-none shadow-none relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
            <h1 className="font-semibold text-xl text-foreground leading-snug">
              {title}
            </h1>
            {badge && (
              <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${badgeColors[badgeColor]}`}>
                {badge}
              </span>
            )}
          </div>

          <ol className="flex items-center flex-wrap gap-y-1 text-sm text-muted-foreground" aria-label="Breadcrumb">
            <li>Dashboard</li>
            <li aria-hidden="true">
              <span className="mx-2.5 inline-block w-1 h-1 rounded-full bg-muted-foreground align-middle" />
            </li>
            <li className="text-foreground/80 font-medium">{title}</li>
            {subtitle && (
              <li className="hidden xl:inline-flex items-center">
                <span className="mx-2.5 inline-block w-1 h-1 rounded-full bg-muted-foreground align-middle" />
                <span className="text-muted-foreground font-normal truncate max-w-xl">{subtitle}</span>
              </li>
            )}
          </ol>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap lg:pr-28">
          {lastUpdated && (
            <span className="hidden xl:inline-flex items-center text-xs font-medium text-muted-foreground px-3 py-1.5 rounded-md bg-card/80 border border-border tabular-nums">
              Synced {lastUpdated}
            </span>
          )}
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Sync data"
              aria-label="Sync data"
              className="h-9 w-9 inline-flex items-center justify-center rounded-md border border-border bg-card text-muted-foreground hover:text-primary hover:bg-lightprimary transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          )}
          {actions}
        </div>
      </div>

      {/* Decorative Corner Artwork (hidden on narrow mobile) */}
      <div className="hidden lg:block absolute right-5 bottom-0 pointer-events-none opacity-90">
        <img
          src={customerSupportImg}
          alt=""
          width={126}
          height={82}
          className="block"
        />
      </div>
    </CardBox>
  );
};
