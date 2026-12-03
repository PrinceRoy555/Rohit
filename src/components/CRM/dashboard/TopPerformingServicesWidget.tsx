import React, { useMemo } from 'react';
import { CrmModuleId } from '../../../types/crm';
import {
  getStoredInvoices,
  getStoredProjects,
} from '../../../services/crmStorageService';
import { CardBox } from '../template-ui/CardBox';
import piggyImg from '../template-ui/assets/piggy.png';

interface TopPerformingServicesWidgetProps {
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  refreshKey?: string;
}

const formatINR = (n: number) => `₹${Math.round(n || 0).toLocaleString('en-IN')}`;

/**
 * Adapted directly from TailwindAdmin React BestSellingProducts.tsx (MIT License):
 * Signature #5d87ff blue header + piggy bank artwork + crisp inner card with thin progress tracks.
 */
export const TopPerformingServicesWidget: React.FC<TopPerformingServicesWidgetProps> = ({
  onNavigateToModule,
  refreshKey,
}) => {
  const services = useMemo(() => {
    const projects = getStoredProjects();
    const invoices = getStoredInvoices();
    const revMap: Record<string, number> = {};

    for (const proj of projects) {
      const key = proj.serviceCategory || proj.title || 'Digital Services';
      const val = Number(proj.budget) || 0;
      if (val > 0) revMap[key] = (revMap[key] || 0) + val;
    }

    if (Object.keys(revMap).length === 0) {
      for (const inv of invoices) {
        const key = inv.projectTitle || inv.items?.[0]?.description || inv.invoiceNumber || 'Agency Invoice';
        const val = Number(inv.amountPaid || inv.total || inv.totalAmount) || 0;
        if (val > 0) revMap[key] = (revMap[key] || 0) + val;
      }
    }

    const entries = Object.entries(revMap).sort((a, b) => b[1] - a[1]);
    const total = entries.reduce((sum, [, v]) => sum + v, 0);

    return entries.slice(0, 2).map(([name, amount], idx) => ({
      name,
      amount,
      pct: total > 0 ? Math.min(100, Math.round((amount / total) * 100)) : 0,
      isSecondary: idx === 1,
    }));
  }, [refreshKey]);

  return (
    <CardBox className="p-0 overflow-hidden h-full border-0 bg-primary rounded-[12px] flex flex-col justify-between">
      {/* Blue Header & Piggy Bank Illustration */}
      <div className="p-6 pb-0 bg-primary text-white">
        <h5 className="text-lg font-semibold text-white">Top Performing Services</h5>
        <p className="text-sm text-white/85 mt-0.5">Service Revenue Overview</p>
        <div className="flex justify-center mt-3">
          <img
            src={piggyImg}
            alt="Service revenue illustration"
            className="h-[132px] w-auto object-contain select-none"
          />
        </div>
      </div>

      {/* Inner Summary Card matching BestSellingProducts */}
      <div className="px-2 pb-2 bg-primary">
        <div className="p-5 rounded-[12px] bg-card text-foreground shadow-sm border border-border">
          {services.length === 0 ? (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div>
                    <h6 className="text-sm font-semibold text-foreground">No service revenue yet</h6>
                    <p className="text-xs text-muted-foreground tabular-nums">₹0 recorded</p>
                  </div>
                  <span className="bg-lightprimary text-primary text-xs font-semibold px-2.5 py-1 rounded-md">
                    0%
                  </span>
                </div>
                <div className="relative h-1 w-full rounded-full bg-muted overflow-hidden">
                  <div className="h-full bg-primary rounded-full" style={{ width: '0%' }} />
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateToModule('quotations')}
                className="w-full text-left text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                Create quotation or invoice to track service performance →
              </button>
            </div>
          ) : (
            <div className="space-y-5">
              {services.map((srv) => (
                <div key={srv.name}>
                  <div className="flex items-center justify-between gap-3 mb-2">
                    <div className="min-w-0">
                      <h6 className="text-sm font-semibold text-foreground truncate">
                        {srv.name}
                      </h6>
                      <p className="text-xs text-muted-foreground tabular-nums mt-0.5">
                        {formatINR(srv.amount)}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md shrink-0 tabular-nums ${
                        srv.isSecondary
                          ? 'bg-lightsecondary text-secondary'
                          : 'bg-lightprimary text-primary'
                      }`}
                    >
                      {srv.pct}%
                    </span>
                  </div>
                  <div className="relative h-1 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        srv.isSecondary ? 'bg-secondary' : 'bg-primary'
                      }`}
                      style={{ width: `${srv.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </CardBox>
  );
};
