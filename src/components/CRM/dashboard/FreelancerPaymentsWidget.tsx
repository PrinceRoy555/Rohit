import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { LayoutGrid } from 'lucide-react';
import { CrmModuleId } from '../../../types/crm';
import { getStoredPayments, getFinancialSummary } from '../../../services/crmStorageService';
import { CardBox } from '../template-ui/CardBox';

interface FreelancerPaymentsWidgetProps {
  monthlyProfit: number;
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  refreshKey?: string;
}

const formatINR = (n: number) => {
  const val = Math.round(n || 0);
  return val < 0 ? `-₹${Math.abs(val).toLocaleString('en-IN')}` : `₹${val.toLocaleString('en-IN')}`;
};

/**
 * Adapted directly from TailwindAdmin React EmployeeSalary.tsx (MIT License):
 * Rounded monthly column bars + dual stat footer connected to live Freelancer Payouts & Profit.
 */
export const FreelancerPaymentsWidget: React.FC<FreelancerPaymentsWidgetProps> = ({
  monthlyProfit,
  onNavigateToModule,
  refreshKey,
}) => {
  const { months, seriesData, totalPayouts, maxIndex } = useMemo(() => {
    const payments = getStoredPayments().filter(
      (p) => p.paymentType === 'freelancer_payout' && p.status === 'completed'
    );
    const fin = getFinancialSummary();

    const monthLabels: string[] = [];
    const monthKeys: string[] = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthLabels.push(d.toLocaleDateString('en-IN', { month: 'short' }));
      monthKeys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }

    const totalsByMonth: Record<string, number> = {};
    for (const k of monthKeys) totalsByMonth[k] = 0;

    for (const pay of payments) {
      const dateStr = (pay.paymentDate || pay.createdAt || '').slice(0, 7);
      if (dateStr in totalsByMonth) {
        totalsByMonth[dateStr] += Number(pay.amount) || 0;
      }
    }

    const data = monthKeys.map((k) => Math.round(totalsByMonth[k] || 0));
    let peakIdx = data.length - 1;
    let peakVal = -1;
    data.forEach((v, idx) => {
      if (v > peakVal) {
        peakVal = v;
        peakIdx = idx;
      }
    });

    return {
      months: monthLabels,
      seriesData: data,
      totalPayouts: fin.totalFreelancerPayouts || 0,
      maxIndex: peakIdx,
    };
  }, [refreshKey]);

  const hasPayouts = seriesData.some((v) => v > 0);

  const chartOptions: ApexOptions = {
    chart: {
      type: 'bar',
      height: 230,
      fontFamily: 'inherit',
      toolbar: { show: false },
    },
    colors: months.map((_, idx) =>
      idx === maxIndex && hasPayouts ? '#5d87ff' : 'rgba(93, 135, 255, 0.18)'
    ),
    plotOptions: {
      bar: {
        borderRadius: 5,
        columnWidth: '48%',
        distributed: true,
        borderRadiusApplication: 'end',
      },
    },
    dataLabels: { enabled: false },
    legend: { show: false },
    grid: { show: false },
    xaxis: {
      categories: months,
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: { colors: '#7C8FAC', fontSize: '12px' },
      },
    },
    yaxis: {
      show: false,
      min: 0,
      max: hasPayouts ? undefined : 20000,
    },
    tooltip: {
      theme: 'dark',
      y: {
        formatter: (val: number) => formatINR(val),
      },
    },
  };

  return (
    <CardBox className="p-0 h-full flex flex-col justify-between">
      <div className="p-6 pb-0">
        <h5 className="card-title text-lg font-semibold">Freelancer Payments</h5>
        <p className="text-sm text-muted-foreground mt-0.5">
          {hasPayouts ? 'Monthly freelancer payout history' : 'No payouts recorded this period'}
        </p>
      </div>

      <div className="px-2 pt-2">
        <Chart
          options={chartOptions}
          series={[{ name: 'Freelancer Payouts', data: seriesData }]}
          type="bar"
          height={230}
          width="100%"
        />
      </div>

      <div className="flex items-center justify-between gap-3 p-6 pt-2">
        <button
          type="button"
          onClick={() => onNavigateToModule('freelancers')}
          className="flex gap-3 items-center text-left group cursor-pointer"
        >
          <div className="bg-lightprimary text-primary h-10 w-10 flex justify-center items-center rounded-md shrink-0">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Payouts</p>
            <h6 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors tabular-nums">
              {formatINR(totalPayouts)}
            </h6>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigateToModule('reports')}
          className="flex gap-3 items-center text-left group cursor-pointer"
        >
          <div className="bg-muted text-muted-foreground h-10 w-10 flex justify-center items-center rounded-md shrink-0">
            <LayoutGrid className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Profit</p>
            <h6 className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors tabular-nums">
              {formatINR(monthlyProfit)}
            </h6>
          </div>
        </button>
      </div>
    </CardBox>
  );
};
