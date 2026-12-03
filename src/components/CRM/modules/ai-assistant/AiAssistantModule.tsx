import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  MessageSquare,
  Copy,
  Check,
  Send,
  ExternalLink,
  ShieldCheck,
  Languages,
  User,
  Phone,
  Tag,
  DollarSign,
  FileText,
  Clock,
  Layers,
  HelpCircle,
  RefreshCw,
  Zap,
  Info,
  CheckCircle2,
  ChevronRight,
  AlertTriangle,
  XCircle,
  History,
  Trash2,
  Edit3,
  Lock,
  Calendar,
  ArrowRight,
  CheckCircle,
  Mail,
  ShieldAlert
} from 'lucide-react';
import {
  CrmLead,
  AiReplyTone,
  AiReplyLanguage,
  AiReplyContext,
  AiApprovalStatus,
  AiInquiryAnalysis,
  AiDraftItem,
  ConfiguredServicePricing,
  QuickReplyTemplate
} from '../../../../types/crm';
import {
  getStoredLeads,
  SERVICE_PRICING_CATALOG,
  QUICK_REPLY_TEMPLATES,
  normalizePhoneNumber,
  getStoredAiDrafts,
  saveStoredAiDrafts,
  createAiDraft,
  updateAiDraft,
  submitAiDraftForApproval,
  approveAiDraft,
  rejectAiDraft,
  resetAiDraftToDraft,
  markAiDraftSent,
  deleteAiDraft,
  checkAiServiceStatus,
  analyzeInquiryWithSafety,
  findRateCardForService
} from '../../../../services/crmStorageService';
import { CrmPageHeader } from '../../shared/CrmPageHeader';

interface AiAssistantModuleProps {
  onNavigateToModule?: (moduleId: any) => void;
  userRole?: string;
  userEmail?: string;
}

export const AiAssistantModule: React.FC<AiAssistantModuleProps> = ({
  onNavigateToModule,
  userRole = 'editor',
  userEmail = ''
}) => {
  const [leads, setLeads] = useState<CrmLead[]>([]);
  const [selectedLeadId, setSelectedLeadId] = useState<string>('');

  // AI Service Provider Status
  const [aiStatus, setAiStatus] = useState<{
    available: boolean;
    provider: 'gemini' | 'deterministic';
    model: string;
    offlineMode: boolean;
    label: string;
    note: string;
  }>({
    available: false,
    provider: 'deterministic',
    model: 'deterministic-studio-engine',
    offlineMode: true,
    label: 'Checking AI status...',
    note: 'Initializing engine...'
  });

  // Form Inputs
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [serviceName, setServiceName] = useState<string>(SERVICE_PRICING_CATALOG[0].service);
  const [inquiryMessage, setInquiryMessage] = useState<string>('');
  const [context, setContext] = useState<AiReplyContext>('general_inquiry');
  const [language, setLanguage] = useState<AiReplyLanguage>('hinglish');
  const [tone, setTone] = useState<AiReplyTone>('polite');

  // Inquiry Analysis State
  const [analysis, setAnalysis] = useState<AiInquiryAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const activeAnalysisIdRef = useRef<number>(0);

  // Active Draft State
  const [currentDraft, setCurrentDraft] = useState<AiDraftItem | null>(null);
  const [draftText, setDraftText] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [activeRateCard, setActiveRateCard] = useState<ConfiguredServicePricing>(SERVICE_PRICING_CATALOG[0]);

  // Drafts Queue & History
  const [storedDrafts, setStoredDrafts] = useState<AiDraftItem[]>([]);
  const [queueFilter, setQueueFilter] = useState<'all' | AiApprovalStatus>('all');
  const [activeTab, setActiveTab] = useState<'editor' | 'queue' | 'audit'>('editor');

  // Modals & Action Confirmations
  const [rejectionModalOpen, setRejectionModalOpen] = useState<boolean>(false);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [confirmSentModalOpen, setConfirmSentModalOpen] = useState<boolean>(false);
  const [confirmSentChannel, setConfirmSentChannel] = useState<'whatsapp' | 'email' | 'manual'>('whatsapp');
  const [confirmSentNote, setConfirmSentNote] = useState<string>('');

  // Banner Notification
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'warning' | 'info'; message: string } | null>(null);

  // Load leads and initial drafts queue
  useEffect(() => {
    const loadedLeads = getStoredLeads();
    setLeads(loadedLeads);

    const drafts = getStoredAiDrafts();
    setStoredDrafts(drafts);
    if (drafts.length > 0 && !currentDraft) {
      setCurrentDraft(drafts[0]);
      setDraftText(drafts[0].draftText);
      setClientName(drafts[0].clientName);
      setClientPhone(drafts[0].clientPhone || '');
      setClientEmail(drafts[0].clientEmail || '');
      setServiceName(drafts[0].serviceName);
      setInquiryMessage(drafts[0].inquiryMessage || '');
      setLanguage(drafts[0].language);
      setTone(drafts[0].tone);
      setContext(drafts[0].context);
      if (drafts[0].analysis) setAnalysis(drafts[0].analysis);
    }

    // Check backend AI status honestly
    checkAiServiceStatus().then((status) => {
      setAiStatus(status);
    });
  }, []);

  const refreshDraftsList = () => {
    const updated = getStoredAiDrafts();
    setStoredDrafts(updated);
    return updated;
  };

  const showNotification = (type: 'success' | 'error' | 'warning' | 'info', message: string) => {
    setBanner({ type, message });
    setTimeout(() => {
      setBanner((prev) => (prev?.message === message ? null : prev));
    }, 5000);
  };

  // Lead Selection
  const handleSelectLead = (leadId: string) => {
    setSelectedLeadId(leadId);
    if (!leadId) return;

    const lead = leads.find((l) => l.id === leadId);
    if (lead) {
      setClientName(lead.name || '');
      setClientPhone(lead.phone || '');
      setClientEmail(lead.email || '');
      if (lead.service) {
        setServiceName(lead.service);
        const match = SERVICE_PRICING_CATALOG.find(
          (s) =>
            s.service.toLowerCase().includes(lead.service.toLowerCase()) ||
            lead.service.toLowerCase().includes(s.service.toLowerCase())
        );
        if (match) setActiveRateCard(match);
      }
      if (lead.message) {
        setInquiryMessage(lead.message);
      }
      showNotification('info', `Autofilled details for lead: ${lead.name}`);
    }
  };

  // Service Selection
  const handleServiceChange = (serviceTitle: string) => {
    setServiceName(serviceTitle);
    const match = findRateCardForService(serviceTitle);
    setActiveRateCard(match);
  };

  // Run AI Inquiry Analysis
  const handleAnalyzeInquiry = async () => {
    if (!inquiryMessage.trim()) {
      showNotification('warning', 'Please enter or paste an incoming inquiry message to analyze.');
      return;
    }

    const requestId = ++activeAnalysisIdRef.current;
    setIsAnalyzing(true);
    try {
      const res = await analyzeInquiryWithSafety(inquiryMessage, {
        clientName,
        serviceName,
        language,
        tone
      });

      // Ignore stale response if a newer analysis was requested in the meantime
      if (requestId !== activeAnalysisIdRef.current) {
        console.log('[AI Inquiry Assistant] Discarding stale analysis response');
        return;
      }

      setAnalysis(res);

      // Fix Bug 3: ALWAYS populate Client Reply Draft with newly synthesized response
      if (res.suggestedReply) {
        setDraftText(res.suggestedReply);
        if (currentDraft && (currentDraft.status === 'draft' || currentDraft.status === 'edited')) {
          setCurrentDraft({
            ...currentDraft,
            draftText: res.suggestedReply,
            serviceName: res.requestedService || currentDraft.serviceName,
            analysis: res
          });
        }
      }

      // Fix Bug 2: ALWAYS synchronize serviceName and activeRateCard with detected service(s)
      if (res.requestedService) {
        const matchingCard = findRateCardForService(res.requestedService, res.detectedServices);
        setActiveRateCard(matchingCard);
        if (!res.detectedServices || res.detectedServices.length <= 1) {
          setServiceName(matchingCard.service);
        } else {
          setServiceName(res.requestedService);
        }
      }

      const providerLabel = res.provider === 'gemini'
        ? `Gemini Cloud (${res.model || 'gemini-3.6-flash'})`
        : 'Deterministic Studio Engine';
      showNotification('success', `Inquiry analyzed via ${providerLabel}.`);
    } catch (err: any) {
      showNotification('error', `Analysis failed: ${err.message || 'Unknown error'}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Create Draft Action
  const handleCreateDraft = () => {
    const textToUse = draftText.trim() || analysis?.suggestedReply || 'Draft reply pending generation.';
    const newDraft = createAiDraft({
      leadId: selectedLeadId || undefined,
      clientName: clientName || 'Prospective Client',
      clientPhone: clientPhone || undefined,
      clientEmail: clientEmail || undefined,
      serviceName,
      inquiryMessage,
      context,
      language,
      tone,
      draftText: textToUse,
      analysis: analysis || undefined,
      performedBy: userEmail || 'Operator',
      performedByEmail: userEmail
    });

    setCurrentDraft(newDraft);
    setDraftText(newDraft.draftText);
    refreshDraftsList();
    showNotification('success', 'New AI reply draft created with "Draft" status.');
  };

  // Save Draft Text Modifications
  const handleSaveDraftText = () => {
    if (!currentDraft) {
      handleCreateDraft();
      return;
    }

    const res = updateAiDraft(
      currentDraft.id,
      {
        draftText,
        serviceName,
        clientName,
        clientPhone,
        clientEmail,
        language,
        tone,
        context
      },
      userEmail || 'Operator',
      userEmail
    );

    if (res.success && res.draft) {
      setCurrentDraft(res.draft);
      refreshDraftsList();
      if (res.draft.isStale) {
        showNotification('warning', 'Draft was edited after approval. Stale approval has been safely invalidated.');
      } else {
        showNotification('success', 'Draft edits saved successfully.');
      }
    } else {
      showNotification('error', res.error || 'Failed to save draft.');
    }
  };

  // Submit for Owner Approval
  const handleSubmitApproval = () => {
    if (!currentDraft) {
      showNotification('warning', 'Please create or select a draft first.');
      return;
    }

    const res = submitAiDraftForApproval(
      currentDraft.id,
      userEmail || 'Operator',
      userEmail,
      'Submitted for explicit owner review'
    );

    if (res.success && res.draft) {
      setCurrentDraft(res.draft);
      refreshDraftsList();
      showNotification('info', 'Draft submitted for Owner Approval. Consequential delivery is locked until approved.');
    } else {
      showNotification('error', res.error || 'Submission failed.');
    }
  };

  // Owner Approve Action
  const handleApprove = () => {
    if (!currentDraft) return;

    if (userRole === 'viewer') {
      showNotification('error', 'Access Denied: Viewers cannot approve client-facing drafts.');
      return;
    }

    const res = approveAiDraft(currentDraft.id, userEmail || 'Rohit Verma', userRole, userEmail);
    if (res.success && res.draft) {
      setCurrentDraft(res.draft);
      refreshDraftsList();
      showNotification('success', 'Draft officially Approved by Owner. Ready for manual dispatch.');
    } else {
      showNotification('error', res.error || 'Approval failed.');
    }
  };

  // Owner Reject Action
  const handleRejectConfirm = () => {
    if (!currentDraft) return;
    if (!rejectionReason.trim()) {
      showNotification('warning', 'Mandatory rejection reason required.');
      return;
    }

    const res = rejectAiDraft(currentDraft.id, rejectionReason, userEmail || 'Rohit Verma', userRole, userEmail);
    if (res.success && res.draft) {
      setCurrentDraft(res.draft);
      refreshDraftsList();
      setRejectionModalOpen(false);
      setRejectionReason('');
      showNotification('info', 'Draft rejected by owner.');
    } else {
      showNotification('error', res.error || 'Rejection failed.');
    }
  };

  // Reset to Draft
  const handleResetToDraft = () => {
    if (!currentDraft) return;
    const res = resetAiDraftToDraft(currentDraft.id, userEmail || 'Operator', userEmail);
    if (res.success && res.draft) {
      setCurrentDraft(res.draft);
      refreshDraftsList();
      showNotification('info', 'Draft returned to working draft status.');
    }
  };

  // Open WhatsApp Preview Link (Explicitly does NOT mark as sent)
  const handleOpenWhatsAppPreview = () => {
    if (!draftText) return;
    const digits = normalizePhoneNumber(clientPhone);
    const encoded = encodeURIComponent(draftText);
    const url = digits
      ? `https://wa.me/91${digits}?text=${encoded}`
      : `https://wa.me/message/H4JLHPJ3NNGOK1?text=${encoded}`;

    window.open(url, '_blank');
    showNotification('info', 'WhatsApp preview opened. Note: Opening WhatsApp does NOT mark the draft as sent.');
  };

  // Confirm Sent Action
  const handleConfirmSentAction = () => {
    if (!currentDraft) return;
    if (currentDraft.status !== 'approved') {
      showNotification('error', 'Safety Block: Only owner-approved drafts can be confirmed as sent.');
      return;
    }

    const res = markAiDraftSent(
      currentDraft.id,
      confirmSentChannel,
      userEmail || 'Owner',
      confirmSentNote,
      userEmail
    );

    if (res.success && res.draft) {
      setCurrentDraft(res.draft);
      refreshDraftsList();
      setConfirmSentModalOpen(false);
      setConfirmSentNote('');
      showNotification('success', `Draft officially confirmed sent via ${confirmSentChannel.toUpperCase()}.`);
    } else {
      showNotification('error', res.error || 'Failed to confirm delivery.');
    }
  };

  // Copy trigger
  const handleCopy = () => {
    if (!draftText) return;
    navigator.clipboard.writeText(draftText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showNotification('success', 'Draft text copied to clipboard.');
  };

  // Apply Quick Template
  const handleApplyTemplate = (tmpl: QuickReplyTemplate) => {
    let replaced = tmpl.content
      .replace(/{clientName}/g, clientName || 'Client')
      .replace(/{serviceName}/g, serviceName)
      .replace(/{priceRange}/g, activeRateCard.typicalRange)
      .replace(/{timeline}/g, activeRateCard.timeline)
      .replace(/{deliverables}/g, activeRateCard.deliverables.map((d) => `• ${d}`).join('\n'))
      .replace(/{invoiceNumber}/g, 'RW-INV-2026-001')
      .replace(/{balanceDue}/g, '42,500')
      .replace(/{dueDate}/g, 'Nov 20, 2026')
      .replace(/{projectTitle}/g, 'Creative Production')
      .replace(/{reviewUrl}/g, 'https://drive.google.com/sample-review');

    setDraftText(replaced);
    setLanguage(tmpl.language);
    showNotification('info', `Applied template: ${tmpl.title}`);
  };

  // Load draft from queue
  const handleLoadDraftFromQueue = (d: AiDraftItem) => {
    setCurrentDraft(d);
    setDraftText(d.draftText);
    setClientName(d.clientName);
    setClientPhone(d.clientPhone || '');
    setClientEmail(d.clientEmail || '');
    setServiceName(d.serviceName);
    setInquiryMessage(d.inquiryMessage || '');
    setLanguage(d.language);
    setTone(d.tone);
    setContext(d.context);
    if (d.analysis) setAnalysis(d.analysis);
    setActiveTab('editor');
    showNotification('info', `Loaded draft for ${d.clientName}`);
  };

  // Delete draft
  const handleDeleteDraft = (id: string) => {
    if (confirm('Are you sure you want to delete this draft?')) {
      const res = deleteAiDraft(id, userEmail || 'Owner', userRole);
      if (res.success) {
        const remaining = refreshDraftsList();
        if (currentDraft?.id === id) {
          if (remaining.length > 0) {
            handleLoadDraftFromQueue(remaining[0]);
          } else {
            setCurrentDraft(null);
            setDraftText('');
          }
        }
        showNotification('info', 'Draft removed.');
      }
    }
  };

  const filteredQueue = storedDrafts.filter((d) => {
    if (queueFilter === 'all') return true;
    return d.status === queueFilter;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Header with Honest AI Status */}
      <CrmPageHeader
        title="AI Inquiry Assistant & Owner Approval System"
        subtitle="Analyze inbound client inquiries, generate verified studio drafts, and require explicit owner confirmation for consequential dispatches."
        icon={Sparkles}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {/* Real AI vs Fallback Mode Badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border ${
                aiStatus.available
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                  : 'bg-[#5d87ff]/8 dark:bg-[#5d87ff]/14 text-[#5d87ff] dark:text-[#5d87ff] border-[#5d87ff]/20 dark:border-[#5d87ff]/30'
              }`}
              title={aiStatus.note}
            >
              {aiStatus.available ? (
                <Sparkles className="w-4 h-4 text-emerald-600" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
              )}
              <span>{aiStatus.label}</span>
            </span>

            {/* Sub-Tabs */}
            <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-0.5 border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setActiveTab('editor')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                  activeTab === 'editor'
                    ? 'bg-white dark:bg-[#1c2536] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                Inquiry & Draft
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('queue')}
                className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 ${
                  activeTab === 'queue'
                    ? 'bg-white dark:bg-[#1c2536] text-slate-900 dark:text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                <span>Approval Queue</span>
                <span className="px-1.5 py-0.2 rounded-full bg-[#5d87ff]/10 dark:bg-[#5d87ff]/16 dark:bg-violet-950 text-[#5d87ff] dark:text-[#5d87ff] text-[10px]">
                  {storedDrafts.length}
                </span>
              </button>
              {currentDraft && (
                <button
                  type="button"
                  onClick={() => setActiveTab('audit')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all flex items-center gap-1 ${
                    activeTab === 'audit'
                      ? 'bg-white dark:bg-[#1c2536] text-slate-900 dark:text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  <History className="w-3 h-3" />
                  <span>Audit Trail</span>
                </button>
              )}
            </div>
          </div>
        }
      />

      {/* 2. Banner Alerts */}
      {banner && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-medium flex items-center justify-between transition-all ${
            banner.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : banner.type === 'error'
              ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200'
              : banner.type === 'warning'
              ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200'
              : 'bg-[#5d87ff]/8 dark:bg-[#5d87ff]/14 border-[#5d87ff]/20 dark:border-[#5d87ff]/30 text-[#5d87ff] dark:text-[#93C5FD] dark:text-[#93C5FD]'
          }`}
        >
          <div className="flex items-center gap-2">
            {banner.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
            {banner.type === 'error' && <XCircle className="w-4 h-4 text-rose-600 shrink-0" />}
            {banner.type === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />}
            {banner.type === 'info' && <Info className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff] shrink-0" />}
            <span>{banner.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setBanner(null)}
            className="text-xs font-bold px-2 py-0.5 rounded hover:bg-black/5 dark:hover:bg-white/5"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* TAB 1: INQUIRY ANALYSIS & DRAFT WORKFLOW */}
      {activeTab === 'editor' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* Left Column (5 Cols): Inputs & Context Controls */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="p-4 rounded-lg bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
                  <User className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                  <span>Lead &amp; Client Context</span>
                </h3>
                <span className="text-[11.5px] text-[#64748B] dark:text-slate-400">
                  Role: <strong className="text-slate-800 dark:text-slate-200 capitalize">{userRole.replace('_', ' ')}</strong>
                </span>
              </div>

              {/* Quick Select from existing Leads */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Auto-fill from Recent Leads
                </label>
                <select
                  value={selectedLeadId}
                  onChange={(e) => handleSelectLead(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 cursor-pointer"
                >
                  <option value="">-- Choose lead (or enter manually below) --</option>
                  {leads.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} {l.service ? `• ${l.service}` : ''} ({l.phone || l.email || 'Lead'})
                    </option>
                  ))}
                </select>
              </div>

              {/* Client Name & Phone */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="e.g. Vikram Malhotra"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    WhatsApp Phone
                  </label>
                  <input
                    type="text"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>
              </div>

              {/* Service & Rate Card Link */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Target Creative Service
                </label>
                <select
                  value={serviceName}
                  onChange={(e) => handleServiceChange(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 cursor-pointer"
                >
                  {SERVICE_PRICING_CATALOG.filter(s => s.id !== 'sp_fullstack_alias').map((s) => (
                    <option key={s.id} value={s.service}>
                      {s.startingPrice > 0
                        ? `${s.service} (Starts ₹${s.startingPrice.toLocaleString('en-IN')})`
                        : `${s.service} (Price to be confirmed by owner)`}
                    </option>
                  ))}
                  {serviceName && !SERVICE_PRICING_CATALOG.some(s => s.service === serviceName) && (
                    <option value={serviceName}>{serviceName} (Custom / Multi-Service Scope)</option>
                  )}
                  <option value="Custom Creative Consultation">Custom Creative Consultation (Owner Confirmed Price)</option>
                </select>
              </div>

              {/* Inbound Message Input with AI Analyze Trigger */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Incoming Client Inquiry / Project Brief
                  </label>
                  <span className="text-[10px] text-slate-400">Pasted or lead-synced</span>
                </div>
                <textarea
                  rows={3}
                  value={inquiryMessage}
                  onChange={(e) => setInquiryMessage(e.target.value)}
                  placeholder="Paste client inquiry text here (e.g. 'Hi Rohit, need a 3D watch animation video for our product launch in 2 weeks...')"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 resize-none"
                />
                <button
                  type="button"
                  onClick={handleAnalyzeInquiry}
                  disabled={isAnalyzing || !inquiryMessage.trim()}
                  className="mt-2 w-full py-2 px-3 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer"
                >
                  <Sparkles className={`w-3.5 h-3.5 ${isAnalyzing ? 'animate-spin' : ''}`} />
                  <span>{isAnalyzing ? 'Analyzing Inquiry...' : 'Analyze Inquiry & Detect Scope'}</span>
                </button>
              </div>

              {/* Language Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Language Style
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'hinglish', label: 'Hinglish (Recommended)' },
                    { id: 'en', label: 'English (Formal)' },
                    { id: 'hi', label: 'Hindi (हिंदी)' }
                  ].map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setLanguage(l.id as AiReplyLanguage)}
                      className={`py-2 px-2 rounded-xl text-[11px] font-bold border transition-all ${
                        language === l.id
                          ? 'bg-[#5d87ff] dark:bg-[#5d87ff] text-white border-[#5d87ff] dark:border-[#5d87ff] shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#5d87ff]/40 dark:hover:border-[#5d87ff]/50'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tone Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tone of Voice
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'polite', label: 'Polite' },
                    { id: 'confident', label: 'Confident' },
                    { id: 'brief', label: 'Brief' },
                    { id: 'sales', label: 'Sales Pitch' }
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTone(t.id as AiReplyTone)}
                      className={`py-1.5 px-1.5 rounded-lg text-[10px] font-bold border text-center transition-all ${
                        tone === t.id
                          ? 'bg-[#5d87ff] dark:bg-[#5d87ff] text-white border-[#5d87ff] dark:border-[#5d87ff] shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-[#5d87ff]/40 dark:hover:border-[#5d87ff]/50'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* 3. Structured Inquiry Analysis Card (If Analysis Performed) */}
            {analysis && (
              <div className="p-4 rounded-xl bg-[#5d87ff]/6 dark:bg-[#5d87ff]/12 border border-[#5d87ff]/20 dark:border-[#5d87ff]/30 text-xs space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-violet-200/60 dark:border-violet-800/60">
                  <span className="font-bold text-violet-950 dark:text-[#93C5FD] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                    <span>Inquiry Analysis Insights</span>
                  </span>
                  {analysis.provider === 'gemini' ? (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      <span>Gemini Cloud ({analysis.model || 'gemini-3.6-flash'})</span>
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 flex items-center gap-1" title={analysis.fallbackReason}>
                      <span>Deterministic Fallback</span>
                    </span>
                  )}
                </div>

                {analysis.provider === 'deterministic' && analysis.fallbackReason && (
                  <div className="p-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                    <div>
                      <strong className="block font-semibold">Fallback Active:</strong>
                      <span className="text-[10px] font-mono leading-tight">{analysis.fallbackReason}</span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Detected Service:</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{analysis.requestedService}</span>
                    {analysis.detectedServices && analysis.detectedServices.length > 1 && (
                      <div className="flex flex-wrap gap-1 mt-1">
                        {analysis.detectedServices.map((srv, idx) => (
                          <span key={idx} className="px-1.5 py-0.5 rounded-md bg-[#5d87ff]/10 dark:bg-[#5d87ff]/16 dark:bg-violet-900/60 text-violet-800 dark:text-[#93C5FD] text-[10px] font-medium">
                            {srv}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Pricing Status:</span>
                    <span
                      className={`font-bold uppercase text-[10px] px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                        analysis.priceStatus === 'verified_catalog'
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                      }`}
                    >
                      {analysis.priceStatus === 'verified_catalog' ? 'Verified Catalog' : 'Price to be confirmed by owner'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-[#5d87ff]/15 dark:border-[#5d87ff]/25">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Priority:</span>
                    <span
                      className={`font-bold uppercase ${
                        analysis.priorityRecommendation === 'urgent'
                          ? 'text-rose-600'
                          : analysis.priorityRecommendation === 'high'
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    >
                      {analysis.priorityRecommendation}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Confidence:</span>
                    <span className="font-mono text-slate-700 dark:text-slate-300 font-semibold">
                      {Math.round((analysis.confidenceScore || 0.9) * 100)}%
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 block text-[10px]">Missing Information:</span>
                  {analysis.missingInformation.length > 0 ? (
                    <ul className="mt-1 space-y-0.5">
                      {analysis.missingInformation.map((item, idx) => (
                        <li key={idx} className="flex items-center gap-1 text-[11px] text-amber-700 dark:text-amber-300">
                          <AlertTriangle className="w-3 h-3 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-[11px] text-emerald-600">All key brief parameters supplied.</span>
                  )}
                </div>

                <div className="pt-2 border-t border-violet-200/60 dark:border-violet-800/60 flex items-center justify-between text-[11px]">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Next Action:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{analysis.suggestedNextAction}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 block text-[10px]">Follow-Up:</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200">{analysis.followUpSuggestion}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Rate Card (Verified Studio) */}
            {analysis?.detectedServices && analysis.detectedServices.length > 1 ? (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-[#dfe5ef] dark:border-[#232732] text-xs space-y-3">
                <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                    <span>Multi-Service Rate Scope</span>
                  </span>
                  <span className="text-amber-600 dark:text-amber-400 font-mono text-[11px] font-bold">
                    Price to be confirmed by owner
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-[11px] text-amber-800 dark:text-amber-300">
                  Multi-service package detected ({analysis.detectedServices.length} services: {analysis.detectedServices.join(' + ')}). Combined rates and scope require owner confirmation.
                </div>
                <div className="space-y-1.5 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Catalog Reference Rates:</span>
                  {analysis.detectedServices.map((srv, idx) => {
                    const card = findRateCardForService(srv);
                    return (
                      <div key={idx} className="p-2 rounded-xl bg-white dark:bg-[#1c2536] border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-[11px]">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">{card.service}</span>
                        <span className="font-mono text-slate-600 dark:text-slate-400 text-[10px]">{card.typicalRange}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-[#dfe5ef] dark:border-[#232732] text-xs space-y-2.5">
                <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                  <span className="flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                    <span>Rate Card: {activeRateCard.service}</span>
                  </span>
                  <span className={`font-mono ${activeRateCard.priceStatus === 'to_be_confirmed_by_owner' ? 'text-amber-600 dark:text-amber-400 text-[11px]' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {activeRateCard.typicalRange}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-400" />
                  <span>Turnaround: {activeRateCard.timeline}</span>
                </div>
                <ul className="text-[11px] text-slate-600 dark:text-slate-400 space-y-1 pt-1 border-t border-slate-200/60 dark:border-slate-700/60">
                  {activeRateCard.deliverables.map((d, idx) => (
                    <li key={idx} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column (7 Cols): Draft, Owner Approval Controls & Actions */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
              {/* Draft Header & Status Badge */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-[#5d87ff]/8 dark:bg-[#5d87ff]/14 text-[#5d87ff] dark:text-[#5d87ff] border border-[#5d87ff]/20 dark:border-[#5d87ff]/30">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-[15.5px] font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
                      <span>Client Reply Draft</span>
                      {currentDraft ? (
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full capitalize ${
                            currentDraft.status === 'approved'
                              ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25'
                              : currentDraft.status === 'pending_approval'
                              ? 'bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/25'
                              : currentDraft.status === 'sent'
                              ? 'bg-sky-500/15 text-sky-800 dark:text-sky-300 border border-sky-500/25'
                              : currentDraft.status === 'rejected'
                              ? 'bg-rose-500/15 text-rose-800 dark:text-rose-300 border border-rose-500/25'
                              : 'bg-slate-200/80 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {currentDraft.status.replace('_', ' ')}
                        </span>
                      ) : (
                        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          Unsaved Draft
                        </span>
                      )}
                    </h3>
                    <p className="text-[12.5px] text-[#64748B] dark:text-slate-400 mt-0.5">
                      Owner approval is required before sending replies to clients
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCreateDraft}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <span>New Draft</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveDraftText}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer"
                  >
                    <span>Save Edits</span>
                  </button>
                </div>
              </div>

              {/* Stale Warning Banner (If edited after approval) */}
              {currentDraft?.isStale && (
                <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    <strong>Stale Approval Alert:</strong> This draft was modified after owner approval. Consequential dispatch is locked until re-approved.
                  </span>
                </div>
              )}

              {/* Rejection Banner */}
              {currentDraft?.status === 'rejected' && currentDraft.rejectionReason && (
                <div className="p-3 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-200 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>
                      <strong>Rejection Note:</strong> {currentDraft.rejectionReason}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleResetToDraft}
                    className="px-2.5 py-1 rounded-lg bg-rose-200 dark:bg-rose-900 text-rose-900 dark:text-rose-100 font-bold text-[10px] hover:bg-rose-300"
                  >
                    Reset to Draft
                  </button>
                </div>
              )}

              {/* Confirmed Sent Banner */}
              {currentDraft?.status === 'sent' && (
                <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-300 dark:border-sky-800 text-sky-900 dark:text-sky-200 text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>
                    <strong>Confirmed Sent:</strong> Dispatched via {currentDraft.sentChannel?.toUpperCase() || 'MANUAL'} at{' '}
                    {currentDraft.sentAt ? new Date(currentDraft.sentAt).toLocaleString() : 'recently'} by {currentDraft.sentBy}.
                  </span>
                </div>
              )}

              {/* Synthesis Source Indicator */}
              {analysis && (
                <div className="flex items-center justify-between text-[11px] px-1 text-slate-500 dark:text-slate-400">
                  <span className="flex items-center gap-1.5 text-[#5d87ff] dark:text-[#5d87ff] font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                    <span>
                      Synthesized via {analysis.provider === 'gemini' ? `Gemini Cloud (${analysis.model || 'gemini-3.6-flash'})` : 'Deterministic Studio Engine'}
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {analysis.priceStatus === 'verified_catalog' ? 'Catalog Rates' : 'Owner Pricing Scope'}
                  </span>
                </div>
              )}

              {/* Editable Text Area */}
              <div className="relative">
                <textarea
                  rows={10}
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  className="w-full p-4 text-xs font-medium leading-relaxed rounded-2xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 font-sans resize-none"
                  placeholder="Draft message will appear here. Edit freely..."
                />
                <div className="absolute right-3 bottom-3 text-[10px] text-slate-400">
                  {draftText.length} chars • {draftText.split(/\s+/).filter(Boolean).length} words
                </div>
              </div>

              {/* OWNER APPROVAL WORKFLOW ACTION CONTROLS */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                    <span>Consequential Action Gate</span>
                  </span>
                  <span className="text-[11px] text-slate-400 font-normal">
                    {currentDraft?.status === 'approved' ? 'Unlocked (Approved)' : 'Locked (Approval Required)'}
                  </span>
                </div>

                {/* State Machine Transition Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* If Draft or Edited: Submit for Approval */}
                  {(!currentDraft || currentDraft.status === 'draft' || currentDraft.status === 'edited') && (
                    <button
                      type="button"
                      onClick={handleSubmitApproval}
                      className="px-4 py-2 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] text-white text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                      <span>Submit for Owner Approval</span>
                    </button>
                  )}

                  {/* If Pending Approval: Owner Approve or Reject */}
                  {currentDraft?.status === 'pending_approval' && (
                    <>
                      <button
                        type="button"
                        onClick={handleApprove}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve Draft (Owner)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setRejectionModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject Draft</span>
                      </button>
                    </>
                  )}

                  {/* If Approved: Allow Preview WhatsApp & Confirm Sent */}
                  {currentDraft?.status === 'approved' && (
                    <>
                      <button
                        type="button"
                        onClick={handleOpenWhatsAppPreview}
                        className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                        title="Opens WhatsApp web with pre-filled text. Preview only; does NOT mark sent."
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open WhatsApp (Preview)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmSentModalOpen(true)}
                        className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm transition active:scale-95 cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Confirm Sent to Client</span>
                      </button>
                    </>
                  )}

                  {/* Copy Button */}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1c2536] text-slate-700 dark:text-slate-300 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 transition"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-emerald-600 dark:text-emerald-400">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Text</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Templates Library */}
            <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3">
              <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                <span>Verified Studio Templates</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {QUICK_REPLY_TEMPLATES.map((tmpl) => (
                  <div
                    key={tmpl.id}
                    onClick={() => handleApplyTemplate(tmpl)}
                    className="p-3 rounded-2xl border border-[#dfe5ef] dark:border-[#232732] bg-slate-50/60 dark:bg-slate-800/40 hover:border-[#5d87ff]/40 dark:hover:border-[#5d87ff]/50 dark:hover:border-violet-700 hover:bg-violet-50/20 transition-all cursor-pointer group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] font-bold text-slate-900 dark:text-white group-hover:text-[#5d87ff] dark:group-hover:text-[#5d87ff] transition-colors">
                        <span className="line-clamp-1">{tmpl.title}</span>
                        <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                          {tmpl.language}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-1">
                        {tmpl.description}
                      </p>
                    </div>
                    <div className="mt-2 text-[10px] text-[#5d87ff] dark:text-[#5d87ff] font-semibold flex items-center gap-0.5">
                      <span>Use Template</span>
                      <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPROVAL QUEUE TABLE */}
      {activeTab === 'queue' && (
        <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Inquiry Drafts & Owner Approval Queue</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono">
                  {filteredQueue.length} items
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Review pending drafts, track approvals, and manage message dispatch history
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'pending_approval', label: 'Pending Approval' },
                { id: 'approved', label: 'Approved' },
                { id: 'draft', label: 'Drafts' },
                { id: 'sent', label: 'Sent' },
                { id: 'rejected', label: 'Rejected' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQueueFilter(f.id as any)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    queueFilter === f.id
                      ? 'bg-[#5d87ff] dark:bg-[#5d87ff] text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredQueue.length === 0 ? (
            <div className="py-12 text-center text-slate-400 space-y-2">
              <ShieldCheck className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-xs">No drafts matching filter "{queueFilter}".</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#dfe5ef] dark:border-[#232732] text-slate-400 font-semibold">
                    <th className="py-2.5 px-3">Client</th>
                    <th className="py-2.5 px-3">Service</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Draft Preview</th>
                    <th className="py-2.5 px-3">Updated</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#232732]">
                  {filteredQueue.map((d) => (
                    <tr
                      key={d.id}
                      className={`hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition cursor-pointer ${
                        currentDraft?.id === d.id ? 'bg-violet-50/40 dark:bg-violet-950/20' : ''
                      }`}
                      onClick={() => handleLoadDraftFromQueue(d)}
                    >
                      <td className="py-3 px-3 font-semibold text-slate-900 dark:text-white">
                        <div>{d.clientName}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{d.clientPhone || d.clientEmail || 'Direct'}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-700 dark:text-slate-300">
                        {d.serviceName}
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            d.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : d.status === 'pending_approval'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                              : d.status === 'sent'
                              ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                              : d.status === 'rejected'
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          {d.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-3 px-3 max-w-xs text-slate-500 dark:text-slate-400 truncate">
                        {d.draftText}
                      </td>
                      <td className="py-3 px-3 text-slate-400 text-[11px] whitespace-nowrap">
                        {new Date(d.updatedAt || d.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-3 text-right space-x-1 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => handleLoadDraftFromQueue(d)}
                          className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold hover:bg-slate-200"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDraft(d.id)}
                          className="p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete draft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AUDIT TRAIL */}
      {activeTab === 'audit' && currentDraft && (
        <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <History className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                <span>Audit Trail: {currentDraft.clientName} ({currentDraft.serviceName})</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                Chronological record of draft generation, modifications, approvals, and dispatch confirmations
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('editor')}
              className="text-xs font-semibold text-[#5d87ff] dark:text-[#5d87ff] hover:underline"
            >
              Back to Editor
            </button>
          </div>

          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200 dark:before:bg-slate-800">
            {currentDraft.auditTrail.map((item, idx) => (
              <div key={item.id || idx} className="relative space-y-1">
                <div className="absolute -left-6 top-1 w-3 h-3 rounded-full bg-[#5d87ff] dark:bg-[#5d87ff] ring-4 ring-white dark:ring-slate-900" />
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white uppercase">
                    {item.action.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    by <strong>{item.performedBy}</strong> ({item.performedByEmail || 'Operator'})
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(item.performedAt).toLocaleString()}
                  </span>
                </div>
                {item.note && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/40 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
                    {item.note}
                  </p>
                )}
                {item.draftSnapshot && (
                  <details className="text-[11px] text-slate-400">
                    <summary className="cursor-pointer hover:text-slate-600">View Draft Snapshot</summary>
                    <pre className="mt-1 p-2 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono whitespace-pre-wrap">
                      {item.draftSnapshot}
                    </pre>
                  </details>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-rose-600 flex items-center gap-1.5">
                <XCircle className="w-4 h-4" />
                <span>Reject Draft — Mandatory Reason</span>
              </h4>
              <button
                type="button"
                onClick={() => setRejectionModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Provide feedback for why this draft is rejected so it can be revised accurately.
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Budget is misaligned; please quote 3D CGI starting at ₹45,000 as per rate card."
              className="w-full p-3 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRejectionModalOpen(false)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleRejectConfirm}
                disabled={!rejectionReason.trim()}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-bold shadow-sm"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM SENT MODAL */}
      {confirmSentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-xl space-y-4 animate-scaleUp">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-sky-600 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Confirm Message Dispatched to Client</span>
              </h4>
              <button
                type="button"
                onClick={() => setConfirmSentModalOpen(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Only mark this draft as sent after you or the operator have actually dispatched the message through your authorized channel.
            </p>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Channel Used
              </label>
              <select
                value={confirmSentChannel}
                onChange={(e) => setConfirmSentChannel(e.target.value as any)}
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              >
                <option value="whatsapp">WhatsApp Business (+91 7732869027)</option>
                <option value="email">Email (workall724038@gmail.com)</option>
                <option value="manual">Other Manual Channel</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dispatch Note (Optional)
              </label>
              <input
                type="text"
                value={confirmSentNote}
                onChange={(e) => setConfirmSentNote(e.target.value)}
                placeholder="e.g. Sent via WhatsApp web at 11:30 AM"
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSentModalOpen(false)}
                className="px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSentAction}
                className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold shadow-sm"
              >
                Confirm Sent
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
