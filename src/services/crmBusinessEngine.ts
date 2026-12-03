import {
  CrmAuditLogEntry,
  CrmClient,
  CrmExpense,
  CrmFreelancer,
  CrmImportRowPreview,
  CrmImportTargetEntity,
  CrmInvoice,
  CrmLead,
  CrmMyDayAgenda,
  CrmMyDayItem,
  CrmPayment,
  CrmPaymentCurrency,
  CrmProfitTargetSummary,
  CrmProject,
  CrmQuotation,
  CrmReminder,
  CrmTask
} from '../types/crm';
import {
  getFinancialSummary,
  getStoredClients,
  getStoredExpenses,
  getStoredFreelancers,
  getStoredInvoices,
  getStoredLeads,
  getStoredPayments,
  getStoredProjects,
  getStoredQuotations,
  getStoredReminders,
  getStoredSettings,
  getStoredTasks,
  normalizePhoneNumber,
  saveClientWithCloud,
  saveLeadWithCloud,
  saveProjectWithCloud
} from './crmStorageService';

const AUDIT_STORAGE_KEY = 'rohitwork_crm_audit_logs_v1';
const SENSITIVE_AUDIT_KEYS = ['password', 'secret', 'token', 'apikey', 'api_key', 'credential', 'privatekey'];

export const CURRENCY_DEFAULT_INR_RATES: Record<CrmPaymentCurrency, number> = {
  INR: 1,
  USD: 84,
  EUR: 91,
  GBP: 106,
  AED: 22.9
};

export interface PricingCalculationResult {
  totalCost: number;
  targetMarginPct: number;
  sellingPrice: number;
  estimatedProfit: number;
  actualMarginPct: number;
  markupPct: number;
  isValid: boolean;
  error?: string;
}

/**
 * Computes true profit-margin pricing: Selling Price = Total Cost / (1 - Margin).
 * Prevents division-by-zero or >= 100% margin errors.
 */
export function calculateTargetSellingPrice(
  freelancerCost: number,
  additionalCost: number,
  targetMarginPct: number
): PricingCalculationResult {
  const safeFreelancer = Math.max(0, Number(freelancerCost) || 0);
  const safeAdditional = Math.max(0, Number(additionalCost) || 0);
  const totalCost = Math.round((safeFreelancer + safeAdditional) * 100) / 100;
  const clampedMargin = Number(targetMarginPct);

  if (!Number.isFinite(clampedMargin) || clampedMargin < 0 || clampedMargin >= 95) {
    return {
      totalCost,
      targetMarginPct: clampedMargin || 0,
      sellingPrice: totalCost,
      estimatedProfit: 0,
      actualMarginPct: 0,
      markupPct: 0,
      isValid: false,
      error: 'Target profit margin must be between 0% and 94%.'
    };
  }

  const marginRatio = clampedMargin / 100;
  const rawSelling = marginRatio === 0 ? totalCost : totalCost / (1 - marginRatio);
  const sellingPrice = Math.round(rawSelling * 100) / 100;
  const estimatedProfit = Math.round((sellingPrice - totalCost) * 100) / 100;
  const actualMarginPct = sellingPrice > 0 ? Math.round((estimatedProfit / sellingPrice) * 1000) / 10 : 0;
  const markupPct = totalCost > 0 ? Math.round((estimatedProfit / totalCost) * 1000) / 10 : 0;

  return {
    totalCost,
    targetMarginPct: clampedMargin,
    sellingPrice,
    estimatedProfit,
    actualMarginPct,
    markupPct,
    isValid: true
  };
}

export interface ProjectProfitSummary {
  budget: number;
  agreedFreelancerCost: number;
  additionalExpenses: number;
  estimatedTotalCost: number;
  estimatedProfit: number;
  estimatedMarginPct: number;
  realizedRevenue: number;
  actualFreelancerPaid: number;
  actualDirectExpensesPaid: number;
  actualProjectProfit: number;
  actualMarginPct: number;
  isLossMaking: boolean;
}

export function computeProjectProfitSummary(
  project: CrmProject,
  allPayments: CrmPayment[] = getStoredPayments(),
  allExpenses: CrmExpense[] = getStoredExpenses()
): ProjectProfitSummary {
  const budget = Math.max(0, Number(project.budget || 0));
  const agreedFreelancerCost = Math.max(0, Number(project.agreedFreelancerCost || 0));
  const additionalExpenses = Math.max(0, Number(project.additionalExpenses || 0));
  const estimatedTotalCost = agreedFreelancerCost + additionalExpenses;
  const estimatedProfit = Math.round((budget - estimatedTotalCost) * 100) / 100;
  const estimatedMarginPct = budget > 0 ? Math.round((estimatedProfit / budget) * 1000) / 10 : 0;

  const projectPayments = allPayments.filter(
    (p) => p.projectId === project.id && p.status === 'completed'
  );
  const realizedFromPayments = projectPayments
    .filter((p) => p.paymentType === 'client_payment')
    .reduce((sum, p) => sum + Number(p.inrEquivalentAmount ?? p.amount ?? 0), 0);
  const realizedRevenue = Math.max(realizedFromPayments, Number(project.amountPaid || 0));

  const actualFreelancerPaid = projectPayments
    .filter((p) => p.paymentType === 'freelancer_payout')
    .reduce((sum, p) => sum + Number(p.inrEquivalentAmount ?? p.amount ?? 0), 0);

  const actualDirectExpensesPaid = allExpenses
    .filter((e) => e.projectId === project.id && !e.freelancerPayoutId && !e.archived)
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const actualProjectProfit =
    Math.round((realizedRevenue - actualFreelancerPaid - actualDirectExpensesPaid) * 100) / 100;
  const actualMarginPct =
    realizedRevenue > 0 ? Math.round((actualProjectProfit / realizedRevenue) * 1000) / 10 : 0;

  return {
    budget,
    agreedFreelancerCost,
    additionalExpenses,
    estimatedTotalCost,
    estimatedProfit,
    estimatedMarginPct,
    realizedRevenue,
    actualFreelancerPaid,
    actualDirectExpensesPaid,
    actualProjectProfit,
    actualMarginPct,
    isLossMaking: realizedRevenue > 0 ? actualProjectProfit < 0 : estimatedProfit < 0
  };
}

function getMonthKey(dateStr?: string): string {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatMonthLabel(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return new Date(y, m - 1, 1).toLocaleDateString('en-IN', { month: 'short', year: '2-digit' });
}

export function computeProfitTargetSummary(): CrmProfitTargetSummary {
  const settings = getStoredSettings();
  const monthlyTarget = Math.max(1, Number(settings.monthlyProfitTarget ?? 25000));
  const targetMarginPct = Number(settings.targetProfitMarginPct ?? 45);
  const financial = getFinancialSummary({ excludeDemo: true });

  const payments = getStoredPayments();
  const expenses = getStoredExpenses();
  const projects = getStoredProjects();

  const now = new Date();
  const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const thisMonthRevenue = payments
    .filter(
      (p) =>
        p.status === 'completed' &&
        p.paymentType === 'client_payment' &&
        !p.isDemoWork &&
        getMonthKey(p.paymentDate || p.createdAt) === currentMonthKey
    )
    .reduce((sum, p) => sum + Number(p.inrEquivalentAmount ?? p.amount ?? 0), 0);

  const thisMonthPayouts = payments
    .filter(
      (p) =>
        p.status === 'completed' &&
        p.paymentType === 'freelancer_payout' &&
        getMonthKey(p.paymentDate || p.createdAt) === currentMonthKey
    )
    .reduce((sum, p) => sum + Number(p.inrEquivalentAmount ?? p.amount ?? 0), 0);

  const thisMonthOpExpenses = expenses
    .filter(
      (e) =>
        !e.freelancerPayoutId &&
        !e.archived &&
        getMonthKey(e.date || e.createdAt) === currentMonthKey
    )
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const thisMonthExpensesAndPayouts = Math.round((thisMonthPayouts + thisMonthOpExpenses) * 100) / 100;
  const thisMonthProfit = Math.round((thisMonthRevenue - thisMonthExpensesAndPayouts) * 100) / 100;
  const remainingToTarget = Math.max(0, Math.round((monthlyTarget - thisMonthProfit) * 100) / 100);
  const percentAchieved = Math.max(0, Math.min(200, Math.round((thisMonthProfit / monthlyTarget) * 1000) / 10));

  let estimatedPortfolioProfit = 0;
  let actualRealizedProfit = 0;
  let totalProjectBudget = 0;
  projects
    .filter((p) => !p.isDemoWork && p.status !== 'cancelled')
    .forEach((p) => {
      const ps = computeProjectProfitSummary(p, payments, expenses);
      estimatedPortfolioProfit += ps.estimatedProfit;
      actualRealizedProfit += ps.actualProjectProfit;
      totalProjectBudget += ps.budget;
    });

  const averageMarginPct =
    financial.totalCollected > 0
      ? Math.round((financial.netCashflow / financial.totalCollected) * 1000) / 10
      : totalProjectBudget > 0
      ? Math.round((estimatedPortfolioProfit / totalProjectBudget) * 1000) / 10
      : 0;

  // Build 6-month trend ending at current month
  const monthlyHistory: { month: string; revenue: number; costs: number; profit: number; target: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
    const mRev = payments
      .filter(
        (p) =>
          p.status === 'completed' &&
          p.paymentType === 'client_payment' &&
          !p.isDemoWork &&
          getMonthKey(p.paymentDate || p.createdAt) === key
      )
      .reduce((sum, p) => sum + Number(p.inrEquivalentAmount ?? p.amount ?? 0), 0);
    const mPay = payments
      .filter(
        (p) =>
          p.status === 'completed' &&
          p.paymentType === 'freelancer_payout' &&
          getMonthKey(p.paymentDate || p.createdAt) === key
      )
      .reduce((sum, p) => sum + Number(p.inrEquivalentAmount ?? p.amount ?? 0), 0);
    const mExp = expenses
      .filter((e) => !e.freelancerPayoutId && !e.archived && getMonthKey(e.date || e.createdAt) === key)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0);
    const mCosts = Math.round((mPay + mExp) * 100) / 100;
    monthlyHistory.push({
      month: formatMonthLabel(key),
      revenue: Math.round(mRev * 100) / 100,
      costs: mCosts,
      profit: Math.round((mRev - mCosts) * 100) / 100,
      target: monthlyTarget
    });
  }

  return {
    monthlyTarget,
    thisMonthRevenue: Math.round(thisMonthRevenue * 100) / 100,
    thisMonthExpensesAndPayouts,
    thisMonthProfit,
    remainingToTarget,
    percentAchieved,
    cashSurplus: financial.netCashflow,
    estimatedPortfolioProfit: Math.round(estimatedPortfolioProfit * 100) / 100,
    actualRealizedProfit: Math.round(actualRealizedProfit * 100) / 100,
    averageMarginPct,
    targetMarginPct,
    targetHit: thisMonthProfit >= monthlyTarget,
    monthlyHistory
  };
}

export function buildMyDayAgenda(): CrmMyDayAgenda {
  const leads = getStoredLeads();
  const tasks = getStoredTasks();
  const projects = getStoredProjects();
  const invoices = getStoredInvoices();
  const freelancers = getStoredFreelancers();
  const reminders = getStoredReminders();

  const todayDate = new Date();
  const todayStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(
    todayDate.getDate()
  ).padStart(2, '0')}`;
  const inThreeDays = new Date(todayDate.getTime() + 3 * 86400000).toISOString().split('T')[0];

  const todaysFollowUps: CrmMyDayItem[] = [];
  leads.forEach((l) => {
    if (l.pipelineStage === 'won' || l.pipelineStage === 'lost') return;
    const fDate = l.followUpAt ? l.followUpAt.split('T')[0] : '';
    if (fDate && fDate <= todayStr) {
      todaysFollowUps.push({
        id: `fu_lead_${l.id}`,
        category: 'followup',
        title: l.name,
        subtitle: `${l.service || 'Inquiry'} · Follow-up due`,
        dueDate: fDate,
        priority: l.priority || 'medium',
        targetModule: 'leads',
        entityId: l.id,
        overdue: fDate < todayStr
      });
    }
  });
  reminders.forEach((r) => {
    if (r.isCompleted || r.isDynamic) return;
    const targetDay = (r.snoozedUntil || r.targetDate || '').split('T')[0];
    if (targetDay && targetDay <= todayStr) {
      todaysFollowUps.push({
        id: `fu_rem_${r.id}`,
        category: 'followup',
        title: r.title,
        subtitle: r.subtitle || `Reminder (${r.type.replace(/_/g, ' ')})`,
        dueDate: targetDay,
        priority: r.priority || 'medium',
        targetModule: 'reminders',
        entityId: r.id,
        overdue: targetDay < todayStr
      });
    }
  });

  const pendingLeadReplies: CrmMyDayItem[] = leads
    .filter((l) => {
      const stage = l.pipelineStage || 'new';
      return stage === 'new' || stage === 'contacted' || stage === 'negotiation';
    })
    .slice(0, 8)
    .map((l) => ({
      id: `reply_lead_${l.id}`,
      category: 'pending_reply',
      title: l.name,
      subtitle: `${l.service || 'Inquiry'} · ${String(l.pipelineStage || 'new').replace(/_/g, ' ')}`,
      dueDate: (l.submittedAt || l.createdAt || '').split('T')[0],
      priority: l.priority || 'medium',
      amount: l.estimatedValue || undefined,
      targetModule: 'leads',
      entityId: l.id
    }));

  const todaysTasks: CrmMyDayItem[] = tasks
    .filter((t) => {
      if (t.status === 'completed' || t.archived) return false;
      const d = (t.dueDate || '').split('T')[0];
      return !d || d <= todayStr;
    })
    .slice(0, 8)
    .map((t) => {
      const d = (t.dueDate || '').split('T')[0];
      return {
        id: `task_${t.id}`,
        category: 'task_due',
        title: t.title,
        subtitle: `${t.projectTitle || 'General'} · ${t.assignedFreelancerName || 'Unassigned'}`,
        dueDate: d || undefined,
        priority: t.priority || 'medium',
        targetModule: 'tasks',
        entityId: t.id,
        overdue: Boolean(d && d < todayStr)
      };
    });

  const upcomingDeadlines: CrmMyDayItem[] = projects
    .filter((p) => {
      if (p.status === 'completed' || p.status === 'cancelled' || p.status === 'delivered') return false;
      const d = (p.deadline || '').split('T')[0];
      return Boolean(d && d <= inThreeDays);
    })
    .map((p) => {
      const d = (p.deadline || '').split('T')[0];
      return {
        id: `proj_dl_${p.id}`,
        category: 'project_deadline',
        title: p.title,
        subtitle: `${p.clientName} · Due ${d}`,
        dueDate: d,
        priority: p.priority || 'high',
        targetModule: 'projects',
        entityId: p.id,
        overdue: d < todayStr
      };
    });

  const clientPaymentsDue: CrmMyDayItem[] = invoices
    .filter((inv) => inv.status !== 'paid' && inv.status !== 'cancelled' && (inv.balanceDue || 0) > 0)
    .slice(0, 8)
    .map((inv) => ({
      id: `inv_due_${inv.id}`,
      category: 'payment_due',
      title: `${inv.invoiceNumber} · ${inv.clientName}`,
      subtitle: `Due ${inv.dueDate} · ${inv.status.replace(/_/g, ' ')}`,
      dueDate: inv.dueDate,
      priority: inv.status === 'overdue' || (inv.dueDate && inv.dueDate < todayStr) ? 'urgent' : 'high',
      amount: inv.balanceDue,
      targetModule: 'invoices',
      entityId: inv.id,
      overdue: Boolean(inv.dueDate && inv.dueDate < todayStr)
    }));

  const freelancerPayoutsDue: CrmMyDayItem[] = freelancers
    .filter((f) => (f.pendingBalance ?? f.paymentPending ?? 0) > 0)
    .map((f) => ({
      id: `fl_pay_${f.id}`,
      category: 'payout_due',
      title: f.name,
      subtitle: `${f.specialty || f.skills?.[0] || 'Freelancer'} · Pending settlement`,
      priority: 'high',
      amount: f.pendingBalance ?? f.paymentPending ?? 0,
      targetModule: 'freelancers',
      entityId: f.id
    }));

  const projectsAwaitingApproval: CrmMyDayItem[] = projects
    .filter((p) => p.status === 'in_review' || p.status === 'revisions' || p.status === 'approved')
    .map((p) => ({
      id: `proj_appr_${p.id}`,
      category: 'awaiting_approval',
      title: p.title,
      subtitle: `${p.clientName} · ${p.status.replace(/_/g, ' ')}`,
      dueDate: p.deadline,
      priority: 'high',
      targetModule: 'projects',
      entityId: p.id
    }));

  const totalActionableCount =
    todaysFollowUps.length +
    pendingLeadReplies.length +
    todaysTasks.length +
    upcomingDeadlines.length +
    clientPaymentsDue.length +
    freelancerPayoutsDue.length +
    projectsAwaitingApproval.length;

  return {
    todaysFollowUps,
    pendingLeadReplies,
    todaysTasks,
    upcomingDeadlines,
    clientPaymentsDue,
    freelancerPayoutsDue,
    projectsAwaitingApproval,
    totalActionableCount
  };
}

export function getStoredCrmAuditLogs(): CrmAuditLogEntry[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(AUDIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordCrmAuditEvent(
  action: string,
  entityType: CrmAuditLogEntry['entityType'],
  summary: string,
  entityId?: string,
  metadata?: Record<string, string | number | boolean>
): CrmAuditLogEntry {
  const sanitizedMeta: Record<string, string | number | boolean> | undefined = metadata
    ? Object.entries(metadata).reduce((acc, [k, v]) => {
        const lower = k.toLowerCase();
        if (SENSITIVE_AUDIT_KEYS.some((bad) => lower.includes(bad))) {
          acc[k] = '[REDACTED]';
        } else {
          acc[k] = v;
        }
        return acc;
      }, {} as Record<string, string | number | boolean>)
    : undefined;

  const entry: CrmAuditLogEntry = {
    id: `audit_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    action,
    entityType,
    entityId,
    summary,
    actor: 'Rohit Verma (Owner)',
    timestamp: new Date().toISOString(),
    metadata: sanitizedMeta
  };

  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const existing = getStoredCrmAuditLogs();
      const updated = [entry, ...existing].slice(0, 250);
      window.localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore storage quota failure
    }
  }
  return entry;
}

export interface ExtendedBusinessReports {
  serviceProfitability: {
    service: string;
    projectCount: number;
    revenue: number;
    freelancerCost: number;
    directExpenses: number;
    profit: number;
    marginPct: number;
  }[];
  clientRevenueBreakdown: {
    clientId: string;
    clientName: string;
    projectsCount: number;
    repeatClient: boolean;
    totalBilled: number;
    totalCollected: number;
    outstanding: number;
  }[];
  freelancerCostBreakdown: {
    freelancerId: string;
    freelancerName: string;
    projectsAssigned: number;
    agreedTotal: number;
    paidTotal: number;
    pendingBalance: number;
  }[];
  repeatClientsCount: number;
  repeatOrderRatePct: number;
}

export function computeExtendedBusinessReports(): ExtendedBusinessReports {
  const clients = getStoredClients();
  const projects = getStoredProjects().filter((p) => !p.isDemoWork && p.status !== 'cancelled');
  const payments = getStoredPayments();
  const expenses = getStoredExpenses();
  const freelancers = getStoredFreelancers();

  const serviceMap = new Map<
    string,
    { service: string; projectCount: number; revenue: number; freelancerCost: number; directExpenses: number }
  >();

  projects.forEach((p) => {
    const key = (p.serviceCategory || 'Digital Services').trim();
    const ps = computeProjectProfitSummary(p, payments, expenses);
    const cur = serviceMap.get(key) || {
      service: key,
      projectCount: 0,
      revenue: 0,
      freelancerCost: 0,
      directExpenses: 0
    };
    cur.projectCount += 1;
    cur.revenue += ps.realizedRevenue > 0 ? ps.realizedRevenue : ps.budget;
    cur.freelancerCost += ps.actualFreelancerPaid > 0 ? ps.actualFreelancerPaid : ps.agreedFreelancerCost;
    cur.directExpenses += ps.actualDirectExpensesPaid + (ps.actualDirectExpensesPaid === 0 ? ps.additionalExpenses : 0);
    serviceMap.set(key, cur);
  });

  const serviceProfitability = Array.from(serviceMap.values())
    .map((s) => {
      const profit = Math.round((s.revenue - s.freelancerCost - s.directExpenses) * 100) / 100;
      const marginPct = s.revenue > 0 ? Math.round((profit / s.revenue) * 1000) / 10 : 0;
      return { ...s, profit, marginPct };
    })
    .sort((a, b) => b.profit - a.profit);

  const clientRevenueBreakdown = clients
    .map((c) => {
      const cProjects = projects.filter((p) => p.clientId === c.id);
      return {
        clientId: c.id,
        clientName: c.name,
        projectsCount: Math.max(c.totalProjects || 0, cProjects.length),
        repeatClient: Math.max(c.totalProjects || 0, cProjects.length) > 1,
        totalBilled: c.totalBilled || 0,
        totalCollected: c.totalPaid || 0,
        outstanding: c.outstandingBalance || 0
      };
    })
    .sort((a, b) => b.totalCollected - a.totalCollected);

  const repeatClientsCount = clientRevenueBreakdown.filter((c) => c.repeatClient).length;
  const repeatOrderRatePct =
    clients.length > 0 ? Math.round((repeatClientsCount / clients.length) * 1000) / 10 : 0;

  const freelancerCostBreakdown = freelancers
    .map((f) => ({
      freelancerId: f.id,
      freelancerName: f.name,
      projectsAssigned: projects.filter((p) => (p.assignedFreelancerIds || []).includes(f.id)).length,
      agreedTotal: f.agreedAmount || 0,
      paidTotal: f.paidAmount ?? f.paymentPaidTotal ?? 0,
      pendingBalance: f.pendingBalance ?? f.paymentPending ?? 0
    }))
    .sort((a, b) => b.paidTotal + b.pendingBalance - (a.paidTotal + a.pendingBalance));

  return {
    serviceProfitability,
    clientRevenueBreakdown,
    freelancerCostBreakdown,
    repeatClientsCount,
    repeatOrderRatePct
  };
}

/**
 * CSV & Excel Export with Spreadsheet Formula Injection Defense
 */
function sanitizeSpreadsheetCell(value: unknown): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (safe.includes(',') || safe.includes('"')) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function exportRowsToCsv(filename: string, headers: string[], rows: (string | number | boolean | undefined)[][]): string {
  const csvLines = [
    headers.map(sanitizeSpreadsheetCell).join(','),
    ...rows.map((r) => r.map(sanitizeSpreadsheetCell).join(','))
  ];
  const csvContent = '\uFEFF' + csvLines.join('\n');
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof Blob !== 'undefined') {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  return csvContent;
}

export function exportRowsToExcelHtml(
  filename: string,
  sheetTitle: string,
  headers: string[],
  rows: (string | number | boolean | undefined)[][]
): string {
  const escapeHtml = (v: unknown) => {
    const raw = String(v ?? '');
    const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
    return safe
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  };
  const tableHtml = `
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
<head><meta charset="utf-8" /></head>
<body>
  <table border="1">
    <caption><strong>${escapeHtml(sheetTitle)}</strong></caption>
    <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
    <tbody>
      ${rows.map((r) => `<tr>${r.map((cell) => `<td>${escapeHtml(cell)}</td>`).join('')}</tr>`).join('')}
    </tbody>
  </table>
</body>
</html>`.trim();

  if (typeof window !== 'undefined' && typeof document !== 'undefined' && typeof Blob !== 'undefined') {
    const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename.endsWith('.xls') ? filename : `${filename}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
  return tableHtml;
}

/**
 * CSV / Delimited Parser & Safe Import Preview
 */
export function parseDelimitedText(rawText: string): { headers: string[]; rows: Record<string, string>[] } {
  const trimmed = (rawText || '').replace(/^\uFEFF/, '').trim();
  if (!trimmed) return { headers: [], rows: [] };

  const firstLine = trimmed.split(/\r?\n/)[0] || '';
  const delimiter = firstLine.includes('\t') && !firstLine.includes(',') ? '\t' : ',';

  const parseLine = (line: string): string[] => {
    const cols: string[] = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (ch === delimiter && !inQuotes) {
        cols.push(current.trim());
        current = '';
      } else {
        current += ch;
      }
    }
    cols.push(current.trim());
    return cols;
  };

  const lines = trimmed.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length === 0) return { headers: [], rows: [] };

  const headers = parseLine(lines[0]).map((h, i) => h || `Column ${i + 1}`);
  const rows = lines.slice(1).map((line) => {
    const vals = parseLine(line);
    const obj: Record<string, string> = {};
    headers.forEach((h, idx) => {
      obj[h] = vals[idx] ?? '';
    });
    return obj;
  });
  return { headers, rows };
}

export interface ImportFieldMapping {
  nameCol: string;
  phoneCol: string;
  emailCol: string;
  serviceCol: string;
  amountCol: string;
  statusCol: string;
  typeCol?: string;
}

export function previewCrmImportRows(
  rows: Record<string, string>[],
  mapping: ImportFieldMapping,
  defaultClassification: 'paid_order' | 'potential_lead' | 'demo_work',
  targetEntity: CrmImportTargetEntity
): CrmImportRowPreview[] {
  const existingLeads = getStoredLeads();
  const existingClients = getStoredClients();
  const seenPhones = new Set<string>();
  const seenEmails = new Set<string>();

  return rows.map((raw, idx) => {
    const rawName = (raw[mapping.nameCol] || '').trim();
    const rawPhone = (raw[mapping.phoneCol] || '').trim();
    const rawEmail = (raw[mapping.emailCol] || '').trim().toLowerCase();
    const rawService = (raw[mapping.serviceCol] || 'Digital Services').trim();
    const rawAmountStr = (raw[mapping.amountCol] || '0').replace(/[^0-9.-]/g, '');
    const parsedAmount = Number(rawAmountStr);
    const amount = Number.isFinite(parsedAmount) && parsedAmount >= 0 ? parsedAmount : 0;
    const rawStatus = (raw[mapping.statusCol] || 'new').trim();
    const rawType = mapping.typeCol ? (raw[mapping.typeCol] || '').trim().toLowerCase() : '';

    let recordClassification = defaultClassification;
    if (rawType.includes('demo') || rawType.includes('concept')) {
      recordClassification = 'demo_work';
    } else if (rawType.includes('paid') || rawType.includes('order') || rawType.includes('client')) {
      recordClassification = 'paid_order';
    } else if (rawType.includes('lead') || rawType.includes('prospect')) {
      recordClassification = 'potential_lead';
    }

    const normalizedPhone = normalizePhoneNumber(rawPhone);
    const normalizedName = rawName || (normalizedPhone ? `Contact ${normalizedPhone.slice(-4)}` : '');

    const validationErrors: string[] = [];
    if (!normalizedName && !normalizedPhone && !rawEmail) {
      validationErrors.push('Row missing name, phone, and email.');
    }
    if (rawPhone && normalizedPhone.length < 7) {
      validationErrors.push('Phone number looks shorter than 7 digits.');
    }
    if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
      validationErrors.push('Invalid email syntax.');
    }

    let isDuplicate = false;
    let duplicateReason: string | undefined;

    if (normalizedPhone.length >= 7) {
      if (seenPhones.has(normalizedPhone)) {
        isDuplicate = true;
        duplicateReason = 'Duplicate phone in current import batch';
      } else if (
        targetEntity === 'leads' &&
        existingLeads.some((l) => normalizePhoneNumber(l.phone || '') === normalizedPhone)
      ) {
        isDuplicate = true;
        duplicateReason = 'Phone already exists in Leads';
      } else if (
        targetEntity !== 'leads' &&
        existingClients.some((c) => normalizePhoneNumber(c.phone || '') === normalizedPhone)
      ) {
        isDuplicate = true;
        duplicateReason = 'Phone already exists in Clients';
      }
      seenPhones.add(normalizedPhone);
    }

    if (!isDuplicate && rawEmail) {
      if (seenEmails.has(rawEmail)) {
        isDuplicate = true;
        duplicateReason = 'Duplicate email in current import batch';
      } else if (
        targetEntity === 'leads' &&
        existingLeads.some((l) => (l.email || '').trim().toLowerCase() === rawEmail)
      ) {
        isDuplicate = true;
        duplicateReason = 'Email already exists in Leads';
      } else if (
        targetEntity !== 'leads' &&
        existingClients.some((c) => (c.email || '').trim().toLowerCase() === rawEmail)
      ) {
        isDuplicate = true;
        duplicateReason = 'Email already exists in Clients';
      }
      seenEmails.add(rawEmail);
    }

    return {
      rowIndex: idx + 1,
      raw,
      normalizedName,
      normalizedPhone: rawPhone ? (rawPhone.startsWith('+') ? `+${normalizedPhone}` : normalizedPhone) : '',
      normalizedEmail: rawEmail,
      service: rawService,
      amount,
      status: rawStatus,
      recordClassification,
      isValid: validationErrors.length === 0,
      isDuplicate,
      duplicateReason,
      validationErrors
    };
  });
}

export async function executeBatchCrmImport(
  previews: CrmImportRowPreview[],
  targetEntity: CrmImportTargetEntity,
  options?: { skipDuplicates?: boolean; markAsDemoSandbox?: boolean }
): Promise<{ imported: number; skippedDuplicates: number; invalidSkipped: number }> {
  const skipDuplicates = options?.skipDuplicates ?? true;
  const markDemoSandbox = options?.markAsDemoSandbox ?? false;
  let imported = 0;
  let skippedDuplicates = 0;
  let invalidSkipped = 0;

  for (const row of previews) {
    if (!row.isValid) {
      invalidSkipped++;
      continue;
    }
    if (row.isDuplicate && skipDuplicates) {
      skippedDuplicates++;
      continue;
    }

    const isDemoWork = row.recordClassification === 'demo_work';
    if (targetEntity === 'leads' || row.recordClassification === 'potential_lead') {
      await saveLeadWithCloud({
        name: row.normalizedName,
        phone: row.normalizedPhone,
        email: row.normalizedEmail,
        service: row.service,
        estimatedValue: row.amount,
        status: 'new',
        pipelineStage: row.status.toLowerCase().includes('won') ? 'won' : 'new',
        source: 'csv_import',
        isDemoWork,
        isDemo: markDemoSandbox,
        notes: `Imported row #${row.rowIndex} (${row.recordClassification.replace(/_/g, ' ')})`
      });
      imported++;
    } else if (targetEntity === 'clients') {
      await saveClientWithCloud({
        name: row.normalizedName,
        phone: row.normalizedPhone,
        email: row.normalizedEmail || (row.normalizedPhone ? `${normalizePhoneNumber(row.normalizedPhone)}@client.rohitwork.in` : ''),
        status: 'active',
        isDemo: markDemoSandbox,
        notes: `Imported row #${row.rowIndex} (${row.recordClassification.replace(/_/g, ' ')})`
      });
      imported++;
    } else {
      const clientRes = await saveClientWithCloud({
        name: row.normalizedName,
        phone: row.normalizedPhone,
        email: row.normalizedEmail || (row.normalizedPhone ? `${normalizePhoneNumber(row.normalizedPhone)}@client.rohitwork.in` : ''),
        status: 'active',
        isDemo: markDemoSandbox
      });
      await saveProjectWithCloud({
        title: `${row.normalizedName} — ${row.service}`,
        clientId: clientRes.client.id,
        clientName: clientRes.client.name,
        serviceCategory: row.service,
        budget: row.amount,
        status: row.status.toLowerCase().includes('complet') ? 'completed' : 'in_progress',
        isDemoWork,
        isDemo: markDemoSandbox
      });
      imported++;
    }
  }

  recordCrmAuditEvent(
    'batch_import',
    'import',
    `Imported ${imported} ${targetEntity} record(s) (${skippedDuplicates} duplicate skipped, ${invalidSkipped} invalid skipped)`,
    undefined,
    { targetEntity, imported, skippedDuplicates, invalidSkipped }
  );

  return { imported, skippedDuplicates, invalidSkipped };
}

/**
 * Safe URL validation against javascript:/data: injection
 */
export function isSafeExternalUrl(url?: string): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  return /^https?:\/\//i.test(trimmed) || /^mailto:/i.test(trimmed) || /^tel:/i.test(trimmed);
}

let pendingWorkflowIntent: import('../types/crm').CrmWorkflowNavigationIntent | null = null;
export const CRM_WORKFLOW_INTENT_EVENT = 'rohitwork-crm-workflow-intent';

export function dispatchCrmWorkflowIntent(
  intent: Omit<import('../types/crm').CrmWorkflowNavigationIntent, 'requestedAt'>
): void {
  const fullIntent: import('../types/crm').CrmWorkflowNavigationIntent = {
    ...intent,
    requestedAt: Date.now()
  };
  pendingWorkflowIntent = fullIntent;
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CRM_WORKFLOW_INTENT_EVENT, { detail: fullIntent }));
  }
}

export function consumeCrmWorkflowIntent(
  moduleId: import('../types/crm').CrmModuleId
): import('../types/crm').CrmWorkflowNavigationIntent | null {
  if (!pendingWorkflowIntent || pendingWorkflowIntent.targetModule !== moduleId) {
    return null;
  }
  // Expire intents older than 15 seconds to avoid stale auto-opening
  if (Date.now() - pendingWorkflowIntent.requestedAt > 15000) {
    pendingWorkflowIntent = null;
    return null;
  }
  const matched = pendingWorkflowIntent;
  pendingWorkflowIntent = null;
  return matched;
}
