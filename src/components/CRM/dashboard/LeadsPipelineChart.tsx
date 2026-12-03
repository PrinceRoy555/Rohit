import React from 'react';
import { DashboardPipelineStage } from '../../../types/crm';
import { ArrowRight } from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';

interface LeadsPipelineChartProps {
  stages?: DashboardPipelineStage[];
  conversionRate?: string;
  conversionRateTrend?: string | { text: string; tone: 'positive' | 'negative' | 'neutral' };
  onNavigateToLeads?: () => void;
}

const STAGE_COLOR_MAP: Record<string, string> = {
  new: '#5d87ff',
  contacted: '#49BEFF',
  qualified: '#8754EC',
  proposal_sent: '#0EA5E9',
  negotiation: '#F6B51E',
  won: '#13DEB9',
};

export const LeadsPipelineChart: React.FC<LeadsPipelineChartProps> = ({
  stages = [
    { stage: 'new', label: 'New Inquiry', count: 0, percentage: 0, color: '#5d87ff', dotColor: '#5d87ff' },
    { stage: 'contacted', label: 'Contacted', count: 0, percentage: 0, color: '#49BEFF', dotColor: '#49BEFF' },
    { stage: 'qualified', label: 'Qualified', count: 0, percentage: 0, color: '#8754EC', dotColor: '#8754EC' },
    { stage: 'proposal_sent', label: 'Proposal Sent', count: 0, percentage: 0, color: '#0EA5E9', dotColor: '#0EA5E9' },
    { stage: 'negotiation', label: 'Negotiation', count: 0, percentage: 0, color: '#F6B51E', dotColor: '#F6B51E' },
    { stage: 'won', label: 'Closed Won', count: 0, percentage: 0, color: '#13DEB9', dotColor: '#13DEB9' },
  ],
  conversionRate = '—',
  onNavigateToLeads,
}) => {
  const totalCount = stages.reduce((sum, s) => sum + s.count, 0);

  return (
    <CardBox className="p-0 flex flex-col justify-between h-full min-w-0 gap-0 overflow-hidden">
      <div>
        <div className="px-5 py-4 border-b border-ld flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h5 className="card-title text-[16px] truncate">Sales Pipeline</h5>
            <span className="text-[12px] font-semibold text-muted-foreground tabular-nums">
              {totalCount} leads
            </span>
          </div>
          {onNavigateToLeads && (
            <button
              type="button"
              onClick={onNavigateToLeads}
              className="text-[12.5px] font-semibold text-primary hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <span>Pipeline</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="p-5">
          {/* Proportion Bar */}
          <div className="h-2.5 w-full rounded-full bg-muted overflow-hidden flex gap-0.5 mb-3.5">
            {totalCount > 0 &&
              stages.map((st) => {
                if (st.count <= 0) return null;
                const color = STAGE_COLOR_MAP[st.stage] || '#5d87ff';
                const widthPct = (st.count / totalCount) * 100;
                return (
                  <div
                    key={st.stage}
                    style={{ width: `${Math.max(widthPct, 4)}%`, backgroundColor: color }}
                    className="h-full"
                    title={`${st.label}: ${st.count} (${st.percentage}%)`}
                  />
                );
              })}
          </div>

          <div className="divide-y divide-border text-[13px]">
            {stages.map((st) => {
              const color = STAGE_COLOR_MAP[st.stage] || '#5d87ff';
              return (
                <div key={st.stage} className="py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
                    <span className="text-foreground/85 font-medium truncate">{st.label}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums shrink-0">
                    <span className="font-bold text-foreground">{st.count}</span>
                    <span className="text-[12px] text-muted-foreground w-9 text-right">{st.percentage}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="px-5 py-3 border-t border-ld bg-muted/40 flex items-center justify-between text-[13px]">
        <span className="font-medium text-muted-foreground">Win Conversion</span>
        <span className="font-bold text-foreground tabular-nums">{conversionRate}</span>
      </div>
    </CardBox>
  );
};
