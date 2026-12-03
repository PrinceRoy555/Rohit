import React, { useMemo } from 'react';
import Chart from 'react-apexcharts';
import { ApexOptions } from 'apexcharts';
import { ArrowUpRight } from 'lucide-react';
import { CrmModuleId } from '../../../types/crm';
import { getStoredClients, getStoredProjects } from '../../../services/crmStorageService';
import { CardBox } from '../template-ui/CardBox';

interface ActiveClientsProjectsWidgetsProps {
  activeClientsCount: number;
  activeProjectsCount: number;
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  refreshKey?: string;
}

/**
 * Adapted directly from TailwindAdmin React Customers.tsx & Projects.tsx (MIT License):
 * Nested 2-column KPI cards featuring smooth cyan area sparkline and primary mini bar chart.
 */
export const ActiveClientsProjectsWidgets: React.FC<ActiveClientsProjectsWidgetsProps> = ({
  activeClientsCount,
  activeProjectsCount,
  onNavigateToModule,
  refreshKey,
}) => {
  const { clientTrend, totalClients, projectTrend, totalProjects } = useMemo(() => {
    const clients = getStoredClients();
    const projects = getStoredProjects();
    const now = new Date();
    const keys: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      keys.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }

    const cCounts = keys.map(
      (k) => clients.filter((c) => (c.createdAt || '').slice(0, 7) === k).length
    );
    const pCounts = keys.map(
      (k) => projects.filter((p) => (p.createdAt || '').slice(0, 7) === k).length
    );

    return {
      clientTrend: cCounts,
      totalClients: clients.length,
      projectTrend: pCounts,
      totalProjects: projects.length,
    };
  }, [refreshKey]);

  const sparkOptions: ApexOptions = {
    chart: {
      type: 'area',
      height: 62,
      sparkline: { enabled: true },
      fontFamily: 'inherit',
    },
    stroke: { curve: 'smooth', width: 2 },
    fill: {
      type: 'gradient',
      gradient: { opacityFrom: 0.25, opacityTo: 0.02 },
    },
    colors: ['#49beff'],
    yaxis: { min: 0, max: clientTrend.some((v) => v > 0) ? undefined : 10 },
    tooltip: {
      theme: 'dark',
      x: { show: false },
      y: { formatter: (val: number) => `${val} clients` },
    },
  };

  const miniBarOptions: ApexOptions = {
    chart: {
      type: 'bar',
      height: 62,
      sparkline: { enabled: true },
      fontFamily: 'inherit',
    },
    colors: ['#5d87ff'],
    plotOptions: {
      bar: {
        borderRadius: 3,
        columnWidth: '52%',
      },
    },
    yaxis: { min: 0, max: projectTrend.some((v) => v > 0) ? undefined : 10 },
    tooltip: {
      theme: 'dark',
      x: { show: false },
      y: { formatter: (val: number) => `${val} projects` },
    },
  };

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* Active Clients Widget (Customers.tsx) */}
      <div className="col-span-12 sm:col-span-6">
        <CardBox
          onClick={() => onNavigateToModule('clients')}
          className="p-0 h-full overflow-hidden flex flex-col justify-between cursor-pointer hover:border-primary/40 transition-colors"
        >
          <div className="p-5 pb-1">
            <p className="text-sm text-muted-foreground">Active Clients</p>
            <h4 className="my-1.5 text-2xl font-bold text-foreground tabular-nums">
              {activeClientsCount}
            </h4>
            <div className="flex items-center gap-2">
              <span className="rounded-full p-1 bg-lightsecondary text-secondary inline-flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {totalClients} total accounts
              </span>
            </div>
          </div>

          <div className="pt-1">
            <Chart
              options={sparkOptions}
              series={[{ name: 'Clients', data: clientTrend }]}
              type="area"
              height={62}
              width="100%"
            />
          </div>
        </CardBox>
      </div>

      {/* Active Projects Widget (Projects.tsx) */}
      <div className="col-span-12 sm:col-span-6">
        <CardBox
          onClick={() => onNavigateToModule('projects')}
          className="p-5 h-full flex flex-col justify-between cursor-pointer hover:border-primary/40 transition-colors"
        >
          <div>
            <p className="text-sm text-muted-foreground">Active Projects</p>
            <h4 className="my-1.5 text-2xl font-bold text-foreground tabular-nums">
              {activeProjectsCount}
            </h4>
            <div className="flex items-center gap-2">
              <span className="rounded-full p-1 bg-lightsuccess text-success inline-flex items-center justify-center">
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {totalProjects} total jobs
              </span>
            </div>
          </div>

          <div className="pt-2">
            <Chart
              options={miniBarOptions}
              series={[{ name: 'Projects', data: projectTrend }]}
              type="bar"
              height={62}
              width="100%"
            />
          </div>
        </CardBox>
      </div>
    </div>
  );
};
