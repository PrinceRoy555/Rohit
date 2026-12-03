import React from 'react';
import { CrmModuleId, DashboardActivityItem, DashboardTodayHighlights } from '../../../types/crm';
import { Activity } from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';

interface RecentActivitySectionProps {
  activities?: DashboardActivityItem[];
  highlights?: DashboardTodayHighlights;
  onNavigateToModule?: (moduleId: CrmModuleId) => void;
}

/**
 * Ported directly from TailwindAdmin React RecentTransaction.tsx (MIT License),
 * rendering crisp ringed timeline dots connected by a vertical hairline track.
 */
export const RecentActivitySection: React.FC<RecentActivitySectionProps> = ({
  activities = [],
  highlights,
  onNavigateToModule,
}) => {
  const getDotStyle = (type: DashboardActivityItem['type']) => {
    switch (type) {
      case 'lead':
        return { borderColor: 'border-primary', target: 'leads' as CrmModuleId, label: 'Lead Inquiry' };
      case 'task':
        return { borderColor: 'border-success', target: 'tasks' as CrmModuleId, label: 'Task Update' };
      case 'project':
        return { borderColor: 'border-warning', target: 'projects' as CrmModuleId, label: 'Project Milestone' };
      default:
        return { borderColor: 'border-secondary', target: 'payments' as CrmModuleId, label: 'Payment Entry' };
    }
  };

  return (
    <CardBox className="p-6 h-full flex flex-col">
      <div className="mb-5">
        <h5 className="card-title text-lg font-semibold">Recent Transactions</h5>
        <p className="text-sm text-muted-foreground mt-0.5 tabular-nums">
          Today: {highlights?.leadsToday ?? 0} leads · {highlights?.tasksCompletedToday ?? 0} tasks ·{' '}
          ₹{Math.round(highlights?.paymentsReceivedToday ?? 0).toLocaleString('en-IN')}
        </p>
      </div>

      {activities.length === 0 ? (
        <div className="flex-1 py-10 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-lightprimary text-primary flex items-center justify-center mb-2">
            <Activity className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-foreground">No recent transactions yet</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-[220px]">
            Lead inquiries, task updates, and payment records will appear on this timeline.
          </p>
        </div>
      ) : (
        <div className="flex-1">
          {activities.slice(0, 6).map((item, idx, arr) => {
            const cfg = getDotStyle(item.type);
            const isLast = idx === arr.length - 1;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigateToModule && onNavigateToModule(cfg.target)}
                className="w-full flex gap-x-3 text-left group cursor-pointer"
              >
                <div className="w-16 shrink-0 text-right pt-0.5">
                  <span className="text-xs font-normal text-muted-foreground tabular-nums">
                    {item.timeAgo}
                  </span>
                </div>

                <div
                  className={`relative ${
                    isLast ? 'after:hidden' : ''
                  } after:absolute after:top-6 after:bottom-0 after:start-3 after:w-px after:bg-border`}
                >
                  <div className="relative z-1 w-6 h-6 flex justify-center items-center">
                    <div className={`h-3 w-3 rounded-full bg-card border-2 ${cfg.borderColor}`} />
                  </div>
                </div>

                <div className={`grow pt-0.5 ${isLast ? 'pb-1' : 'pb-5'} min-w-0`}>
                  <p className="text-sm font-normal text-foreground group-hover:text-primary transition-colors line-clamp-2 leading-snug">
                    {item.title}
                  </p>
                  <span className="text-xs font-medium text-primary mt-0.5 inline-block">
                    {cfg.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </CardBox>
  );
};
