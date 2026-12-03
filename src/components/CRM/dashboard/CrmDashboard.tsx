import React, { useState, useEffect, useCallback } from 'react';
import { CrmDashboardMetrics, CrmLead, CrmModuleId } from '../../../types/crm';
import { getCrmDashboardMetrics } from '../../../services/crmService';
import { subscribeCrmStore } from '../../../services/crmStorageService';
import { computeProfitTargetSummary } from '../../../services/crmBusinessEngine';
import { getAdminProfile } from '../../../services/crmProfileService';
import { AdminUserProfile } from '../../../types/crmProfile';
import { CrmAvatar } from '../profile/CrmAvatar';
import { CardBox } from '../template-ui/CardBox';
import { CrmStatCard } from './CrmStatCard';
import { RevenueOverviewChart } from './RevenueOverviewChart';
import { ProfitAndCollectionsCards } from './ProfitAndCollectionsCards';
import { FreelancerPaymentsWidget } from './FreelancerPaymentsWidget';
import { ActiveClientsProjectsWidgets } from './ActiveClientsProjectsWidgets';
import { OwnerAndTeamWidget } from './OwnerAndTeamWidget';
import { TopPerformingServicesWidget } from './TopPerformingServicesWidget';
import { RecentActivitySection } from './RecentActivitySection';
import { MyDayPerformanceTable } from './MyDayPerformanceTable';
import {
  AlertTriangle,
  Users,
  Zap,
  UserCheck,
  Layers,
  CheckSquare,
  IndianRupee,
  CreditCard,
  Wallet,
} from 'lucide-react';

// Welcome artwork preserved cleanly
import customerSupportImg from '../template-ui/assets/customer-support-img.png';

interface CrmDashboardProps {
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  onOpenLeadDetail?: (lead: CrmLead) => void;
}

/**
 * Rohitwork CRM Executive Dashboard:
 * - Preserves ProfileWelcome + all TailwindAdmin Modern widgets & grid composition
 * - Features the 8 Premium KPI Cards (4x2 Grid) connected strictly to live CRM metrics.
 */
export const CrmDashboard: React.FC<CrmDashboardProps> = ({
  onNavigateToModule,
}) => {
  const [metrics, setMetrics] = useState<CrmDashboardMetrics>({
    totalLeads: 0,
    newLeads: 0,
    activeClientsCount: 0,
    activeProjectsCount: 0,
    pendingTasksCount: 0,
    monthlyRevenue: 0,
    outstandingPayments: 0,
    freelancerPayoutsDue: 0,
    recentLeads: [],
    upcomingFollowUps: [],
    servicesBreakdown: [],
    leadSourcesBreakdown: [],
    lastUpdated: 'Syncing...',
    isFirestoreConnected: true,
  });

  const [adminProfile, setAdminProfile] = useState<AdminUserProfile>(getAdminProfile());
  const [storeVersion, setStoreVersion] = useState(0);

  const fetchMetrics = useCallback(async () => {
    try {
      const data = await getCrmDashboardMetrics();
      setMetrics(data);
      setStoreVersion((v) => v + 1);
    } catch (err) {
      console.error('Failed to load CRM dashboard metrics:', err);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
    const unsub = subscribeCrmStore(() => {
      setStoreVersion((v) => v + 1);
      fetchMetrics();
    });
    const handleProfile = () => setAdminProfile(getAdminProfile());
    window.addEventListener('rohitwork-profile-updated', handleProfile);
    const timer = setInterval(() => fetchMetrics(), 120000);
    return () => {
      unsub();
      window.removeEventListener('rohitwork-profile-updated', handleProfile);
      clearInterval(timer);
    };
  }, [fetchMetrics]);

  const formatINR = (amount: number) => {
    const val = Math.round(amount || 0);
    return val < 0
      ? `-₹${Math.abs(val).toLocaleString('en-IN')}`
      : `₹${val.toLocaleString('en-IN')}`;
  };

  const profitSummary = computeProfitTargetSummary();

  // Only show LIVE when genuinely connected to Firestore and not running an isolated local preview sandbox
  const isLocalPreview =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('preview') === 'true';
  const isLiveConnected = Boolean(metrics.isFirestoreConnected && !isLocalPreview && metrics.lastUpdated !== 'Syncing...');

  return (
    <div className="grid grid-cols-12 gap-6">
      {/* ProfileWelcome Banner */}
      <div className="col-span-12">
        <CardBox className="p-6 bg-lightsecondary dark:bg-lightsecondary border-none shadow-none rounded-lg relative overflow-hidden">
          <div className="grid grid-cols-12 items-center">
            <div className="col-span-12 sm:col-span-8">
              <div className="flex items-center gap-4">
                <CrmAvatar
                  profile={adminProfile}
                  size="lg"
                  showPresence={false}
                  borderStyle="none"
                />
                <div className="min-w-0">
                  <h5 className="text-lg font-semibold text-foreground leading-snug">
                    Welcome back! {adminProfile.displayName || 'Rohit Verma'} 👋
                  </h5>
                  <p className="text-sm text-muted-foreground mt-0.5 truncate">
                    Check your reports
                  </p>
                </div>
              </div>
            </div>

            <div className="hidden sm:block sm:col-span-4">
              <div className="absolute right-6 bottom-0 pointer-events-none">
                <img
                  src={customerSupportImg}
                  alt="Rohitwork Workspace"
                  width={145}
                  height={95}
                  className="block"
                />
              </div>
            </div>
          </div>
        </CardBox>
      </div>

      {!metrics.isFirestoreConnected && (
        <div className="col-span-12 px-4 py-2.5 rounded-lg bg-lightwarning border border-warning/30 flex items-center gap-2 text-xs font-medium text-warningemphasis">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Firestore offline — showing local cached workspace data.</span>
        </div>
      )}

      {/* Row 1 & Row 2: 8 Premium KPI Cards (4 Columns x 2 Rows) */}
      <div className="col-span-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Card 01: Total Inquiries */}
          <CrmStatCard
            title="Total Inquiries"
            value={metrics.totalLeads}
            icon={Users}
            colorScheme="blue"
            badgeType="live"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.totalLeads?.text || '—'}
            trendDirection={metrics.kpiTrends?.totalLeads?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.totalLeads?.sparklineData}
            sublabel="Deduplicated customer leads"
            actionText="Open Leads →"
            onAction={() => onNavigateToModule('leads')}
            onClick={() => onNavigateToModule('leads')}
          />

          {/* Card 02: New Inquiries */}
          <CrmStatCard
            title="New Inquiries"
            value={metrics.newLeads}
            icon={Zap}
            colorScheme="purple"
            badgeType="action_req"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.newLeads?.text || '—'}
            trendDirection={metrics.kpiTrends?.newLeads?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.newLeads?.sparklineData}
            sublabel="Awaiting response"
            actionText={metrics.newLeads > 0 ? `${metrics.newLeads} Unread →` : 'Open Inbox →'}
            onAction={() => onNavigateToModule('leads')}
            onClick={() => onNavigateToModule('leads')}
          />

          {/* Card 03: Active Clients */}
          <CrmStatCard
            title="Active Clients"
            value={metrics.activeClientsCount}
            icon={UserCheck}
            colorScheme="cyan"
            badgeType="live"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.activeClients?.text || '—'}
            trendDirection={metrics.kpiTrends?.activeClients?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.activeClients?.sparklineData}
            sublabel="Client Directory"
            actionText="View Clients →"
            onAction={() => onNavigateToModule('clients')}
            onClick={() => onNavigateToModule('clients')}
          />

          {/* Card 04: Active Projects */}
          <CrmStatCard
            title="Active Projects"
            value={metrics.activeProjectsCount}
            icon={Layers}
            colorScheme="indigo"
            badgeType="live"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.activeProjects?.text || '—'}
            trendDirection={metrics.kpiTrends?.activeProjects?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.activeProjects?.sparklineData}
            sublabel="Creative Deliverables"
            actionText="Live Tracker →"
            onAction={() => onNavigateToModule('projects')}
            onClick={() => onNavigateToModule('projects')}
          />

          {/* Card 05: Pending Tasks */}
          <CrmStatCard
            title="Pending Tasks"
            value={metrics.pendingTasksCount}
            icon={CheckSquare}
            colorScheme="violet"
            badgeType="live"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.pendingTasks?.text || '—'}
            trendDirection={metrics.kpiTrends?.pendingTasks?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.pendingTasks?.sparklineData}
            sublabel="Active To-Do & Review"
            actionText="View Tasks →"
            onAction={() => onNavigateToModule('tasks')}
            onClick={() => onNavigateToModule('tasks')}
          />

          {/* Card 06: Received Revenue */}
          <CrmStatCard
            title="Received Revenue"
            value={formatINR(metrics.monthlyRevenue)}
            icon={IndianRupee}
            colorScheme="emerald"
            badgeType="live"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.monthlyRevenue?.text || '—'}
            trendDirection={metrics.kpiTrends?.monthlyRevenue?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.monthlyRevenue?.sparklineData}
            sublabel="Client Collections"
            actionText="Collected Inflow →"
            onAction={() => onNavigateToModule('payments')}
            onClick={() => onNavigateToModule('payments')}
          />

          {/* Card 07: Outstanding Balances */}
          <CrmStatCard
            title="Outstanding Balances"
            value={formatINR(metrics.outstandingPayments)}
            icon={CreditCard}
            colorScheme="amber"
            badgeType="live"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.outstandingPayments?.text || '—'}
            trendDirection={metrics.kpiTrends?.outstandingPayments?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.outstandingPayments?.sparklineData}
            sublabel="Invoices Due"
            actionText="Active Receivables →"
            onAction={() => onNavigateToModule('invoices')}
            onClick={() => onNavigateToModule('invoices')}
          />

          {/* Card 08: Freelancer Payouts Due */}
          <CrmStatCard
            title="Freelancer Payouts Due"
            value={formatINR(metrics.freelancerPayoutsDue)}
            icon={Wallet}
            colorScheme="pink"
            badgeType="live"
            isLiveConnected={isLiveConnected}
            trendText={metrics.kpiTrends?.freelancerPayouts?.text || '—'}
            trendDirection={metrics.kpiTrends?.freelancerPayouts?.direction || 'neutral'}
            sparklineData={metrics.kpiTrends?.freelancerPayouts?.sparklineData}
            sublabel="Pending subcontractor payouts"
            actionText="View Payouts →"
            onAction={() => onNavigateToModule('freelancers')}
            onClick={() => onNavigateToModule('freelancers')}
          />
        </div>
      </div>

      {/* Row 3: Revenue Updates (8 cols) + Profit Goal & Monthly Collections (4 cols) */}
      <div className="col-span-12 lg:col-span-8 min-w-0">
        <RevenueOverviewChart
          overview={metrics.revenueOverview}
          onNavigateToFinancials={() => onNavigateToModule('payments')}
        />
      </div>

      <div className="col-span-12 lg:col-span-4 min-w-0">
        <ProfitAndCollectionsCards
          monthlyProfit={profitSummary.thisMonthProfit}
          monthlyGoal={profitSummary.monthlyTarget}
          profitAchievedPct={profitSummary.percentAchieved}
          averageMarginPct={profitSummary.averageMarginPct}
          monthlyRevenue={metrics.monthlyRevenue}
          outstandingPayments={metrics.outstandingPayments}
          trendSeries={metrics.revenueOverview?.receivedData || []}
          onNavigateToModule={onNavigateToModule}
        />
      </div>

      {/* Row 4: 3-Column TailwindAdmin Signature Widgets Row */}
      <div className="col-span-12 lg:col-span-4 min-w-0">
        <FreelancerPaymentsWidget
          monthlyProfit={profitSummary.thisMonthProfit}
          onNavigateToModule={onNavigateToModule}
          refreshKey={`${storeVersion}-${metrics.lastUpdated}`}
        />
      </div>

      <div className="col-span-12 lg:col-span-4 min-w-0 flex flex-col gap-6">
        <ActiveClientsProjectsWidgets
          activeClientsCount={metrics.activeClientsCount}
          activeProjectsCount={metrics.activeProjectsCount}
          onNavigateToModule={onNavigateToModule}
          refreshKey={`${storeVersion}-${metrics.lastUpdated}`}
        />
        <OwnerAndTeamWidget
          adminProfile={adminProfile}
          onNavigateToModule={onNavigateToModule}
          refreshKey={`${storeVersion}-${metrics.lastUpdated}`}
        />
      </div>

      <div className="col-span-12 lg:col-span-4 min-w-0">
        <TopPerformingServicesWidget
          onNavigateToModule={onNavigateToModule}
          refreshKey={`${storeVersion}-${metrics.lastUpdated}`}
        />
      </div>

      {/* Row 5: Recent Transactions (4 cols) + My Day & Deliverables (8 cols) */}
      <div className="col-span-12 lg:col-span-4 min-w-0">
        <RecentActivitySection
          activities={metrics.recentActivities}
          highlights={metrics.todayHighlights}
          onNavigateToModule={onNavigateToModule}
        />
      </div>

      <div className="col-span-12 lg:col-span-8 min-w-0">
        <MyDayPerformanceTable
          onNavigateToModule={onNavigateToModule}
          refreshKey={`${storeVersion}-${metrics.lastUpdated}`}
        />
      </div>
    </div>
  );
};
