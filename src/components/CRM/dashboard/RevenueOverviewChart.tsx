import React, { useState, useMemo } from 'react';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { DashboardRevenueOverview } from '../../../types/crm';
import { CardBox } from '../template-ui/CardBox';
import { Button } from '../template-ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../template-ui/select';

interface RevenueOverviewChartProps {
  overview?: DashboardRevenueOverview;
  onNavigateToFinancials?: () => void;
}

/**
 * Ported directly from TailwindAdmin React RevenueUpdate.tsx (MIT License),
 * rendering ApexCharts rounded bar comparison for Collected Revenue vs Pending Receivables.
 */
export const RevenueOverviewChart: React.FC<RevenueOverviewChartProps> = ({
  overview,
  onNavigateToFinancials,
}) => {
  const [selectedRange, setSelectedRange] = useState<'6m' | '3m'>('6m');

  const allMonths = overview?.months || ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const allReceived = overview?.receivedData || [0, 0, 0, 0, 0, 0];
  const allOutstanding = overview?.outstandingData || [0, 0, 0, 0, 0, 0];

  const sliceCount = selectedRange === '3m' ? 3 : allMonths.length;
  const months = allMonths.slice(-sliceCount);
  const receivedData = allReceived.slice(-sliceCount);
  const outstandingData = allOutstanding.slice(-sliceCount);

  const periodReceived = useMemo(
    () => receivedData.reduce((acc, v) => acc + v, 0),
    [receivedData]
  );
  const periodOutstanding = useMemo(
    () => outstandingData.reduce((acc, v) => acc + v, 0),
    [outstandingData]
  );

  const hasCashflowData = periodReceived > 0 || periodOutstanding > 0;
  const formatFullINR = (val: number) => `₹${Math.round(Math.abs(val) || 0).toLocaleString('en-IN')}`;

  const chartOptions: ApexOptions = {
    chart: {
      toolbar: { show: false },
      type: 'bar',
      fontFamily: 'inherit',
      foreColor: '#7C8FAC',
      height: 295,
      stacked: true,
    },
    colors: ['var(--primary)', 'var(--secondary)'],
    plotOptions: {
      bar: {
        horizontal: false,
        barHeight: '60%',
        columnWidth: '22%',
        borderRadius: 6,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'all',
      },
    },
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: {
      borderColor: 'rgba(124, 143, 172, 0.14)',
      strokeDashArray: 3,
      xaxis: { lines: { show: false } },
    },
    xaxis: {
      categories: months,
      axisBorder: { show: false },
      axisTicks: { show: false },
    },
    yaxis: {
      min: hasCashflowData ? undefined : 0,
      max: hasCashflowData ? undefined : 50000,
      tickAmount: 4,
      labels: {
        formatter: (val: number) => {
          const abs = Math.abs(val);
          const sign = val < 0 ? '-' : '';
          if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(1)}L`;
          if (abs >= 1000) return `${sign}₹${Math.round(abs / 1000)}k`;
          return `${sign}₹${Math.round(abs)}`;
        },
      },
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val: number) => formatFullINR(val),
      },
    },
  };

  // Match TailwindAdmin RevenueUpdate diverging stacked visual when due exists
  const chartSeries: NonNullable<ApexOptions['series']> = [
    { name: 'Collected Revenue', data: receivedData },
    { name: 'Pending Receivables', data: outstandingData.map((v) => -Math.abs(v)) },
  ];

  return (
    <CardBox className="p-6 pb-2 h-full flex flex-col justify-between">
      {/* Header matching RevenueUpdate.tsx */}
      <div className="sm:flex items-center justify-between gap-3 mb-2">
        <div>
          <h5 className="card-title text-lg font-semibold">Revenue updates</h5>
          <p className="text-sm text-muted-foreground mt-0.5 tabular-nums">
            Overview of Profit · Collected {formatFullINR(periodReceived)} · Due {formatFullINR(periodOutstanding)}
            {!hasCashflowData ? ' (No recorded period cashflow yet)' : ''}
          </p>
        </div>

        <div className="flex items-center gap-2 sm:mt-0 mt-3">
          <Select value={selectedRange} onValueChange={(v) => setSelectedRange(v as '6m' | '3m')}>
            <SelectTrigger className="w-[140px] h-9 rounded-lg border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="6m">Last 6 Months</SelectItem>
              <SelectItem value="3m">Last 3 Months</SelectItem>
            </SelectContent>
          </Select>

          {onNavigateToFinancials && (
            <Button
              type="button"
              variant="lightprimary"
              size="sm"
              onClick={onNavigateToFinancials}
              className="h-9 px-3"
            >
              Report
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-bars -mx-2 pt-2">
        <Chart options={chartOptions} series={chartSeries} type="bar" height={295} width="100%" />
      </div>
    </CardBox>
  );
};
