import React, { useMemo, useState } from 'react';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import {
  Target,
  CalendarClock,
  CheckSquare,
  IndianRupee,
  Users,
  MessageCircle,
  Clock,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from 'lucide-react';
import { CrmModuleId, CrmMyDayItem } from '../../../types/crm';
import {
  buildMyDayAgenda,
  computeProfitTargetSummary,
  dispatchCrmWorkflowIntent,
} from '../../../services/crmBusinessEngine';
import { CardBox } from '../template-ui/CardBox';
import { Badge } from '../template-ui/badge';
import { Button } from '../template-ui/button';

interface MyDayAndProfitPanelProps {
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  refreshKey?: string;
}

type AgendaTab =
  | 'all'
  | 'followup'
  | 'pending_reply'
  | 'task_due'
  | 'project_deadline'
  | 'payment_due'
  | 'payout_due'
  | 'awaiting_approval';

const formatINR = (n: number) => {
  const val = Math.round(n || 0);
  return val < 0
    ? `-₹${Math.abs(val).toLocaleString('en-IN')}`
    : `₹${val.toLocaleString('en-IN')}`;
};

/**
 * Combines TailAdmin YearlyBreakup-style ApexCharts Donut for Monthly Profit Target
 * with the actionable My Day Owner Priority Queue.
 */
export const MyDayAndProfitPanel: React.FC<MyDayAndProfitPanelProps> = ({
  onNavigateToModule,
  refreshKey,
}) => {
  const [activeTab, setActiveTab] = useState<AgendaTab>('all');

  const profitSummary = useMemo(() => computeProfitTargetSummary(), [refreshKey]);
  const agenda = useMemo(() => buildMyDayAgenda(), [refreshKey]);

  const allItems: CrmMyDayItem[] = useMemo(
    () => [
      ...agenda.todaysFollowUps,
      ...agenda.pendingLeadReplies,
      ...agenda.todaysTasks,
      ...agenda.upcomingDeadlines,
      ...agenda.clientPaymentsDue,
      ...agenda.freelancerPayoutsDue,
      ...agenda.projectsAwaitingApproval,
    ],
    [agenda]
  );

  const visibleItems = useMemo(() => {
    if (activeTab === 'all') return allItems.slice(0, 8);
    if (activeTab === 'followup') return agenda.todaysFollowUps;
    if (activeTab === 'pending_reply') return agenda.pendingLeadReplies;
    if (activeTab === 'task_due') return agenda.todaysTasks;
    if (activeTab === 'project_deadline') return agenda.upcomingDeadlines;
    if (activeTab === 'payment_due') return agenda.clientPaymentsDue;
    if (activeTab === 'payout_due') return agenda.freelancerPayoutsDue;
    return agenda.projectsAwaitingApproval;
  }, [activeTab, allItems, agenda]);

  const handleOpenItem = (item: CrmMyDayItem) => {
    if (!item.entityId) {
      onNavigateToModule(item.targetModule);
      return;
    }
    dispatchCrmWorkflowIntent({
      targetModule: item.targetModule,
      action: 'open_record',
      projectId: item.targetModule === 'projects' ? item.entityId : undefined,
      taskId: item.targetModule === 'tasks' ? item.entityId : undefined,
      quotationId: item.targetModule === 'quotations' ? item.entityId : undefined,
    });
  };

  const tabs: { id: AgendaTab; label: string; count: number }[] = [
    { id: 'all', label: 'All Priority', count: agenda.totalActionableCount },
    { id: 'followup', label: 'Follow-ups', count: agenda.todaysFollowUps.length },
    { id: 'pending_reply', label: 'Lead Replies', count: agenda.pendingLeadReplies.length },
    { id: 'task_due', label: 'Today Tasks', count: agenda.todaysTasks.length },
    { id: 'project_deadline', label: 'Deadlines', count: agenda.upcomingDeadlines.length },
    { id: 'payment_due', label: 'Client Dues', count: agenda.clientPaymentsDue.length },
    { id: 'payout_due', label: 'Payouts Due', count: agenda.freelancerPayoutsDue.length },
    { id: 'awaiting_approval', label: 'Approvals', count: agenda.projectsAwaitingApproval.length },
  ];

  const achieved = Math.max(0, Math.round(profitSummary.thisMonthProfit || 0));
  const remaining = Math.max(0, Math.round(profitSummary.remainingToTarget || 0));
  const hasAnySlice = achieved > 0 || remaining > 0;
  const donutSeries = achieved > 0 ? [achieved, remaining] : [1, 99];

  const donutOptions: ApexOptions = {
    labels: ['Net Profit Achieved', 'Remaining to Goal'],
    chart: {
      type: 'donut',
      fontFamily: 'inherit',
      sparkline: { enabled: true },
      toolbar: { show: false },
    },
    plotOptions: {
      pie: {
        donut: {
          size: '74%',
          labels: {
            show: false,
          },
        },
      },
    },
    stroke: { show: false },
    dataLabels: { enabled: false },
    legend: { show: false },
    colors:
      achieved > 0
        ? [
            profitSummary.targetHit ? '#13deb9' : 'var(--primary)',
            'rgba(90, 106, 133, 0.16)',
          ]
        : ['var(--primary)', 'rgba(90, 106, 133, 0.14)'],
    tooltip: {
      theme: 'dark',
      enabled: hasAnySlice,
      y: {
        formatter: (_val: number, opts?: { seriesIndex?: number }) => {
          if (achieved === 0 && opts?.seriesIndex === 0) return '₹0 achieved';
          if (achieved === 0) return formatINR(profitSummary.monthlyTarget);
          return opts?.seriesIndex === 0 ? formatINR(achieved) : formatINR(remaining);
        },
      },
    },
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
      {/* Left 5 Cols: TailwindAdmin YearlyBreakup-Style Profit Target Donut Card */}
      <CardBox className="xl:col-span-5 p-6 flex flex-col justify-between gap-5">
        <div className="grid grid-cols-12 gap-4 items-center">
          <div className="col-span-7 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="lightPrimary" className="gap-1">
                <Target className="w-3.5 h-3.5" />
                <span>Monthly Net Profit Goal</span>
              </Badge>
              <Badge variant="lightSuccess">
                {profitSummary.targetMarginPct}% Margin
              </Badge>
            </div>

            <div className="flex items-baseline gap-2 pt-0.5">
              <h4
                className={`text-[28px] sm:text-[32px] font-bold tracking-tight tabular-nums leading-none ${
                  profitSummary.thisMonthProfit >= 0 ? 'text-foreground' : 'text-error'
                }`}
              >
                {formatINR(profitSummary.thisMonthProfit)}
              </h4>
              <span className="text-[13.5px] font-medium text-muted-foreground tabular-nums">
                / {formatINR(profitSummary.monthlyTarget)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[12.5px] text-muted-foreground">
              <button
                type="button"
                onClick={() => onNavigateToModule('settings')}
                className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline cursor-pointer"
              >
                <span>
                  {profitSummary.targetHit
                    ? 'Monthly goal reached'
                    : `${formatINR(profitSummary.remainingToTarget)} left to hit target`}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="col-span-5 flex justify-center">
            <div className="relative inline-flex items-center justify-center">
              <Chart
                options={donutOptions}
                series={donutSeries}
                type="donut"
                height={145}
                width={150}
              />
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[19px] font-bold text-foreground tabular-nums leading-none">
                  {Math.round(profitSummary.percentAchieved)}%
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground mt-0.5">
                  Goal
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Clean TailwindAdmin Flat Metrics Strip */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-ld">
          <div className="p-3 rounded-lg bg-muted/40 border border-ld">
            <span className="text-[12px] font-medium text-muted-foreground block truncate">
              Est. Project Profit
            </span>
            <span className="text-[15px] font-bold text-foreground tabular-nums mt-1 block">
              {formatINR(profitSummary.estimatedPortfolioProfit)}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-ld">
            <span className="text-[12px] font-medium text-muted-foreground block truncate">
              Cash Surplus
            </span>
            <span
              className={`text-[15px] font-bold tabular-nums mt-1 block ${
                profitSummary.cashSurplus >= 0
                  ? 'text-emerald-600 dark:text-success'
                  : 'text-error'
              }`}
            >
              {formatINR(profitSummary.cashSurplus)}
            </span>
          </div>
          <div className="p-3 rounded-lg bg-muted/40 border border-ld">
            <span className="text-[12px] font-medium text-muted-foreground block truncate">
              Realized Margin
            </span>
            <span className="text-[15px] font-bold text-primary tabular-nums mt-1 block">
              {profitSummary.averageMarginPct}% / {profitSummary.targetMarginPct}%
            </span>
          </div>
        </div>
      </CardBox>

      {/* Right 7 Cols: Actionable My Day Owner Priority Queue */}
      <CardBox className="xl:col-span-7 p-6 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-lightprimary text-primary flex items-center justify-center">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="card-title text-[17px]">
                  My Day — Owner Priority Queue
                </h3>
                <Badge variant="lightPrimary" className="tabular-nums">
                  {agenda.totalActionableCount}
                </Badge>
              </div>
              <p className="text-[12.5px] text-muted-foreground">
                Follow-ups, pending replies, task deadlines, and financial settlements
              </p>
            </div>
          </div>
          <Button
            type="button"
            variant="lightprimary"
            size="sm"
            onClick={() => onNavigateToModule('reports')}
          >
            <TrendingUp className="w-4 h-4" />
            <span>Profit Reports</span>
          </Button>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`px-3 py-1.5 rounded-md text-[12px] font-semibold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                activeTab === t.id
                  ? 'bg-primary text-white'
                  : 'bg-muted/50 text-muted-foreground hover:text-primary hover:bg-lightprimary border border-ld'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`text-[11px] tabular-nums ${
                  activeTab === t.id ? 'text-white/90' : 'text-muted-foreground'
                }`}
              >
                {t.count}
              </span>
            </button>
          ))}
        </div>

        {/* Agenda Rows */}
        {visibleItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center py-4 px-4 rounded-lg bg-muted/30 border border-dashed border-ld text-center gap-2">
            <div className="w-9 h-9 rounded-full bg-lightsuccess text-emerald-600 dark:text-success flex items-center justify-center">
              <CheckCircle2 className="w-4.5 h-4.5" />
            </div>
            <div>
              <p className="text-[13.5px] font-semibold text-foreground">
                All caught up in this queue
              </p>
              <p className="text-[12.5px] text-muted-foreground mt-0.5">
                No urgent items due right now. Add a follow-up reminder or review tasks.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onNavigateToModule('tasks')}
                className="h-8 border-ld text-foreground hover:bg-lightprimary hover:text-primary"
              >
                Open Tasks
              </Button>
              <Button
                type="button"
                variant="lightprimary"
                size="sm"
                onClick={() => onNavigateToModule('reminders')}
                className="h-8"
              >
                Add Reminder
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 max-h-48 overflow-y-auto pr-0.5">
            {visibleItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenItem(item)}
                className="w-full p-3 rounded-lg bg-muted/30 hover:bg-lightprimary border border-ld flex items-center justify-between gap-3 transition-colors text-left cursor-pointer"
              >
                <div className="min-w-0 flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      item.overdue
                        ? 'bg-lighterror text-error'
                        : item.category === 'payment_due'
                        ? 'bg-lightwarning text-amber-700 dark:text-warning'
                        : item.category === 'payout_due'
                        ? 'bg-lightsecondary text-sky-700 dark:text-secondary'
                        : 'bg-lightprimary text-primary'
                    }`}
                  >
                    {item.overdue ? (
                      <AlertCircle className="w-4 h-4" />
                    ) : item.category === 'payment_due' ? (
                      <IndianRupee className="w-4 h-4" />
                    ) : item.category === 'payout_due' ? (
                      <Users className="w-4 h-4" />
                    ) : item.category === 'pending_reply' ? (
                      <MessageCircle className="w-4 h-4" />
                    ) : item.category === 'task_due' ? (
                      <CheckSquare className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-semibold text-foreground truncate">
                      {item.title}
                    </div>
                    <div className="text-[12px] text-muted-foreground truncate">
                      {item.subtitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {typeof item.amount === 'number' && item.amount > 0 && (
                    <span className="text-[12px] font-bold text-foreground tabular-nums px-2.5 py-1 rounded bg-card border border-ld">
                      {formatINR(item.amount)}
                    </span>
                  )}
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                </div>
              </button>
            ))}
          </div>
        )}
      </CardBox>
    </div>
  );
};
