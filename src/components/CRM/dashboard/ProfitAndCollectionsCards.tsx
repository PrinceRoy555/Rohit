import React from 'react';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { ArrowUpLeft, ArrowDownRight, IndianRupee } from 'lucide-react';
import { CrmModuleId } from '../../../types/crm';
import { CardBox } from '../template-ui/CardBox';

interface ProfitAndCollectionsCardsProps {
  monthlyProfit: number;
  monthlyGoal: number;
  profitAchievedPct: number;
  averageMarginPct: number;
  monthlyRevenue: number;
  outstandingPayments: number;
  trendSeries: number[];
  onNavigateToModule: (moduleId: CrmModuleId) => void;
}

const formatINR = (amount: number) => {
  const val = Math.round(amount || 0);
  return val < 0
    ? `-₹${Math.abs(val).toLocaleString('en-IN')}`
    : `₹${val.toLocaleString('en-IN')}`;
};

/**
 * Ported directly from TailwindAdmin React YearlyBreakup.tsx & MonthlyEarning.tsx (MIT License),
 * adapted for Rohitwork CRM Monthly Profit Goal Donut + Monthly Collections Sparkline.
 */
export const ProfitAndCollectionsCards: React.FC<ProfitAndCollectionsCardsProps> = ({
  monthlyProfit,
  monthlyGoal,
  profitAchievedPct,
  averageMarginPct,
  monthlyRevenue,
  outstandingPayments,
  trendSeries,
  onNavigateToModule,
}) => {
  const clampedGoalPct = Math.min(100, Math.max(0, Math.round(profitAchievedPct || 0)));
  const remainingGoalPct = Math.max(0, 100 - clampedGoalPct);

  const donutOptions: ApexOptions = {
    chart: {
      type: 'donut',
      fontFamily: 'inherit',
      foreColor: '#adb0bb',
      sparkline: { enabled: true },
    },
    plotOptions: {
      pie: {
        startAngle: 0,
        endAngle: 360,
        donut: {
          size: '75%',
        },
      },
    },
    stroke: { show: false },
    dataLabels: { enabled: false },
    legend: { show: false },
    colors: ['var(--primary)', 'var(--lightprimary)', 'var(--secondary)'],
    tooltip: {
      theme: 'dark',
      fillSeriesColor: false,
      y: {
        formatter: (val: number) => `${val}%`,
      },
    },
  };

  const donutSeries =
    clampedGoalPct === 0 && remainingGoalPct === 100
      ? [1, 99]
      : [clampedGoalPct, remainingGoalPct];

  const sparkOptions: ApexOptions = {
    chart: {
      type: 'area',
      height: 68,
      sparkline: { enabled: true },
      fontFamily: 'inherit',
      foreColor: '#adb0bb',
    },
    stroke: {
      curve: 'smooth',
      width: 2,
    },
    fill: {
      type: 'solid',
      opacity: 0.08,
    },
    colors: ['var(--secondary)'],
    yaxis: {
      min: 0,
      max: trendSeries.some((v) => v > 0) ? undefined : 25000,
    },
    tooltip: {
      theme: 'dark',
      fixed: { enabled: true, position: 'right' },
      x: { show: false },
      y: {
        formatter: (val: number) => formatINR(val),
      },
    },
  };

  const normalizedSpark = trendSeries.some((v) => v > 0)
    ? trendSeries
    : [0, 0, 0, 0, 0, 0];

  return (
    <div className="flex flex-col gap-6 h-full justify-between">
      {/* Top Card: Monthly Profit Goal (matches YearlyBreakup.tsx) */}
      <CardBox
        onClick={() => onNavigateToModule('reports')}
        className="p-6 cursor-pointer hover:border-primary/40 transition-colors"
      >
        <div className="grid grid-cols-12 items-center gap-3">
          <div className="col-span-7">
            <h5 className="card-title text-lg font-semibold mb-4">Profit Goal</h5>
            <h4 className="text-2xl font-bold text-foreground tabular-nums mb-2">
              {formatINR(monthlyProfit)}
            </h4>
            <div className="flex items-center gap-2 mb-4">
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  monthlyProfit >= 0
                    ? 'bg-lightsuccess text-successemphasis'
                    : 'bg-lighterror text-erroremphasis'
                }`}
              >
                {monthlyProfit >= 0 ? (
                  <ArrowUpLeft className="w-3.5 h-3.5" />
                ) : (
                  <ArrowDownRight className="w-3.5 h-3.5" />
                )}
              </span>
              <span className="text-sm font-medium text-foreground tabular-nums">
                +{averageMarginPct}%
              </span>
              <span className="text-xs text-muted-foreground truncate">
                of {formatINR(monthlyGoal)}
              </span>
            </div>

            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-primary" />
                <span>{clampedGoalPct}% Goal</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-lightprimary border border-primary/30" />
                <span>Target</span>
              </span>
            </div>
          </div>

          <div className="col-span-5 flex justify-end">
            <div className="w-[115px] h-[115px]">
              <Chart
                options={donutOptions}
                series={donutSeries}
                type="donut"
                height={115}
                width="100%"
              />
            </div>
          </div>
        </div>
      </CardBox>

      {/* Bottom Card: Monthly Collections (matches MonthlyEarning.tsx) */}
      <CardBox
        onClick={() => onNavigateToModule('payments')}
        className="p-0 overflow-hidden cursor-pointer hover:border-primary/40 transition-colors"
      >
        <div className="p-6 pb-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <h5 className="card-title text-lg font-semibold">Monthly Collections</h5>
            <div className="w-10 h-10 rounded-full bg-secondary text-white flex items-center justify-center shrink-0">
              <IndianRupee className="w-5 h-5" />
            </div>
          </div>

          <h4 className="text-2xl font-bold text-foreground tabular-nums mb-2">
            {formatINR(monthlyRevenue)}
          </h4>

          <div className="flex items-center gap-2 text-xs">
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                outstandingPayments > 0
                  ? 'bg-lightwarning text-warningemphasis'
                  : 'bg-lightsuccess text-successemphasis'
              }`}
            >
              {outstandingPayments > 0 ? (
                <ArrowDownRight className="w-3.5 h-3.5" />
              ) : (
                <ArrowUpLeft className="w-3.5 h-3.5" />
              )}
            </span>
            <span className="font-medium text-foreground tabular-nums">
              {outstandingPayments > 0 ? formatINR(outstandingPayments) : 'Settled'}
            </span>
            <span className="text-muted-foreground">
              {outstandingPayments > 0 ? 'pending receivable' : 'all dues clear'}
            </span>
          </div>
        </div>

        <div className="pt-1">
          <Chart
            options={sparkOptions}
            series={[{ name: 'Collected', data: normalizedSpark }]}
            type="area"
            height={68}
            width="100%"
          />
        </div>
      </CardBox>
    </div>
  );
};
