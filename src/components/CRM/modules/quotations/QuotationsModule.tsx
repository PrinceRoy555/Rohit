import React, { useState, useEffect, useMemo } from 'react';
import {
  CrmQuotation,
  CrmQuotationStatus,
  CrmClient,
  CrmProject
} from '../../../../types/crm';
import {
  initCrmStorage,
  getStoredQuotations,
  getStoredClients,
  getStoredProjects,
  getStoredLeads,
  subscribeCrmStore
} from '../../../../services/crmStorageService';
import {
  consumeCrmWorkflowIntent,
  CRM_WORKFLOW_INTENT_EVENT
} from '../../../../services/crmBusinessEngine';
import { QuotationTableView } from './QuotationTableView';
import { AddQuotationModal } from './AddQuotationModal';
import { QuotationPreviewDrawer } from './QuotationPreviewDrawer';
import { CrmPageHeader } from '../../shared/CrmPageHeader';
import { CrmMetricStrip } from '../../shared/CrmMetricStrip';
import { CrmLoadingState } from '../../shared/CrmLoadingState';
import { CrmEmptyState } from '../../shared/CrmEmptyState';
import {
  FileText,
  Plus,
  Search,
  Filter,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  X,
  IndianRupee,
  Receipt,
  Sparkles
} from 'lucide-react';

interface QuotationsModuleProps {
  onNavigateToModule?: (moduleId: any) => void;
}

export const QuotationsModule: React.FC<QuotationsModuleProps> = ({ onNavigateToModule }) => {
  const [quotations, setQuotations] = useState<CrmQuotation[]>([]);
  const [clients, setClients] = useState<CrmClient[]>([]);
  const [projects, setProjects] = useState<CrmProject[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedClientId, setSelectedClientId] = useState<string>('all');
  const [sortBy, setSortBy] = useState<
    'newest' | 'validity' | 'amount_desc' | 'amount_asc' | 'number'
  >('newest');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Modals & Drawers
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedQuotationForPreview, setSelectedQuotationForPreview] =
    useState<CrmQuotation | null>(null);
  const [selectedQuotationForEdit, setSelectedQuotationForEdit] =
    useState<CrmQuotation | null>(null);
  const [prefillClientId, setPrefillClientId] = useState<string | undefined>(undefined);
  const [prefillLead, setPrefillLead] = useState<import('../../../../types/crm').CrmLead | null>(null);

  // 1. Initial Load & Subscription
  const loadQuotations = async () => {
    try {
      await initCrmStorage();
      setQuotations(getStoredQuotations());
      setClients(getStoredClients());
      setProjects(getStoredProjects());
    } catch (err) {
      console.error('Error loading CRM quotations:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadQuotations();

    const applyIntent = () => {
      const intent = consumeCrmWorkflowIntent('quotations');
      if (!intent) return;
      if (intent.action === 'create_quotation_from_lead' && intent.leadId) {
        const matched = getStoredLeads().find((l) => l.id === intent.leadId) || null;
        if (matched) {
          setPrefillLead(matched);
          setPrefillClientId(undefined);
          setSelectedQuotationForEdit(null);
          setIsAddModalOpen(true);
        }
      } else if (intent.action === 'create_quotation_from_client' && intent.clientId) {
        setPrefillLead(null);
        setPrefillClientId(intent.clientId);
        setSelectedQuotationForEdit(null);
        setIsAddModalOpen(true);
      } else if (intent.action === 'open_record' && intent.quotationId) {
        const matched = getStoredQuotations().find((q) => q.id === intent.quotationId) || null;
        if (matched) setSelectedQuotationForPreview(matched);
      }
    };

    applyIntent();
    window.addEventListener(CRM_WORKFLOW_INTENT_EVENT, applyIntent);

    const unsubscribe = subscribeCrmStore(() => {
      setQuotations(getStoredQuotations());
      setClients(getStoredClients());
      setProjects(getStoredProjects());
    });

    return () => {
      unsubscribe();
      window.removeEventListener(CRM_WORKFLOW_INTENT_EVENT, applyIntent);
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadQuotations();
  };

  // 2. Computed Financial & Operational Metrics
  const metrics = useMemo(() => {
    const activeQuotations = quotations.filter((q) => !q.archived);
    const totalCount = activeQuotations.length;
    const totalPipelineValue = activeQuotations.reduce((sum, q) => sum + (q.totalAmount || 0), 0);

    const acceptedList = activeQuotations.filter((q) => q.status === 'accepted');
    const acceptedCount = acceptedList.length;
    const acceptedValue = acceptedList.reduce((sum, q) => sum + (q.totalAmount || 0), 0);

    const pendingDecisionList = activeQuotations.filter(
      (q) => q.status === 'sent' || q.status === 'draft'
    );
    const pendingCount = pendingDecisionList.length;
    const pendingValue = pendingDecisionList.reduce((sum, q) => sum + (q.totalAmount || 0), 0);

    const decidedCount = activeQuotations.filter((q) =>
      ['accepted', 'rejected', 'declined', 'expired'].includes(q.status)
    ).length;

    const winRate =
      decidedCount > 0 ? Math.round((acceptedCount / decidedCount) * 100) : 0;

    return {
      totalCount,
      totalPipelineValue,
      acceptedCount,
      acceptedValue,
      pendingCount,
      pendingValue,
      winRate
    };
  }, [quotations]);

  // 3. Filtered & Sorted Quotations
  const filteredQuotations = useMemo(() => {
    return quotations
      .filter((q) => !q.archived)
      .filter((q) => {
        // Search query
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase();
          const matchesNum = q.quotationNumber.toLowerCase().includes(query);
          const matchesClient = q.clientName.toLowerCase().includes(query);
          const matchesCompany = (q.clientCompany || '').toLowerCase().includes(query);
          const matchesProject = (q.projectTitle || '').toLowerCase().includes(query);
          const matchesScope = (q.proposalScope || '').toLowerCase().includes(query);
          const matchesItems = (q.items || []).some((item) =>
            item.description.toLowerCase().includes(query)
          );

          if (
            !matchesNum &&
            !matchesClient &&
            !matchesCompany &&
            !matchesProject &&
            !matchesScope &&
            !matchesItems
          ) {
            return false;
          }
        }

        // Status Filter
        if (selectedStatus !== 'all') {
          const normStatus = q.status === 'declined' ? 'rejected' : q.status;
          if (normStatus !== selectedStatus) return false;
        }

        // Client Filter
        if (selectedClientId !== 'all') {
          if (q.clientId !== selectedClientId) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.issueDate || b.createdAt).getTime() - new Date(a.issueDate || a.createdAt).getTime();
        }
        if (sortBy === 'validity') {
          return new Date(a.validUntil).getTime() - new Date(b.validUntil).getTime();
        }
        if (sortBy === 'amount_desc') {
          return b.totalAmount - a.totalAmount;
        }
        if (sortBy === 'amount_asc') {
          return a.totalAmount - b.totalAmount;
        }
        if (sortBy === 'number') {
          return b.quotationNumber.localeCompare(a.quotationNumber);
        }
        return 0;
      });
  }, [quotations, searchQuery, selectedStatus, selectedClientId, sortBy]);

  // 4. Pagination Slicing
  const totalPages = Math.max(1, Math.ceil(filteredQuotations.length / pageSize));
  const paginatedQuotations = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredQuotations.slice(startIndex, startIndex + pageSize);
  }, [filteredQuotations, currentPage, pageSize]);

  // Handlers
  const handleOpenAddModal = () => {
    setSelectedQuotationForEdit(null);
    setIsAddModalOpen(true);
  };

  const handleEditQuotation = (quote: CrmQuotation) => {
    setSelectedQuotationForEdit(quote);
    setIsAddModalOpen(true);
    if (selectedQuotationForPreview) {
      setSelectedQuotationForPreview(null);
    }
  };

  const handleDuplicateQuotation = (duplicated: CrmQuotation) => {
    loadQuotations();
    setSelectedQuotationForPreview(duplicated);
  };

  const handleQuotationSaved = (saved: CrmQuotation) => {
    loadQuotations();
    setIsAddModalOpen(false);
    setSelectedQuotationForEdit(null);
    setSelectedQuotationForPreview(saved);
  };

  const handleNavigateToInvoice = (invoiceId: string) => {
    setSelectedQuotationForPreview(null);
    if (onNavigateToModule) {
      onNavigateToModule('invoices');
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <CrmLoadingState rows={6} />
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Page Header */}
      <CrmPageHeader
        title="Quotations & Proposals"
        subtitle="Author formal scope estimates, track proposal approvals, export printable PDF quotes, and convert to invoices."
        icon={FileText}
        badge="Commercial Hub"
        badgeColor="blue"
        onRefresh={handleRefresh}
        isRefreshing={isRefreshing}
        actions={
          <button
            onClick={handleOpenAddModal}
            className="h-8 px-3 rounded-md bg-[#5d87ff] hover:bg-[#012CA3] dark:bg-[#5d87ff] dark:hover:bg-[#1D5AE0] text-white font-medium text-[12.5px] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Quotation</span>
          </button>
        }
      />

      {/* Compact Financial Proposal Strip */}
      <CrmMetricStrip
        items={[
          { label: 'Total Proposed', value: `₹${Math.round(metrics.totalPipelineValue || 0).toLocaleString('en-IN')}`, hint: `${metrics.totalCount} ${metrics.totalCount === 1 ? 'quote' : 'quotes'}`, accent: 'blue', icon: FileText },
          { label: 'Accepted Value', value: `₹${Math.round(metrics.acceptedValue || 0).toLocaleString('en-IN')}`, hint: `${metrics.acceptedCount} won`, accent: 'emerald', icon: CheckCircle2 },
          { label: 'Awaiting Decision', value: `₹${Math.round(metrics.pendingValue || 0).toLocaleString('en-IN')}`, hint: `${metrics.pendingCount} pending`, accent: 'cyan', icon: Clock },
          { label: 'Win Rate', value: `${metrics.winRate}%`, accent: 'blue', icon: TrendingUp },
        ]}
      />

      {/* Unified Compact Filter Toolbar */}
      <div className="px-3 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] space-y-2">
        <div className="flex flex-col md:flex-row gap-2.5 items-stretch md:items-center justify-between">
          {/* Search Box */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by quote #, client, project, or scope items..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full h-8 pl-8 pr-8 text-[12px] rounded-md text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 focus:border-[#5d87ff] dark:focus:border-[#5d87ff] transition"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filters Row */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              className="py-2 px-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
            >
              <option value="all">All Statuses</option>
              <option value="draft">Draft</option>
              <option value="sent">Sent</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Declined</option>
              <option value="expired">Expired</option>
            </select>

            {/* Client Filter */}
            <select
              value={selectedClientId}
              onChange={(e) => {
                setSelectedClientId(e.target.value);
                setCurrentPage(1);
              }}
              className="py-2 px-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
            >
              <option value="all">All Clients</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} {c.company ? `(${c.company})` : ''}
                </option>
              ))}
            </select>

            {/* Sort Selector */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="py-2 px-3 rounded-xl text-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="validity">Sort: Expiry Date</option>
              <option value="amount_desc">Sort: Amount (High to Low)</option>
              <option value="amount_asc">Sort: Amount (Low to High)</option>
              <option value="number">Sort: Quote Number</option>
            </select>

            {/* Reset Filters */}
            {(searchQuery || selectedStatus !== 'all' || selectedClientId !== 'all') && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedStatus('all');
                  setSelectedClientId('all');
                  setCurrentPage(1);
                }}
                className="py-2 px-3 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/40 transition"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {filteredQuotations.length === 0 ? (
        <CrmEmptyState
          title="No quotations found"
          description={
            searchQuery || selectedStatus !== 'all' || selectedClientId !== 'all'
              ? 'Try modifying your search or filter criteria to find quotations.'
              : 'Start by creating your first client quotation or project proposal.'
          }
          action={
            <button
              onClick={handleOpenAddModal}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] text-white font-semibold text-xs shadow-sm transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create Quotation</span>
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          <QuotationTableView
            quotations={paginatedQuotations}
            onSelectQuotation={(q) => setSelectedQuotationForPreview(q)}
            onEditQuotation={handleEditQuotation}
            onDuplicateQuotation={handleDuplicateQuotation}
            onRefresh={loadQuotations}
            onNavigateToInvoice={handleNavigateToInvoice}
          />

          {/* Pagination Bar */}
          {totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-lg bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm text-xs">
              <div className="text-slate-500 dark:text-slate-400">
                Showing{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {(currentPage - 1) * pageSize + 1}
                </span>{' '}
                to{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {Math.min(currentPage * pageSize, filteredQuotations.length)}
                </span>{' '}
                of{' '}
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {filteredQuotations.length}
                </span>{' '}
                quotations
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1.5 rounded-lg border border-[#dfe5ef] dark:border-[#232732] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Previous
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-8 h-8 rounded-lg font-semibold transition ${
                      currentPage === page
                        ? 'bg-[#5d87ff] dark:bg-[#5d87ff] text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {page}
                  </button>
                ))}

                <button
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="px-3 py-1.5 rounded-lg border border-[#dfe5ef] dark:border-[#232732] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Quotation Modal */}
      <AddQuotationModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setSelectedQuotationForEdit(null);
          setPrefillClientId(undefined);
          setPrefillLead(null);
        }}
        onQuotationSaved={handleQuotationSaved}
        initialQuotation={selectedQuotationForEdit}
        defaultClientId={prefillClientId}
        defaultLead={prefillLead}
      />

      {/* Quotation Inspection & Printable Proposal Drawer */}
      <QuotationPreviewDrawer
        quotation={selectedQuotationForPreview}
        isOpen={!!selectedQuotationForPreview}
        onClose={() => setSelectedQuotationForPreview(null)}
        onEditQuotation={handleEditQuotation}
        onDuplicateQuotation={handleDuplicateQuotation}
        onStatusChanged={loadQuotations}
        onNavigateToInvoice={handleNavigateToInvoice}
      />
    </div>
  );
};
