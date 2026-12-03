import { InquiryRecord } from './cms';

export type CrmModuleId =
  | 'dashboard'
  | 'leads'
  | 'clients'
  | 'projects'
  | 'freelancers'
  | 'tasks'
  | 'quotations'
  | 'invoices'
  | 'payments'
  | 'expenses'
  | 'ai-assistant'
  | 'reports'
  | 'reminders'
  | 'settings'
  | 'integrations';

export interface CrmModuleMeta {
  id: CrmModuleId;
  label: string;
  category: 'Core' | 'Relationships' | 'Execution' | 'Financials' | 'Intelligence & Tools';
  description: string;
  phase: 1 | 2 | 3 | 4;
  iconName: string;
  badge?: string;
  adminOnly?: boolean;
}

export type LeadPipelineStage =
  | 'new'
  | 'contacted'
  | 'follow_up'
  | 'qualified'
  | 'proposal_sent'
  | 'negotiation'
  | 'won'
  | 'lost';

export interface CrmLeadActivity {
  id: string;
  type:
    | 'note'
    | 'status_change'
    | 'followup_set'
    | 'call'
    | 'whatsapp'
    | 'email'
    | 'system'
    | 'meeting'
    | 'ai_draft_created'
    | 'ai_draft_approved'
    | 'ai_draft_rejected'
    | 'ai_draft_sent'
    | 'ai_draft_edited';
  content?: string;
  description?: string;
  timestamp: string;
  author?: string;
}

export interface CrmLead extends Omit<InquiryRecord, 'priority'> {
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  pipelineStage?: LeadPipelineStage;
  estimatedValue?: number;
  contactCount?: number;
  assignedTo?: string;
  company?: string;
  budget?: string;
  timeline?: string;
  submittedAt?: string;
  activities?: CrmLeadActivity[];
  convertedClientId?: string;
  repeatInquiryCount?: number;
  linkedLeadIds?: string[];
  isDemoWork?: boolean;
  isDemo?: boolean;
  updatedAt?: string;
}

export type CrmClientStatus = 'active' | 'inactive' | 'archived' | 'lead';

export interface CrmClient {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone?: string;
  status: CrmClientStatus;
  totalProjects: number;
  totalBilled: number;
  totalPaid: number;
  outstandingBalance: number;
  currency: string;
  tags?: string[];
  notes?: string;
  address?: string;
  gstin?: string;
  leadSourceId?: string;
  originalLeadData?: {
    service?: string;
    budget?: string;
    source?: string;
    message?: string;
    submittedAt?: string;
  };
  activities?: CrmLeadActivity[];
  createdAt: string;
  updatedAt?: string;
  avatarUrl?: string;
  isDemo?: boolean;
}

export type CrmProjectStatus =
  | 'planning'
  | 'in_progress'
  | 'in_review'
  | 'revisions'
  | 'approved'
  | 'delivered'
  | 'completed'
  | 'on_hold'
  | 'cancelled';
export type CrmProjectPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface CrmProjectMilestone {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
  completedAt?: string;
  order: number;
}

export interface CrmProjectDeliverable {
  id: string;
  projectId: string;
  title: string;
  url: string; // Google Drive, Frame.io, Figma, WeTransfer
  revisionRound: number;
  status: 'draft' | 'pending_review' | 'approved' | 'revision_requested';
  submittedBy?: string;
  submittedAt: string;
  notes?: string;
}

export interface CrmProject {
  id: string;
  title: string;
  clientId: string;
  clientName: string;
  serviceCategory: string;
  description?: string;
  status: CrmProjectStatus;
  priority: CrmProjectPriority;
  startDate: string;
  deadline: string;
  budget: number;
  amountPaid: number;
  pendingBalance?: number;
  paymentStatus?: 'pending' | 'partial' | 'paid';
  progress: number; // 0 to 100
  assignedFreelancerIds: string[];
  milestones?: CrmProjectMilestone[];
  deliverables?: CrmProjectDeliverable[];
  activities?: CrmLeadActivity[];
  quotationId?: string;
  quotationNumber?: string;
  agreedFreelancerCost?: number;
  additionalExpenses?: number;
  estimatedProfit?: number;
  isRecurring?: boolean;
  recurringFrequency?: 'monthly' | 'quarterly' | 'annual';
  qualityCheckPassed?: boolean;
  clientApproved?: boolean;
  deliveredAt?: string;
  ownerApprovedAssignment?: boolean;
  deliverableLink?: string;
  revisionRound?: number;
  isDemoWork?: boolean;
  notes?: string;
  isDemo?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type CrmFreelancerStatus = 'available' | 'busy' | 'inactive';

export interface CrmFreelancerPayout {
  id: string;
  freelancerId: string;
  amount: number;
  date: string;
  method: string; // 'UPI', 'Bank Transfer', 'Cash', etc.
  referenceId?: string; // UPI UTR or Transaction ID
  notes?: string;
  status: 'paid' | 'pending';
  recordedBy?: string;
}

export interface CrmFreelancerSubmission {
  id: string;
  freelancerId: string;
  taskId?: string;
  taskTitle?: string;
  projectId?: string;
  projectTitle?: string;
  url: string; // Google Drive, Figma, Frame.io, etc.
  revisionRound: number;
  notes?: string;
  status: 'pending_review' | 'approved' | 'revision_requested';
  submittedAt: string;
}

export interface CrmFreelancer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  whatsapp?: string;
  specialty?: string;
  skills: string[];
  portfolioUrl?: string;
  status: CrmFreelancerStatus;
  hourlyRate?: number;
  fixedRateDefault?: number;
  agreedAmount?: number;
  paidAmount?: number;
  pendingBalance?: number;
  paymentStatus?: 'pending' | 'partial' | 'paid';
  paymentMethod?: string;
  paymentDetails?: string;
  payoutHistory?: CrmFreelancerPayout[];
  submissions?: CrmFreelancerSubmission[];
  revisionsRecordedCount: number;
  activeProjectsCount: number;
  completedProjectsCount: number;
  rating?: number; // 1 to 5
  paymentPending?: number;
  paymentPaidTotal?: number;
  notes?: string;
  activities?: CrmLeadActivity[];
  isDemo?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type CrmTaskStatus = 'to_do' | 'todo' | 'in_progress' | 'in_review' | 'review' | 'completed' | 'blocked';
export type CrmTaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface CrmSubtask {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: string;
}

export interface CrmTaskSubmission {
  id: string;
  taskId: string;
  url: string; // Frame.io, Drive, Figma, GitHub, etc.
  notes?: string;
  revisionRound: number;
  submittedAt: string;
  submittedBy?: string;
  status: 'pending_review' | 'approved' | 'revision_requested';
}

export interface CrmTaskComment {
  id: string;
  taskId: string;
  authorEmail: string;
  authorName?: string;
  content: string;
  createdAt: string;
}

export interface CrmTask {
  id: string;
  projectId?: string;
  projectTitle?: string;
  clientId?: string;
  clientName?: string;
  title: string;
  description?: string;
  assignedFreelancerId?: string;
  assignedFreelancerName?: string;
  priority: CrmTaskPriority;
  status: CrmTaskStatus;
  startDate?: string;
  dueDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  subtasks?: CrmSubtask[];
  progress?: number; // 0 to 100 calculated from subtasks
  submissions?: CrmTaskSubmission[];
  comments?: CrmTaskComment[];
  activities?: CrmLeadActivity[];
  revisionRound?: number;
  ownerApprovedAssignment?: boolean;
  deliverableLink?: string;
  notes?: string;
  archived?: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface CrmInvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export type CrmInvoiceStatus = 'draft' | 'sent' | 'partially_paid' | 'paid' | 'overdue' | 'cancelled';

export interface CrmInvoice {
  id: string;
  invoiceNumber: string;
  quotationId?: string;
  quotationNumber?: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  clientCompany?: string;
  projectId?: string;
  projectTitle?: string;
  issueDate: string;
  dueDate: string;
  items: CrmInvoiceItem[];
  subtotal: number;
  discountPercentage?: number;
  discountAmount?: number;
  additionalCharges?: number;
  additionalChargesDescription?: string;
  isGstEnabled?: boolean;
  taxPercentage?: number;
  taxAmount?: number;
  total: number;
  totalAmount?: number;
  amountPaid: number;
  balanceDue: number;
  status: CrmInvoiceStatus;
  paymentTerms?: string;
  currency: string;
  notes?: string;
  bankDetails?: {
    bankName: string;
    accountHolder: string;
    accountNumber: string;
    ifsc: string;
    upiId: string;
  };
  activities?: CrmLeadActivity[];
  isDemo?: boolean;
  archived?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type CrmPaymentType = 'client_payment' | 'freelancer_payout';
export type CrmPaymentMethod = 'upi' | 'bank_transfer' | 'stripe' | 'cash' | 'credit_card' | 'other';
export type CrmPaymentStatus = 'completed' | 'pending' | 'failed';
export type CrmPaymentCurrency = 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
export type CrmPaymentStage = 'advance' | 'final' | 'partial';

export interface CrmPayment {
  id: string;
  paymentType: CrmPaymentType;
  invoiceId?: string;
  invoiceNumber?: string;
  clientId?: string;
  clientName?: string;
  freelancerId?: string;
  freelancerName?: string;
  projectId?: string;
  projectTitle?: string;
  amount: number; // Consolidated INR accounting figure
  currency?: CrmPaymentCurrency | string;
  originalAmount?: number;
  exchangeRateToInr?: number;
  inrEquivalentAmount?: number;
  paymentStage?: CrmPaymentStage;
  isDemoWork?: boolean;
  paymentMethod: CrmPaymentMethod;
  transactionRef?: string;
  paymentDate: string;
  status: CrmPaymentStatus;
  receiptUrl?: string;
  notes?: string;
  isDemo?: boolean;
  archived?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type CrmQuotationStatus = 'draft' | 'sent' | 'accepted' | 'rejected' | 'declined' | 'expired';

export interface CrmQuotationMilestone {
  id: string;
  label: string;
  percentage: number;
  amount: number;
  dueDateOrStage?: string;
  completed?: boolean;
}

export interface CrmQuotationItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface CrmQuotation {
  id: string;
  quotationNumber: string;
  clientId?: string;
  clientName: string;
  clientEmail: string;
  clientPhone?: string;
  clientCompany?: string;
  projectId?: string;
  projectTitle?: string;
  issueDate: string;
  validUntil: string;
  proposalScope?: string;
  deliverablesSummary?: string;
  estimatedTimeline?: string;
  items: CrmQuotationItem[];
  subtotal: number;
  discountPercentage?: number;
  discountAmount?: number;
  additionalCharges?: number;
  additionalChargesDescription?: string;
  isGstEnabled?: boolean;
  taxPercentage?: number;
  taxAmount?: number;
  total: number;
  totalAmount?: number;
  advancePercentage?: number;
  advanceAmount?: number;
  paymentMilestones?: CrmQuotationMilestone[];
  status: CrmQuotationStatus;
  currency: string;
  notes?: string;
  revisionPolicy?: string;
  terms?: string;
  convertedToInvoiceId?: string;
  convertedAt?: string;
  convertedToProjectId?: string;
  convertedToProjectAt?: string;
  estimatedFreelancerCost?: number;
  estimatedAdditionalCost?: number;
  targetMarginPercentage?: number;
  estimatedProfit?: number;
  ownerDealApproved?: boolean;
  ownerDealApprovedAt?: string;
  activities?: CrmLeadActivity[];
  archived?: boolean;
  isDemo?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type CrmExpenseCategory =
  | 'software'
  | 'freelancer'
  | 'hosting'
  | 'domain'
  | 'studio_equipment'
  | 'marketing'
  | 'office'
  | 'travel'
  | 'legal_professional'
  | 'hardware'
  | 'other';

export interface CrmExpense {
  id: string;
  title: string;
  category: CrmExpenseCategory;
  amount: number;
  currency: string;
  date: string;
  paymentMethod: 'upi' | 'bank_transfer' | 'cash' | 'credit_card' | 'other';
  vendor?: string;
  isRecurring?: boolean;
  recurringFrequency?: 'monthly' | 'quarterly' | 'annual';
  freelancerPayoutId?: string;
  freelancerId?: string;
  freelancerName?: string;
  projectId?: string;
  projectTitle?: string;
  receiptUrl?: string;
  taxDeductible?: boolean;
  notes?: string;
  isDemo?: boolean;
  archived?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type CrmReminderType =
  | 'lead_followup'
  | 'quotation_followup'
  | 'project_deadline'
  | 'invoice_due'
  | 'freelancer_task'
  | 'client_approval'
  | 'domain_renewal'
  | 'subscription_renewal'
  | 'recurring_project'
  | 'meeting'
  | 'general';

export interface CrmReminder {
  id: string;
  title: string;
  type: CrmReminderType;
  targetDate: string;
  linkedEntityId?: string;
  linkedEntityType?: 'lead' | 'client' | 'project' | 'invoice' | 'freelancer' | 'quotation' | 'task' | 'expense';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  isCompleted: boolean;
  snoozedUntil?: string;
  snoozeCount?: number;
  originalTargetDate?: string;
  isDynamic?: boolean;
  subtitle?: string;
  notes?: string;
  isDemo?: boolean;
  createdAt: string;
}

export interface CrmAgencySettings {
  agencyName: string;
  tagline: string;
  ownerName: string;
  ownerEmail: string;
  phone: string;
  whatsappUrl: string;
  websiteUrl: string;
  address: string;
  currency: string;
  currencySymbol: string;
  logoUrl?: string;
  primaryColor?: string;
  enableSoundAlerts?: boolean;
  compactTableMode?: boolean;
  gstNumber?: string;
  taxInvoicingMode?: 'non_gst' | 'gst_registered' | 'composition_or_exempt';
  isGstEnabled?: boolean;
  defaultGstRate?: number;
  isGstVerified?: boolean;
  gstExemptionReason?: string;
  gstLegalNotice?: string;
  upiId?: string;
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    ifsc: string;
    bankName: string;
  };
  isPaymentDetailsVerified?: boolean;
  isAddressVerified?: boolean;
  defaultPaymentTerms: string;
  invoiceNotesTemplate: string;
  quotationTermsTemplate: string;
  monthlyProfitTarget?: number;
  targetProfitMarginPct?: number;
  defaultClientAdvancePct?: number;
  defaultFreelancerAdvancePct?: number;
}

export type AiReplyTone = 'polite' | 'confident' | 'brief' | 'sales';
export type AiReplyLanguage = 'en' | 'hi' | 'hinglish';
export type AiReplyContext =
  | 'general_inquiry'
  | 'pricing_quote'
  | 'project_milestone'
  | 'payment_reminder'
  | 'delay_notice'
  | 'deal_closing'
  | 'thank_you';

export type AiApprovalStatus =
  | 'draft'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'edited'
  | 'sent';

export interface AiInquiryAnalysis {
  requestedService: string;
  detectedServices?: string[];
  clientRequirement: string;
  missingInformation: string[];
  suggestedReply: string;
  suggestedNextAction: string;
  priorityRecommendation: 'low' | 'medium' | 'high' | 'urgent';
  followUpSuggestion: string;
  confidenceScore: number;
  analyzedAt: string;
  provider: 'gemini' | 'deterministic';
  model?: string;
  fallbackReason?: string;
  priceStatus: 'verified_catalog' | 'to_be_confirmed_by_owner';
}

export interface AiDraftAuditEntry {
  id: string;
  action:
    | 'created'
    | 'edited'
    | 'submitted_for_approval'
    | 'approved'
    | 'rejected'
    | 'sent_confirmed'
    | 'reset_to_draft';
  performedBy: string;
  performedByEmail?: string;
  performedAt: string;
  note?: string;
  previousStatus?: AiApprovalStatus;
  newStatus: AiApprovalStatus;
  draftSnapshot?: string;
}

export interface AiDraftItem {
  id: string;
  leadId?: string;
  clientId?: string;
  clientName: string;
  clientPhone?: string;
  clientEmail?: string;
  serviceName: string;
  inquiryMessage: string;
  context: AiReplyContext;
  language: AiReplyLanguage;
  tone: AiReplyTone;
  draftText: string;
  status: AiApprovalStatus;
  analysis?: AiInquiryAnalysis;
  auditTrail: AiDraftAuditEntry[];
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectedAt?: string;
  rejectedBy?: string;
  rejectionReason?: string;
  sentAt?: string;
  sentBy?: string;
  sentChannel?: 'whatsapp' | 'email' | 'manual';
  priceStatus: 'verified_catalog' | 'to_be_confirmed_by_owner';
  rateInfo?: ConfiguredServicePricing;
  isStale?: boolean;
}

export interface QuickReplyTemplate {
  id: string;
  title: string;
  category: string;
  language: AiReplyLanguage;
  content: string;
  description: string;
}

export interface ConfiguredServicePricing {
  id: string;
  service: string;
  startingPrice: number;
  typicalRange: string;
  timeline: string;
  deliverables: string[];
  priceStatus?: 'verified_catalog' | 'to_be_confirmed_by_owner' | 'unverified_estimate';
  verificationStatus?: 'verified' | 'unverified';
  ownerApproved?: boolean;
}

export type CrmReportDateRange = '30d' | '90d' | 'year' | 'all';

export interface DashboardRevenueOverview {
  months: string[];
  receivedData: number[];
  outstandingData: number[];
  totalReceived: number;
  totalOutstanding: number;
}

export interface DashboardPipelineStage {
  stage: string;
  label: string;
  count: number;
  percentage: number;
  color: string;
  dotColor: string;
}

export interface DashboardPaymentsOverview {
  receivedRevenue: number;
  receivedPercentage: number;
  outstandingBalance: number;
  outstandingPercentage: number;
  freelancerPayouts: number;
  freelancerPercentage: number;
  totalValue: number;
}

export interface DashboardActivityItem {
  id: string;
  title: string;
  timeAgo: string;
  type: 'lead' | 'invoice' | 'task' | 'project' | 'payment';
  amount?: number;
}

export interface DashboardTodayHighlights {
  leadsToday: number;
  leadsTrend: string;
  tasksCompletedToday: number;
  tasksTrend: string;
  paymentsReceivedToday: number;
  paymentsTrend: string;
}

export interface DashboardKpiTrend {
  text: string;
  direction: 'up' | 'down' | 'neutral';
  sparklineData: number[];
}

export interface CrmDashboardMetrics {
  totalLeads: number;
  newLeads: number;
  activeClientsCount: number;
  activeProjectsCount: number;
  pendingTasksCount: number;
  monthlyRevenue: number;
  outstandingPayments: number;
  freelancerPayoutsDue: number;
  recentLeads: CrmLead[];
  upcomingFollowUps: CrmLead[];
  servicesBreakdown: { service: string; count: number; percentage: number }[];
  leadSourcesBreakdown: { source: string; count: number }[];
  lastUpdated: string;
  isFirestoreConnected: boolean;

  // Premium Dashboard additions (Phase 8A & Phase 8B Enterprise)
  revenueOverview?: DashboardRevenueOverview;
  leadsPipeline?: DashboardPipelineStage[];
  paymentsOverview?: DashboardPaymentsOverview;
  recentActivities?: DashboardActivityItem[];
  todayHighlights?: DashboardTodayHighlights;
  kpiTrends?: Record<string, DashboardKpiTrend>;
  conversionRate?: string;
  conversionRateTrend?: string;
}

export interface CrmAuditLogEntry {
  id: string;
  action: string;
  entityType:
    | 'lead'
    | 'client'
    | 'quotation'
    | 'project'
    | 'task'
    | 'freelancer'
    | 'invoice'
    | 'payment'
    | 'expense'
    | 'reminder'
    | 'settings'
    | 'website'
    | 'import';
  entityId?: string;
  summary: string;
  actor: string;
  timestamp: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface CrmWorkflowNavigationIntent {
  targetModule: CrmModuleId;
  action?:
    | 'create_quotation_from_lead'
    | 'create_quotation_from_client'
    | 'create_project_from_client'
    | 'open_record'
    | 'filter_tasks'
    | 'filter_projects'
    | 'filter_invoices'
    | 'open_import';
  leadId?: string;
  clientId?: string;
  quotationId?: string;
  projectId?: string;
  invoiceId?: string;
  taskId?: string;
  freelancerId?: string;
  filterKey?: string;
  requestedAt: number;
}

export interface CrmMyDayItem {
  id: string;
  category:
    | 'followup'
    | 'pending_reply'
    | 'task_due'
    | 'project_deadline'
    | 'payment_due'
    | 'payout_due'
    | 'awaiting_approval';
  title: string;
  subtitle: string;
  dueDate?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  amount?: number;
  targetModule: CrmModuleId;
  entityId?: string;
  overdue?: boolean;
}

export interface CrmMyDayAgenda {
  todaysFollowUps: CrmMyDayItem[];
  pendingLeadReplies: CrmMyDayItem[];
  todaysTasks: CrmMyDayItem[];
  upcomingDeadlines: CrmMyDayItem[];
  clientPaymentsDue: CrmMyDayItem[];
  freelancerPayoutsDue: CrmMyDayItem[];
  projectsAwaitingApproval: CrmMyDayItem[];
  totalActionableCount: number;
}

export interface CrmProfitTargetSummary {
  monthlyTarget: number;
  thisMonthRevenue: number;
  thisMonthExpensesAndPayouts: number;
  thisMonthProfit: number;
  remainingToTarget: number;
  percentAchieved: number;
  cashSurplus: number;
  estimatedPortfolioProfit: number;
  actualRealizedProfit: number;
  averageMarginPct: number;
  targetMarginPct: number;
  targetHit: boolean;
  monthlyHistory: { month: string; revenue: number; costs: number; profit: number; target: number }[];
}

export type CrmImportTargetEntity = 'leads' | 'clients' | 'projects';

export interface CrmImportRowPreview {
  rowIndex: number;
  raw: Record<string, string>;
  normalizedName: string;
  normalizedPhone: string;
  normalizedEmail: string;
  service: string;
  amount: number;
  status: string;
  recordClassification: 'paid_order' | 'potential_lead' | 'demo_work';
  isValid: boolean;
  isDuplicate: boolean;
  duplicateReason?: string;
  validationErrors: string[];
}
