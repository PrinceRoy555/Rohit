import React from 'react';
import { DashboardTodayHighlights } from '../../../types/crm';
import { Users, CheckCircle2, IndianRupee, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface TodayHighlightsSectionProps {
  highlights?: DashboardTodayHighlights;
}

export const TodayHighlightsSection: React.FC<TodayHighlightsSectionProps> = ({
  highlights,
}) => {
  const leadsToday = highlights?.leadsToday ?? 0;
  const tasksCompleted = highlights?.tasksCompletedToday ?? 0;
  const paymentsReceived = highlights?.paymentsReceivedToday ?? 0;

  const leadsTrend = highlights?.leadsTrend || '—';
  const tasksTrend = highlights?.tasksTrend || '—';
  const paymentsTrend = highlights?.paymentsTrend || '—';

  const renderTrendBadge = (trendStr: string) => {
    if (!trendStr || trendStr === '—') {
      return (
        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-[#F2F4F8] dark:bg-[#1D212B] text-[#70798C] dark:text-[#8E96A8]">
          —
        </span>
      );
    }
    const isUp = trendStr.startsWith('+');
    return (
      <span
        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[11px] font-medium tabular-nums ${
          isUp
            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/12 dark:text-emerald-400'
            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/12 dark:text-rose-400'
        }`}
      >
        {isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
        {trendStr}
      </span>
    );
  };

  const rows = [
    {
      label: 'New Leads Today',
      value: String(leadsToday),
      trend: leadsTrend,
      icon: Users,
      iconBox: 'bg-[#5d87ff]/8 text-[#5d87ff] dark:bg-[#5d87ff]/14 dark:text-[#5d87ff]',
    },
    {
      label: 'Tasks Completed',
      value: String(tasksCompleted),
      trend: tasksTrend,
      icon: CheckCircle2,
      iconBox: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/14 dark:text-emerald-400',
    },
    {
      label: 'Collected Today',
      value: `₹${paymentsReceived.toLocaleString('en-IN')}`,
      trend: paymentsTrend,
      icon: IndianRupee,
      iconBox: 'bg-sky-500/10 text-sky-600 dark:bg-sky-500/14 dark:text-sky-400',
    },
  ];

  return (
    <div className="bg-white dark:bg-[#1c2536] border border-[#dfe5ef] dark:border-[#232732] rounded-xl p-5 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-start justify-between gap-2 mb-4">
          <div>
            <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-[#11141B] dark:text-[#F3F5F8]">
              Today&apos;s Highlights
            </h3>
            <p className="text-[12px] text-[#70798C] dark:text-[#8E96A8] mt-0.5">
              Same-day operational pulse
            </p>
          </div>
          <span className="text-[11px] font-medium text-[#70798C] dark:text-[#8E96A8]">
            Today
          </span>
        </div>

        <div className="space-y-2.5">
          {rows.map((row) => {
            const Icon = row.icon;
            return (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[#F8F9FB] dark:bg-[#1C2029]/80 border border-[#dfe5ef]/80 dark:border-[#232732]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 ${row.iconBox}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11.5px] font-medium text-[#70798C] dark:text-[#8E96A8] truncate">
                      {row.label}
                    </p>
                    <p className="text-[16px] font-semibold text-[#11141B] dark:text-[#F3F5F8] tabular-nums leading-tight mt-0.5">
                      {row.value}
                    </p>
                  </div>
                </div>

                {renderTrendBadge(row.trend)}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
