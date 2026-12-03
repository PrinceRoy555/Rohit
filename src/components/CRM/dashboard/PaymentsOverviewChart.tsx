import React from 'react';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { DashboardPaymentsOverview } from '../../../types/crm';
import { ArrowRight, Receipt } from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';
import { Badge } from '../template-ui/badge';

interface PaymentsOverviewChartProps {
  overview?: DashboardPaymentsOverview;
  onNavigateToPayments?: () => void;
}

/**
 * Ported from TailwindAdmin React MonthlyEarning.tsx (MIT License),
 * displaying Collections & Settlements breakdown alongside a proportional sparkline bar.
 */
export const PaymentsOverviewChart: React.FC<PaymentsOverviewChartProps> = ({
  overview,
  onNavigateToPayments,
}) => {
  const receivedRevenue = overview?.receivedRevenue ?? 0;
  const outstandingBalance = overview?.outstandingBalance ?? 0;
  const freelancerPayouts = overview?.freelancerPayouts ?? 0;
  const totalValue =
    overview?.totalValue ?? receivedRevenue + outstandingBalance + freelancerPayouts;

  const receivedPct = totalValue > 0 ? (receivedRevenue / totalValue) * 100 : 0;
  const outstandingPct = totalValue > 0 ? (outstandingBalance / totalValue) * 100 : 0;
  const freelancerPct = totalValue > 0 ? (freelancerPayouts / totalValue) * 100 : 0;

  const collectedPercentDisplay =
    totalValue > 0 ? Math.round(overview?.receivedPercentage ?? receivedPct) : 0;

  const formatINR = (val: number) => `₹${Math.round(val || 0).toLocaleString('en-IN')}`;

  const sparkOptions: ApexOptions = {
    chart: {
      type: 'area',
      height: 55,
      sparkline: { enabled: true },
      fontFamily: 'inherit',
    },
    colors: ['var(--secondary)'],
    stroke: { curve: 'smooth', width: 2 },
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 0, opacityFrom: 0.18, opacityTo: 0 },
    },
    tooltip: {
      theme: 'dark',
      x: { show: false },
      y: { formatter: (val: number) => formatINR(val) },
    },
  };

  return (
    <CardBox className="p-6 min-w-0">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <h5 className="card-title text-[16px] truncate">Collections &amp; Settlements</h5>
          <Badge variant="lightSuccess" className="tabular-nums shrink-0">
            {collectedPercentDisplay}%
          </Badge>
        </div>

        {onNavigateToPayments && (
          <button
            type="button"
            onClick={onNavigateToPayments}
            className="text-[12.5px] font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>Ledger</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Headline Total */}
      <div className="flex items-baseline justify-between">
        <span className="text-[12px] font-semibold text-muted-foreground uppercase tracking-wider">
          Total Volume
        </span>
        <span className="text-[22px] font-bold text-foreground tabular-nums">
          {formatINR(totalValue)}
        </span>
      </div>

      {/* Sparkline / Proportion Visual */}
      {totalValue === 0 ? (
        <div className="p-3 rounded-lg bg-muted/30 border border-dashed border-ld flex items-center gap-2.5 text-[12.5px] text-muted-foreground">
          <Receipt className="w-4 h-4 text-primary shrink-0" />
          <span>No collections or freelancer settlements recorded yet.</span>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden flex gap-0.5">
            {receivedPct > 0 && (
              <div
                style={{ width: `${Math.max(receivedPct, 3)}%` }}
                className="h-full bg-emerald-500"
                title={`Received Revenue: ${formatINR(receivedRevenue)}`}
              />
            )}
            {outstandingPct > 0 && (
              <div
                style={{ width: `${Math.max(outstandingPct, 3)}%` }}
                className="h-full bg-amber-500"
                title={`Outstanding Balance: ${formatINR(outstandingBalance)}`}
              />
            )}
            {freelancerPct > 0 && (
              <div
                style={{ width: `${Math.max(freelancerPct, 3)}%` }}
                className="h-full bg-secondary"
                title={`Freelancer Payouts: ${formatINR(freelancerPayouts)}`}
              />
            )}
          </div>
          <Chart
            options={sparkOptions}
            series={[
              {
                name: 'Collection Mix',
                data: [receivedRevenue, outstandingBalance, freelancerPayouts, totalValue],
              },
            ]}
            type="area"
            height={52}
            width="100%"
          />
        </div>
      )}

      {/* Breakdown Rows */}
      <div className="divide-y divide-border text-[13px]">
        <div className="py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
            <span className="text-muted-foreground truncate">Received Revenue</span>
          </div>
          <span className="font-semibold text-foreground tabular-nums shrink-0">
            {formatINR(receivedRevenue)}
          </span>
        </div>

        <div className="py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
            <span className="text-muted-foreground truncate">Outstanding Balance</span>
          </div>
          <span
            className={`font-semibold tabular-nums shrink-0 ${
              outstandingBalance > 0 ? 'text-amber-600 dark:text-warning' : 'text-muted-foreground'
            }`}
          >
            {formatINR(outstandingBalance)}
          </span>
        </div>

        <div className="pt-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-secondary shrink-0" />
            <span className="text-muted-foreground truncate">Freelancer Payouts</span>
          </div>
          <span className="font-semibold text-foreground tabular-nums shrink-0">
            {formatINR(freelancerPayouts)}
          </span>
        </div>
      </div>
    </CardBox>
  );
};
