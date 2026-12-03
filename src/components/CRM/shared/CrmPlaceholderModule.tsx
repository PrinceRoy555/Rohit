import React from 'react';
import { CrmModuleMeta } from '../../../types/crm';
import { ArrowLeft, Clock, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import * as LucideIcons from 'lucide-react';

interface CrmPlaceholderModuleProps {
  module: CrmModuleMeta;
  onNavigateToDashboard: () => void;
}

export const CrmPlaceholderModule: React.FC<CrmPlaceholderModuleProps> = ({
  module,
  onNavigateToDashboard
}) => {
  const IconComponent = (LucideIcons as any)[module.iconName] || Sparkles;

  const plannedFeaturesByModule: Record<string, string[]> = {
    leads: [
      'Visual Lead Kanban Pipeline (New, Contacted, Qualified, Won, Lost)',
      'Lead Scoring & Follow-up Scheduler with automated alarms',
      'One-click client WhatsApp outreach with pre-formatted pitches',
      'Full inquiry message inspection and internal admin notes'
    ],
    clients: [
      'Comprehensive client directory with lifetime value tracking',
      'Direct contact card with WhatsApp, Phone, and Email shortcuts',
      'Linked active projects, billed invoices, and payment histories',
      'Custom client tags and business intelligence profiles'
    ],
    projects: [
      'End-to-end creative project pipeline & delivery milestone tracker',
      'Service scope, deadline countdown, and budget balance meters',
      'Freelancer assignments and client review checkpoints',
      'Deliverable checklist with asset links'
    ],
    freelancers: [
      'Admin-Only freelancer directory (No external accounts or logins)',
      'Contact profiles, specialized skills matrix & agreed rates',
      'Project & task assignment with delivery deadline enforcement',
      'Revision rounds tracking and pending payout balances'
    ],
    tasks: [
      'Interactive Kanban task board with Drag-and-Drop capability',
      'Task priority matrix (Low, Medium, High, Urgent)',
      'Freelancer association and direct project linkage',
      'Revision feedback rounds and sign-off status'
    ],
    quotations: [
      'Visual estimate builder with itemized pricing and deliverables',
      'Automated discount and tax calculation engine',
      'Direct proposal delivery via WhatsApp and printable PDF',
      'Quotation-to-Invoice one-click conversion'
    ],
    invoices: [
      'Professional branded invoice generation with unique invoice numbers',
      'Split & milestone payments tracking with balance due monitoring',
      'Overdue payment reminders and payment receipt generation',
      'Export to PDF and direct client WhatsApp delivery'
    ],
    payments: [
      'Real-time transaction ledger (UPI, Bank Transfer, Stripe, Cash)',
      'Automated reconciliation against client invoices',
      'Receipt generation and payment status tracking',
      'Monthly collected revenue analytics'
    ],
    expenses: [
      'Operating cost ledger (Freelancer payouts, software, marketing, office)',
      'Project-level cost attribution and profit margin analysis',
      'Tax deductible categorization and receipt uploads',
      'Net agency profit & loss computation'
    ],
    'ai-assistant': [
      'Context-aware client message generator powered by Gemini AI',
      'Pre-built response playbooks: Quick Pitches, Scope Clarifications, Payment Follow-ups',
      'Tone adjustments: Professional, Friendly, Persuasive, or Urgent',
      '1-Click launch directly into client WhatsApp Web or App'
    ],
    reports: [
      'Executive financial charts (MRR, quarterly revenue, expense breakdowns)',
      'Lead conversion velocity & acquisition channel analytics',
      'Project completion turnaround times and freelancer performance rankings',
      'Exportable CSV and PDF summary reports'
    ],
    reminders: [
      'Automated time-sensitive alerts for overdue client invoices',
      'Impending project delivery milestone warnings',
      'Scheduled client follow-up calls and WhatsApp check-ins',
      'Browser push and email notification integrations'
    ],
    settings: [
      'Admin profile and contact security management',
      'Default currency (₹ INR / $ USD) and tax configuration',
      'WhatsApp Business link & prefilled message templates',
      'Firestore database health diagnostics and backup exports'
    ]
  };

  const features = plannedFeaturesByModule[module.id] || [
    'Modular data management architecture',
    'Real-time Firestore synchronization',
    'Admin-only permission isolation',
    'Full responsive desktop & mobile support'
  ];

  const phaseLabel =
    module.phase === 2
      ? 'Phase 2: Core Relationships & Execution'
      : module.phase === 3
      ? 'Phase 3: Financial & Invoice Suite'
      : 'Phase 4: Intelligence & Analytics';

  return (
    <div className="space-y-5">
      {/* Top Banner */}
      <div className="bg-[#11141B] border border-[#232732] rounded-xl p-6 text-white">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#5d87ff]/16 border border-[#5d87ff]/30 text-[#5d87ff] flex items-center justify-center shrink-0">
              <IconComponent className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[#93C5FD] bg-[#5d87ff]/16 px-2.5 py-0.5 rounded-md border border-[#5d87ff]/30">
                  {phaseLabel}
                </span>
                {module.adminOnly && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-md">
                    <ShieldCheck className="w-3 h-3" />
                    Admin Only
                  </span>
                )}
              </div>
              <h1 className="text-[20px] sm:text-[22px] font-semibold tracking-tight mt-1.5">
                {module.label}
              </h1>
              <p className="text-[13px] text-[#A6B0C2] mt-0.5 max-w-xl">
                {module.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onNavigateToDashboard}
            className="flex items-center gap-2 text-[12.5px] font-medium px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white transition-colors cursor-pointer self-start sm:self-auto shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </button>
        </div>
      </div>

      {/* Main Roadmap Card */}
      <div className="bg-white dark:bg-[#1c2536] border border-[#dfe5ef] dark:border-[#232732] rounded-xl p-6">
        <div className="flex items-center gap-2 mb-3 text-[#11141B] dark:text-[#F3F5F8] font-semibold text-[15px]">
          <Clock className="w-4.5 h-4.5 text-[#5d87ff] dark:text-[#5d87ff]" />
          <span>Planned Capabilities for {module.label}</span>
        </div>
        <p className="text-[13px] text-[#4A5264] dark:text-[#A6B0C2] mb-5">
          Core CRM workflows and dashboards are live. Additional capability notes for <strong>{phaseLabel}</strong>:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {features.map((feat, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 p-3.5 rounded-lg bg-[#F8F9FB] dark:bg-[#1C2029] border border-[#dfe5ef] dark:border-[#232732]"
            >
              <div className="w-6 h-6 rounded-full bg-[#5d87ff]/10 dark:bg-[#5d87ff]/16 text-[#5d87ff] dark:text-[#5d87ff] flex items-center justify-center shrink-0 mt-0.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
              </div>
              <span className="text-[13px] font-medium text-[#11141B] dark:text-[#F3F5F8] leading-snug">
                {feat}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
