import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Users,
  CheckCircle2,
  Clock,
  Download,
  Calendar,
  Filter,
  ShieldCheck,
  RefreshCw,
  FolderKanban,
  Receipt,
  CreditCard,
  Building,
  Target,
  Sparkles,
  ArrowUpRight,
  ArrowDownLeft,
  Database
} from 'lucide-react';
import { CrmReportDateRange } from '../../../../types/crm';
import {
  getComprehensiveReports,
  getFinancialSummary,
  initCrmStorage,
  subscribeCrmStore
} from '../../../../services/crmStorageService';
import {
  computeExtendedBusinessReports,
  computeProfitTargetSummary,
  exportRowsToExcelHtml
} from '../../../../services/crmBusinessEngine';
import { CrmPageHeader } from '../../shared/CrmPageHeader';
import { CrmMetricStrip } from '../../shared/CrmMetricStrip';

interface ReportsModuleProps {
  onNavigateToModule?: (moduleId: any) => void;
}

export const ReportsModule: React.FC<ReportsModuleProps> = ({ onNavigateToModule }) => {
  const [dateRange, setDateRange] = useState<CrmReportDateRange>('all');
  const [reports, setReports] = useState(getComprehensiveReports('all'));
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const loadReports = async () => {
    try {
      await initCrmStorage();
      setReports(getComprehensiveReports(dateRange));
    } catch (err) {
      console.error('Error loading CRM reports:', err);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadReports();

    const unsubscribe = subscribeCrmStore(() => {
      setReports(getComprehensiveReports(dateRange));
    });

    return () => {
      unsubscribe();
    };
  }, [dateRange]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadReports();
  };

  const extended = useMemo(() => computeExtendedBusinessReports(), [reports]);
  const profitTarget = useMemo(() => computeProfitTargetSummary(), [reports]);

  const handleExportExcel = () => {
    const headers = ['Category / Service', 'Projects', 'Revenue (INR)', 'Freelancer Cost (INR)', 'Direct Expenses (INR)', 'Profit (INR)', 'Margin (%)'];
    const rows = extended.serviceProfitability.map((s) => [
      s.service,
      s.projectCount,
      s.revenue,
      s.freelancerCost,
      s.directExpenses,
      s.profit,
      `${s.marginPct}%`
    ]);
    rows.push([
      'CONSOLIDATED CASH SUMMARY',
      reports.totalProjects,
      reports.totalCollected,
      reports.totalFreelancerPayouts,
      reports.totalOperatingExpenses,
      reports.netProfit,
      `${reports.profitMargin}%`
    ]);
    exportRowsToExcelHtml(
      `rohitwork_crm_profit_report_${dateRange}_${new Date().toISOString().split('T')[0]}.xls`,
      'Rohitwork CRM 2.0 Profit & Service Intelligence Report',
      headers,
      rows
    );
  };

  // CSV Export for CA and Accounting
  const handleExportCsv = () => {
    const lines = [
      ['Rohitwork Premium CRM — Performance & Financial Audit Report'],
      [`Generated At: ${new Date().toISOString()}`],
      [`Date Range Filter: ${dateRange.toUpperCase()}`],
      [''],
      ['FINANCIAL METRICS (INR)'],
      ['Total Invoiced Revenue', reports.totalInvoiced],
      ['Total Collected Inflows', reports.totalCollected],
      ['Outstanding Balance Due', reports.totalOutstanding],
      ['Total Freelancer Subcontractor Payouts', reports.totalFreelancerPayouts],
      ['Direct Studio Operating Expenses', reports.totalOperatingExpenses],
      ['Net Agency Profit / Cashflow', reports.netProfit],
      ['Profit Margin (%)', `${reports.profitMargin}%`],
      [''],
      ['SALES & FUNNEL CONVERSION'],
      ['Total Inquiries / Leads', reports.totalLeads],
      ['Qualified Prospects', reports.qualifiedLeads],
      ['Won Deals / Active Clients', reports.wonLeads],
      ['Lost Inquiries', reports.lostLeads],
      ['Conversion Rate (%)', `${reports.conversionRate}%`],
      [''],
      ['OPERATIONAL VELOCITY'],
      ['Total Projects in Scope', reports.totalProjects],
      ['Total Tasks Tracked', reports.totalTasks],
      ['Completed Tasks', reports.completedTasks],
      ['Task Completion Rate (%)', `${reports.taskCompletionRate}%`],
      [''],
      ['DATA ORIGIN DISCLOSURE'],
      ['Real Firestore Contact Inquiries', reports.firestoreLeadsCount],
      ['Verified Local Demo Records', reports.demoLeadsCount]
    ];

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      lines.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `rohitwork_crm_analytics_${dateRange}_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Page Header */}
      <CrmPageHeader
        title="Reports & Financial Analytics"
        subtitle="Executive cashflow performance, lead conversion funnel, and operational efficiency"
        icon={BarChart3}
        actions={
          <div className="flex items-center gap-2.5">
            {/* Date Range Selector */}
            <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 text-xs font-semibold">
              {[
                { id: '30d', label: '30 Days' },
                { id: '90d', label: 'Quarter' },
                { id: 'year', label: 'Year' },
                { id: 'all', label: 'All Time' }
              ].map((r) => (
                <button
                  key={r.id}
                  onClick={() => setDateRange(r.id as CrmReportDateRange)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer font-bold ${
                    dateRange === r.id
                      ? 'bg-white dark:bg-[#1c2536] text-[#5d87ff] dark:text-[#5d87ff] dark:text-[#5d87ff] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button
              onClick={handleRefresh}
              className={`p-2.5 rounded-xl border border-[#dfe5ef] dark:border-[#232732] bg-white dark:bg-[#1c2536] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer ${
                isRefreshing ? 'animate-spin text-[#5d87ff] dark:text-[#5d87ff]' : ''
              }`}
              title="Refresh Analytics"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={handleExportCsv}
              className="px-3 py-2 rounded-xl border border-[#dfe5ef] dark:border-[#232732] bg-white dark:bg-[#1c2536] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="px-3.5 py-2 rounded-xl bg-[#5d87ff] hover:bg-[#012CA3] dark:bg-[#5d87ff] dark:hover:bg-[#1D5AE0] text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Excel (.xls)</span>
            </button>
          </div>
        }
      />

      {/* 2. Compact Data Origin Strip + Consolidated Stripe Financial Metrics */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 rounded-md bg-[#F7F8FA] dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] text-[11.5px]">
        <div className="flex items-center gap-2 text-[#4B5366] dark:text-[#9EA7B8]">
          <Database className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
          <span className="font-medium text-[#0F1218] dark:text-[#F1F3F7]">Data Origin:</span>
          <span>Live Firestore records strictly separated from sandbox demo entries.</span>
        </div>
        <div className="flex items-center gap-3 tabular-nums">
          <span className="text-emerald-700 dark:text-emerald-400 font-medium">
            Cloud Leads: {reports.firestoreLeadsCount}
          </span>
          <span className="text-amber-700 dark:text-amber-400 font-medium">
            Demo: {reports.demoLeadsCount}
          </span>
        </div>
      </div>

      <CrmMetricStrip
        items={[
          { label: 'Total Invoiced Revenue', value: `₹${Math.round(reports.totalInvoiced || 0).toLocaleString('en-IN')}`, accent: 'blue', icon: Receipt },
          { label: 'Collected Inflows', value: `₹${Math.round(reports.totalCollected || 0).toLocaleString('en-IN')}`, accent: 'emerald', icon: ArrowDownLeft },
          {
            label: 'Net Agency Cashflow',
            value:
              reports.netProfit < 0
                ? `-₹${Math.round(Math.abs(reports.netProfit)).toLocaleString('en-IN')}`
                : `₹${Math.round(reports.netProfit || 0).toLocaleString('en-IN')}`,
            hint: `${reports.profitMargin}% margin`,
            accent: reports.netProfit >= 0 ? 'emerald' : 'rose',
            icon: TrendingUp,
          },
          { label: 'Outstanding Balances', value: `₹${Math.round(reports.totalOutstanding || 0).toLocaleString('en-IN')}`, accent: reports.totalOutstanding > 0 ? 'amber' : 'default', icon: Clock },
        ]}
      />

      {/* 4. Two-Column Breakdown: Cashflow Comparison & Lead Conversion Funnel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column (6 Cols): Cashflow Breakdown */}
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#DCE4F0] dark:border-slate-700/60 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
              <CreditCard className="w-4.5 h-4.5 text-[#5d87ff] dark:text-[#5d87ff]" />
              <span>Cashflow &amp; Cost Allocation</span>
            </h3>
            <span className="text-[12px] font-medium text-[#64748B] dark:text-[#94A3B8]">
              Net profit breakdown
            </span>
          </div>

          {/* Visual Stack Bar */}
          <div className="space-y-3 pt-2">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  <span>Client Collections (+ Received)</span>
                </span>
                <span className="font-mono">₹{reports.totalCollected.toLocaleString('en-IN')}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span className="text-[#5d87ff] dark:text-[#5d87ff] flex items-center gap-1">
                  <ArrowUpRight className="w-3.5 h-3.5" />
                  <span>Freelancer Subcontractor Payouts (-)</span>
                </span>
                <span className="font-mono">₹{reports.totalFreelancerPayouts.toLocaleString('en-IN')}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#5d87ff] rounded-full"
                  style={{
                    width: `${reports.totalCollected > 0 ? Math.min(100, Math.round((reports.totalFreelancerPayouts / reports.totalCollected) * 100)) : 0}%`
                  }}
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-semibold mb-1">
                <span className="text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <Building className="w-3.5 h-3.5" />
                  <span>Studio Operating Overhead (-)</span>
                </span>
                <span className="font-mono">₹{reports.totalOperatingExpenses.toLocaleString('en-IN')}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2.5 rounded-full overflow-hidden">
                <div
                  className="h-full bg-rose-500 rounded-full"
                  style={{
                    width: `${reports.totalCollected > 0 ? Math.min(100, Math.round((reports.totalOperatingExpenses / reports.totalCollected) * 100)) : 0}%`
                  }}
                />
              </div>
            </div>
          </div>

          {/* Net Cashflow Summary Box */}
          <div className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131720] border border-[#DCE4F0] dark:border-slate-700/70 flex items-center justify-between">
            <span className="text-[13px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
              Net Retained Studio Profit
            </span>
            <span className={`text-[16px] font-extrabold tabular-nums ${reports.netProfit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {reports.netProfit < 0
                ? `-₹${Math.round(Math.abs(reports.netProfit)).toLocaleString('en-IN')}`
                : `₹${Math.round(reports.netProfit || 0).toLocaleString('en-IN')}`}
            </span>
          </div>
        </div>

        {/* Right Column (6 Cols): Sales Funnel & Conversion Velocity */}
        <div className="lg:col-span-6 p-5 sm:p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#DCE4F0] dark:border-slate-700/60 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
              <Target className="w-4.5 h-4.5 text-emerald-500" />
              <span>Lead Conversion Funnel</span>
            </h3>
            <span className="text-[12.5px] font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {reports.conversionRate}% Conversion Rate
            </span>
          </div>

          <div className="space-y-3 pt-2">
            {/* Step 1: Total Leads */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-400">1. Total Inquiries Captured</span>
                <span className="font-bold text-slate-900 dark:text-white">{reports.totalLeads}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500 rounded-full" style={{ width: '100%' }} />
              </div>
            </div>

            {/* Step 2: Qualified Leads */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-400">2. Qualified Prospects</span>
                <span className="font-bold text-slate-900 dark:text-white">{reports.qualifiedLeads}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0EA5E9] rounded-full"
                  style={{ width: `${reports.totalLeads > 0 ? Math.round((reports.qualifiedLeads / reports.totalLeads) * 100) : 0}%` }}
                />
              </div>
            </div>

            {/* Step 3: Won Deals */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-400">3. Won & Converted Clients</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400">{reports.wonLeads}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${Math.round((reports.wonLeads / reports.totalLeads) * 100)}%` }}
                />
              </div>
            </div>

            {/* Step 4: Lost */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-400">4. Unconverted / Dropped</span>
                <span className="font-bold text-slate-400">{reports.lostLeads}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-slate-400 rounded-full"
                  style={{ width: `${Math.round((reports.lostLeads / reports.totalLeads) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-[11px] text-emerald-800 dark:text-emerald-300">
            High conversion velocity supported by rapid AI WhatsApp draft responses and formal scope proposals.
          </div>
        </div>
      </div>

      {/* 5. Acquisition Sources & Operational Velocity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Acquisition Sources (6 Cols) */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
          <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <Users className="w-4 h-4 text-blue-500" />
            <span>Lead Acquisition Channels</span>
          </h3>

          <div className="space-y-2.5">
            {Object.entries(reports.sourceMap).map(([source, count]) => {
              const numericCount = Number(count) || 0;
              const pct = reports.totalLeads > 0 ? Math.round((numericCount / reports.totalLeads) * 100) || 0 : 0;
              return (
                <div key={source} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 truncate max-w-[200px]">
                      {source}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono text-[11px]">
                      {numericCount} ({pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Operational & Task Completion (6 Cols) */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <FolderKanban className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
              <span>Project & Task Execution Velocity</span>
            </h3>
            <span className="text-xs font-bold text-[#5d87ff] dark:text-[#5d87ff]">
              {reports.taskCompletionRate}% Completed
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-[#dfe5ef] dark:border-[#232732]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Total Projects</div>
              <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                {reports.totalProjects}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Commercial creative briefs</div>
            </div>

            <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-[#dfe5ef] dark:border-[#232732]">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">Completed Tasks</div>
              <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {reports.completedTasks} / {reports.totalTasks}
              </div>
              <div className="text-[10px] text-slate-400 mt-0.5">Subtasks and milestones</div>
            </div>
          </div>

          {/* Project Status Badges */}
          <div className="pt-2">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Projects by Stage:
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              {Object.entries(reports.projectStatusMap).map(([st, count]) => (
                <span
                  key={st}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-medium border border-slate-200 dark:border-slate-700"
                >
                  <span className="capitalize">{st.replace('_', ' ')}</span>: <strong>{count}</strong>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 6. CRM 2.0 Extended Analytics: Service Profitability, Client Revenue, Freelancer Cost & Monthly Target History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Service-Wise Profit */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>Service-wise Profit & Margin</span>
            </h3>
            <span className="text-[11px] text-slate-400">Est. vs Realized INR</span>
          </div>
          {extended.serviceProfitability.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No active projects logged yet for service breakdown.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="py-2 pr-2">Service</th>
                    <th className="py-2 px-2 text-right">Rev (₹)</th>
                    <th className="py-2 px-2 text-right">Costs (₹)</th>
                    <th className="py-2 pl-2 text-right">Profit (%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {extended.serviceProfitability.slice(0, 6).map((row) => (
                    <tr key={row.service}>
                      <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200 truncate max-w-[160px]">
                        {row.service} ({row.projectCount})
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums">₹{row.revenue.toLocaleString('en-IN')}</td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-500">
                        ₹{(row.freelancerCost + row.directExpenses).toLocaleString('en-IN')}
                      </td>
                      <td
                        className={`py-2 pl-2 text-right font-bold tabular-nums ${
                          row.profit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        ₹{row.profit.toLocaleString('en-IN')} ({row.marginPct}%)
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Monthly Profit Target History */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
              <span>Monthly Profit vs Goal (₹{profitTarget.monthlyTarget.toLocaleString('en-IN')})</span>
            </h3>
            <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              Repeat Clients: {extended.repeatClientsCount} ({extended.repeatOrderRatePct}%)
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px]">
                  <th className="py-2 pr-2">Month</th>
                  <th className="py-2 px-2 text-right">Collected (₹)</th>
                  <th className="py-2 px-2 text-right">Outflows (₹)</th>
                  <th className="py-2 pl-2 text-right">Net Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {profitTarget.monthlyHistory.map((m) => (
                  <tr key={m.month}>
                    <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200">{m.month}</td>
                    <td className="py-2 px-2 text-right tabular-nums">₹{m.revenue.toLocaleString('en-IN')}</td>
                    <td className="py-2 px-2 text-right tabular-nums text-slate-500">₹{m.costs.toLocaleString('en-IN')}</td>
                    <td
                      className={`py-2 pl-2 text-right font-bold tabular-nums ${
                        m.profit >= m.target
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : m.profit >= 0
                          ? 'text-[#5d87ff] dark:text-[#5d87ff]'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      ₹{m.profit.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Client-wise Revenue */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Building className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
              <span>Client-wise Revenue & Repeat Accounts</span>
            </h3>
          </div>
          {extended.clientRevenueBreakdown.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No client accounts recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="py-2 pr-2">Client</th>
                    <th className="py-2 px-2 text-right">Billed (₹)</th>
                    <th className="py-2 px-2 text-right">Collected (₹)</th>
                    <th className="py-2 pl-2 text-right">Due (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {extended.clientRevenueBreakdown.slice(0, 6).map((c) => (
                    <tr key={c.clientId}>
                      <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200">
                        {c.clientName}{' '}
                        {c.repeatClient && (
                          <span className="ml-1 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold">
                            Repeat
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-2 text-right tabular-nums">₹{c.totalBilled.toLocaleString('en-IN')}</td>
                      <td className="py-2 px-2 text-right tabular-nums text-emerald-600 dark:text-emerald-400 font-semibold">
                        ₹{c.totalCollected.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums text-amber-600 dark:text-amber-400">
                        ₹{c.outstanding.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Freelancer-wise Cost & Pending Settlement */}
        <div className="lg:col-span-6 p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-500" />
              <span>Freelancer-wise Cost & Payout Balance</span>
            </h3>
          </div>
          {extended.freelancerCostBreakdown.length === 0 ? (
            <p className="text-xs text-slate-400 py-4">No freelancer records registered yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 uppercase text-[10px]">
                    <th className="py-2 pr-2">Freelancer</th>
                    <th className="py-2 px-2 text-right">Projects</th>
                    <th className="py-2 px-2 text-right">Paid (₹)</th>
                    <th className="py-2 pl-2 text-right">Pending (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                  {extended.freelancerCostBreakdown.slice(0, 6).map((f) => (
                    <tr key={f.freelancerId}>
                      <td className="py-2 pr-2 font-medium text-slate-800 dark:text-slate-200">{f.freelancerName}</td>
                      <td className="py-2 px-2 text-right tabular-nums">{f.projectsAssigned}</td>
                      <td className="py-2 px-2 text-right tabular-nums text-slate-600 dark:text-slate-300">
                        ₹{f.paidTotal.toLocaleString('en-IN')}
                      </td>
                      <td className="py-2 pl-2 text-right tabular-nums font-bold text-amber-600 dark:text-amber-400">
                        ₹{f.pendingBalance.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
