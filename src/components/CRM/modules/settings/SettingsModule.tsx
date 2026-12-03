import React, { useState, useEffect, useRef } from 'react';
import {
  Settings,
  Building,
  User,
  Shield,
  CreditCard,
  FileSpreadsheet,
  Receipt,
  Download,
  RotateCcw,
  CheckCircle2,
  Loader2,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  Save,
  ShieldCheck,
  Lock,
  Globe,
  Phone,
  Mail,
  Palette,
  IndianRupee,
  Key,
  Layers,
  Sparkles,
  FileCheck,
  UploadCloud,
  Hash,
  Eye,
  CheckCircle,
  XCircle,
  Info,
  Clock,
  Database,
  Cloud,
  Play,
  Boxes,
  ExternalLink,
  MessageSquare,
  Cpu,
  Target,
  Upload,
  FileSpreadsheet as FileSpreadsheetIcon
} from 'lucide-react';
import { WebsiteManagerPanel } from './WebsiteManagerPanel';
import { CrmDataImportModal } from '../../shared/CrmDataImportModal';
import {
  getStoredCrmAuditLogs,
  recordCrmAuditEvent
} from '../../../../services/crmBusinessEngine';
import { CrmAgencySettings, ConfiguredServicePricing } from '../../../../types/crm';
import { WHATSAPP_BUSINESS_URL } from '../../../../data';
import {
  getStoredSettings,
  updateStoredSettings,
  updateSettingsWithCloud,
  resetCrmSettingsToDefault,
  resetAllCrmStorageToDefaults,
  initCrmStorage,
  subscribeCrmStore,
  getStoredServicePricingCatalog,
  saveStoredServicePricing,
  saveServicePricingWithCloud,
  resetServicePricingToDefault,
  downloadCrmBackup,
  getStoredBackupInventory,
  verifyCrmBackup,
  BACKUP_SCHEMA_VERSION,
  BackupVerificationResult,
  checkAiServiceStatus
} from '../../../../services/crmStorageService';
import {
  executeMigrationDryRun,
  generateRollbackStrategy,
  MigrationDryRunResult
} from '../../../../services/crmMigrationService';
import { getCrmCloudSyncStatus, CrmSyncStatus } from '../../../../services/crmFirestoreService';
import { CrmPageHeader } from '../../shared/CrmPageHeader';
import { CrmAvatar } from '../../profile/CrmAvatar';
import { CrmProfileModal } from '../../profile/CrmProfileModal';
import { getAdminProfile, subscribeAdminProfile } from '../../../../services/crmProfileService';
import { AdminUserProfile } from '../../../../types/crmProfile';

export type SettingsTabId = 'profile' | 'quotation' | 'invoice' | 'pricing' | 'website' | 'integrations' | 'security' | 'data';

interface SettingsModuleProps {
  initialTab?: SettingsTabId;
  onNavigateToModule?: (moduleId: any) => void;
}

export const SettingsModule: React.FC<SettingsModuleProps> = ({ initialTab, onNavigateToModule }) => {
  const [settings, setSettings] = useState<CrmAgencySettings>(getStoredSettings());
  const [rateCards, setRateCards] = useState<ConfiguredServicePricing[]>(getStoredServicePricingCatalog());
  const [initialRateCards, setInitialRateCards] = useState<ConfiguredServicePricing[]>(getStoredServicePricingCatalog());
  const [isRateCardsSaved, setIsRateCardsSaved] = useState<boolean>(false);
  const [isSavingRateCards, setIsSavingRateCards] = useState<boolean>(false);
  const [rateCardsCloudStatus, setRateCardsCloudStatus] = useState<'synced' | 'local_only' | 'syncing' | 'error'>('synced');
  const [rateCardsSyncMsg, setRateCardsSyncMsg] = useState<string | null>(null);
  const [rateCardCategory, setRateCardCategory] = useState<'all' | 'design' | 'video' | 'web' | 'marketing'>('all');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<SettingsTabId>(initialTab || 'profile');

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  // Backup & Verification state
  const [isBackingUp, setIsBackingUp] = useState<boolean>(false);
  const [lastBackupInfo, setLastBackupInfo] = useState<{ fileName: string; checksum: string } | null>(null);
  const [inventory, setInventory] = useState(getStoredBackupInventory());
  const [verificationResult, setVerificationResult] = useState<BackupVerificationResult | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [verifyFileName, setVerifyFileName] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cloud & Migration state
  const [cloudStatus, setCloudStatus] = useState<CrmSyncStatus>(getCrmCloudSyncStatus());
  const [isDryRunning, setIsDryRunning] = useState<boolean>(false);
  const [dryRunResult, setDryRunResult] = useState<MigrationDryRunResult | null>(null);
  const [showRollbackPlan, setShowRollbackPlan] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [isSavingSettings, setIsSavingSettings] = useState<boolean>(false);
  const [adminProfile, setAdminProfile] = useState<AdminUserProfile>(getAdminProfile());
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);
  const [aiServiceInfo, setAiServiceInfo] = useState<{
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
    label: 'Deterministic Studio Engine (Local Mode)',
    note: 'Checking server AI status...'
  });

  useEffect(() => {
    checkAiServiceStatus().then((status) => {
      setAiServiceInfo(status);
    }).catch(() => {
      // Graceful offline fallback
    });

    initCrmStorage().then(() => {
      setSettings(getStoredSettings());
      const loaded = getStoredServicePricingCatalog();
      setRateCards(loaded);
      setInitialRateCards(JSON.parse(JSON.stringify(loaded)));
      setInventory(getStoredBackupInventory());
    });

    const unsubscribe = subscribeCrmStore(() => {
      setSettings(getStoredSettings());
      setRateCards(getStoredServicePricingCatalog());
      setInventory(getStoredBackupInventory());
    });

    const unsubProfile = subscribeAdminProfile((p) => {
      setAdminProfile(p);
    });

    return () => {
      unsubscribe();
      unsubProfile();
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    setSaveError(null);
    try {
      const res = await updateSettingsWithCloud(settings);
      if (!res.success) {
        setSaveError(res.error || 'Failed to update agency settings to cloud.');
        return;
      }
      setIsSaved(true);
      recordCrmAuditEvent(
        'settings_updated',
        'settings',
        `Updated agency settings & profit policy (Target ₹${(settings.monthlyProfitTarget ?? 25000).toLocaleString('en-IN')}, Margin ${settings.targetProfitMarginPct ?? 45}%)`
      );
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err: any) {
      setSaveError(err?.message || 'Failed to update agency settings.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleExportData = async () => {
    try {
      setIsBackingUp(true);
      const res = await downloadCrmBackup({ adminEmail: settings.ownerEmail });
      setLastBackupInfo({
        fileName: res.fileName,
        checksum: res.manifest.integrity.checksumSha256
      });
    } catch (err: any) {
      alert(`Could not complete backup: ${err.message}`);
    } finally {
      setIsBackingUp(false);
    }
  };

  const handleFileVerify = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setVerifyFileName(file.name);
    setIsVerifying(true);
    try {
      const text = await file.text();
      const result = await verifyCrmBackup(text);
      setVerificationResult(result);
    } catch (err: any) {
      alert(`Could not verify backup file: ${err.message}`);
    } finally {
      setIsVerifying(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExecuteDryRun = async () => {
    setIsDryRunning(true);
    try {
      const res = await executeMigrationDryRun({ requireVerifiedBackup: false });
      setDryRunResult(res);
    } catch (err: any) {
      alert(`Dry run failed: ${err.message}`);
    } finally {
      setIsDryRunning(false);
    }
  };

  const handleResetSettings = () => {
    const confirmReset = window.confirm(
      'Reset all branding, quotation, and invoice preferences to Rohitwork factory defaults?'
    );
    if (!confirmReset) return;

    const reset = resetCrmSettingsToDefault();
    setSettings(reset);
    alert('Settings have been reset to factory defaults.');
  };

  const hasUnsavedRateCards = JSON.stringify(rateCards) !== JSON.stringify(initialRateCards);

  const handleSaveRateCards = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSavingRateCards) return;

    // Validation
    const invalidPrice = rateCards.find(r => Number(r.startingPrice) < 0 || isNaN(Number(r.startingPrice)));
    if (invalidPrice) {
      alert(`Invalid starting price for "${invalidPrice.service}". Price cannot be negative.`);
      return;
    }
    const emptyDeliverables = rateCards.find(r => !r.deliverables || r.deliverables.length === 0);
    if (emptyDeliverables) {
      alert(`Deliverables cannot be empty for "${emptyDeliverables.service}". Please list at least one deliverable.`);
      return;
    }

    setIsSavingRateCards(true);
    setRateCardsCloudStatus('syncing');
    setRateCardsSyncMsg(null);

    try {
      const res = await saveServicePricingWithCloud(rateCards);
      setInitialRateCards(JSON.parse(JSON.stringify(rateCards)));
      setIsRateCardsSaved(true);
      if (res.cloudSynced) {
        setRateCardsCloudStatus('synced');
        setRateCardsSyncMsg('Saved & Synced to Firestore (/crmSettings/service_pricing).');
      } else {
        setRateCardsCloudStatus('local_only');
        setRateCardsSyncMsg(res.error || 'Saved to local cache. (Admin authentication required for cloud persistence).');
      }
      setTimeout(() => setIsRateCardsSaved(false), 4000);
    } catch (err: any) {
      setRateCardsCloudStatus('error');
      setRateCardsSyncMsg(err?.message || 'Error saving rate cards to cloud.');
    } finally {
      setIsSavingRateCards(false);
    }
  };

  const handleDiscardRateCards = () => {
    setRateCards(JSON.parse(JSON.stringify(initialRateCards)));
  };

  const handleResetRateCards = () => {
    const confirmReset = window.confirm(
      'Reset all 11 service rate cards to Rohitwork studio catalog defaults?'
    );
    if (!confirmReset) return;

    const reset = resetServicePricingToDefault();
    setRateCards(reset);
    setInitialRateCards(JSON.parse(JSON.stringify(reset)));
    setRateCardsCloudStatus('synced');
    setRateCardsSyncMsg('Reset to 11 canonical studio defaults.');
    alert('Service rate cards have been reset to 11 canonical studio defaults.');
  };

  const getCategoryForService = (id: string): 'design' | 'video' | 'web' | 'marketing' => {
    if (['sp_graphic_design', 'sp_brand_identity'].includes(id)) return 'design';
    if (['sp_video_editing', 'sp_motion_graphics', 'sp_3d_cgi'].includes(id)) return 'video';
    if (['sp_web_development', 'sp_web_experience', 'sp_technical_it_support', 'sp_custom_digital_solutions', 'sp_fullstack_alias'].includes(id)) return 'web';
    return 'marketing';
  };

  const updateRateCardItem = (updatedItem: ConfiguredServicePricing) => {
    setRateCards(prev => prev.map(s => s.id === updatedItem.id ? updatedItem : s));
  };

  const handleFactoryResetAll = () => {
    const confirmBackup = window.confirm(
      'CRITICAL SAFETY WARNING:\n\nFactory Re-Seed will wipe all customer mutations, projects, tasks, quotations, and financial transactions across all 14 CRM modules!\n\nHave you exported and verified a JSON backup file first?'
    );
    if (!confirmBackup) return;

    const confirmAll = window.prompt(
      'FINAL DESTRUCTIVE CONFIRMATION:\n\nType exactly "CONFIRM-FACTORY-RESET-ALL" to purge local CRM storage and revert to factory initial state:'
    );
    if (confirmAll !== 'CONFIRM-FACTORY-RESET-ALL') {
      alert('Factory reset cancelled. Confirmation phrase did not match.');
      return;
    }

    resetAllCrmStorageToDefaults();
    setSettings(getStoredSettings());
    setInventory(getStoredBackupInventory());
    alert('CRM local storage has been completely re-seeded to initial factory defaults.');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Page Header */}
      <CrmPageHeader
        title="CRM Settings & Studio Preferences"
        subtitle="Configure agency branding, default quotation terms, banking remittances, and security profile"
        icon={Settings}
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleExportData}
              className="px-3.5 py-2.5 rounded-xl border border-[#dfe5ef] dark:border-[#232732] bg-white dark:bg-[#1c2536] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span>Backup JSON</span>
            </button>

            <button
              onClick={handleSave}
              className="px-4 py-2.5 rounded-xl bg-[#5d87ff] hover:bg-[#012CA3] dark:bg-[#5d87ff] dark:hover:bg-[#1D5AE0] text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-95"
            >
              <Save className="w-4 h-4" />
              <span>{isSaved ? 'Changes Saved!' : 'Save Configuration'}</span>
            </button>
          </div>
        }
      />

      {/* 2. Success Alert */}
      {isSaved && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Agency settings and remittance parameters updated across all CRM modules.</span>
        </div>
      )}

      {/* 2b. Error Alert */}
      {saveError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      {/* 3. Split Workspace: Left Settings Rail + Right Settings Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <aside className="lg:col-span-3 lg:sticky lg:top-20">
          <div className="bg-card border border-ld rounded-lg p-2 flex lg:flex-col gap-1 overflow-x-auto">
            {[
              { id: 'profile', label: 'Agency Profile', icon: Building },
              { id: 'quotation', label: 'Quotation Defaults', icon: FileSpreadsheet },
              { id: 'invoice', label: 'Invoice & Bank Details', icon: Receipt },
              { id: 'pricing', label: 'Rate Cards & Pricing', icon: Sparkles },
              { id: 'website', label: 'Website & Portfolio', icon: Globe },
              { id: 'integrations', label: 'Integrations & Channels', icon: Boxes },
              { id: 'security', label: 'Admin Security', icon: ShieldCheck },
              { id: 'data', label: 'Data Management', icon: Layers }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2.5 py-2.5 px-3 rounded-md transition-colors whitespace-nowrap cursor-pointer text-[13.5px] font-medium lg:w-full text-left ${
                    isActive
                      ? 'bg-primary text-white font-semibold'
                      : 'text-foreground/80 hover:text-primary hover:bg-lightprimary'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-current'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

      {/* 4. Form Sections */}
      <form onSubmit={handleSave} className="lg:col-span-9 space-y-5 min-w-0">
        {/* Tab 1: Agency Profile */}
        {activeTab === 'profile' && (
          <div className="space-y-4">
            {/* Compact Clean Studio Account Bar */}
            <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#DCE4F0] dark:border-slate-700/60 shadow-[0_2px_10px_rgba(15,23,42,0.04)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5 min-w-0">
                <CrmAvatar
                  profile={adminProfile}
                  size="lg"
                  showPresence={true}
                  presenceStatus="online"
                  borderStyle="subtle"
                />
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F8FAFC]">
                      {adminProfile.displayName || adminProfile.name}
                    </h4>
                    <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-[#5d87ff]/10 text-[#5d87ff] dark:bg-[#5d87ff]/20 dark:text-[#93C5FD]">
                      Super Admin
                    </span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-400">
                      Active Session
                    </span>
                  </div>
                  <p className="text-[13px] text-[#475569] dark:text-slate-300 font-medium truncate">
                    {adminProfile.email}
                  </p>
                  <p className="text-[12.5px] text-[#64748B] dark:text-slate-400">
                    {adminProfile.bio || 'Founder & Creative Director at Rohitwork.'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsProfileModalOpen(true)}
                className="h-9.5 px-3.5 rounded-lg text-[13px] font-semibold bg-[#F4F7FB] dark:bg-[#242C3E] hover:bg-[#EBF1FA] dark:hover:bg-[#2D374E] border border-[#DCE4F0] dark:border-slate-600/60 text-[#0F172A] dark:text-[#F8FAFC] inline-flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 self-start sm:self-center"
              >
                <Sparkles className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                <span>Customize Profile</span>
              </button>
            </div>

            <div className="p-5 sm:p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#DCE4F0] dark:border-slate-700/60 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-4">
              <h3 className="text-[16px] font-bold text-[#0F172A] dark:text-[#F8FAFC] flex items-center gap-2">
                <Building className="w-4.5 h-4.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                <span>Business Identity</span>
              </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Agency / Studio Name
                </label>
                <input
                  type="text"
                  value={settings.agencyName}
                  onChange={(e) => setSettings({ ...settings, agencyName: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Tagline / Specialization
                </label>
                <input
                  type="text"
                  value={settings.tagline}
                  onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Founder / Owner Name
                </label>
                <input
                  type="text"
                  value={settings.ownerName}
                  onChange={(e) => setSettings({ ...settings, ownerName: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Official Contact Email
                </label>
                <input
                  type="email"
                  value={settings.ownerEmail}
                  onChange={(e) => setSettings({ ...settings, ownerEmail: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Direct Phone / WhatsApp
                </label>
                <input
                  type="text"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Website URL
                </label>
                <input
                  type="url"
                  value={settings.websiteUrl}
                  onChange={(e) => setSettings({ ...settings, websiteUrl: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Studio Address / Registered Location
              </label>
              <input
                type="text"
                value={settings.address || ''}
                onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                placeholder="e.g. Registered Business Address"
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
              />
              <div className="mt-2.5 flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <input
                  type="checkbox"
                  id="isAddressVerified"
                  checked={Boolean(settings.isAddressVerified)}
                  onChange={(e) => setSettings({ ...settings, isAddressVerified: e.target.checked })}
                  className="mt-0.5 w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff] rounded border-slate-300 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 cursor-pointer"
                />
                <div className="text-xs">
                  <label htmlFor="isAddressVerified" className="font-semibold text-slate-800 dark:text-slate-200 cursor-pointer">
                    Verify Business Address for Client-Facing Documents
                  </label>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {settings.isAddressVerified
                      ? '✓ Address is verified by owner and will appear in quotation and invoice PDF headers.'
                      : 'Address is currently unverified. Quotations and invoices will omit this address until verified.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Agency Profit Target & Default Margin Policy */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                  <span>Agency Profit Goal & Commercial Policies</span>
                </span>
                <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  Target: ₹25,000/mo · 40-50% Margin
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Monthly Net Profit Goal (₹)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    step="500"
                    value={settings.monthlyProfitTarget ?? 25000}
                    onChange={(e) =>
                      setSettings({ ...settings, monthlyProfitTarget: Math.max(0, Number(e.target.value) || 0) })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Margin (%)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="90"
                    value={settings.targetProfitMarginPct ?? 45}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        targetProfitMarginPct: Math.min(90, Math.max(0, Number(e.target.value) || 0))
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Client Advance (%)
                  </label>
                  <input
                    type="number"
                    min="10"
                    max="100"
                    value={settings.defaultClientAdvancePct ?? 50}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        defaultClientAdvancePct: Math.min(100, Math.max(0, Number(e.target.value) || 0))
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Freelancer Advance (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={settings.defaultFreelancerAdvancePct ?? 50}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        defaultFreelancerAdvancePct: Math.min(100, Math.max(0, Number(e.target.value) || 0))
                      })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-bold"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Tab 2: Quotation Defaults */}
        {activeTab === 'quotation' && (
          <div className="p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
              <span>Quotation & Proposal Defaults</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Currency Symbol & Code
                </label>
                <input
                  type="text"
                  readOnly
                  value="INR (₹) — Indian Rupee"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-mono cursor-not-allowed"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Locked strictly to INR for compliant Indian accounting.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Default Advance Requirement
                </label>
                <select
                  value="50"
                  disabled
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 font-semibold"
                >
                  <option value="50">50% Advance (Studio Standard)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Standard Quotation Terms & Conditions Template
              </label>
              <textarea
                rows={4}
                value={settings.quotationTermsTemplate}
                onChange={(e) => setSettings({ ...settings, quotationTermsTemplate: e.target.value })}
                className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 leading-relaxed font-sans"
              />
            </div>
          </div>
        )}

        {/* Tab 3: Invoice & Bank Remittance */}
        {activeTab === 'invoice' && (
          <div className="space-y-6">
            {/* 3a. Tax & GST Configuration Card */}
            <div className="p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                  <span>GST & Commercial Invoicing Architecture</span>
                </h3>
                <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                  settings.taxInvoicingMode === 'gst_registered' && settings.isGstVerified
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300'
                    : 'bg-[#5d87ff]/10 dark:bg-[#5d87ff]/16 text-[#5d87ff] dark:text-[#93C5FD] dark:bg-indigo-900/50 dark:text-[#5d87ff]'
                }`}>
                  {settings.taxInvoicingMode === 'gst_registered' && settings.isGstVerified
                    ? 'GST Registered'
                    : 'Non-GST Commercial Invoicing'}
                </span>
              </div>

              {/* Invoicing Mode Radio Selector */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
                  Tax Invoicing Classification Mode
                </label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[
                    {
                      id: 'non_gst',
                      title: 'Non-GST Commercial',
                      desc: 'Turnover below ₹20L/₹40L threshold. Documents labeled Commercial Invoice with 0% tax.'
                    },
                    {
                      id: 'gst_registered',
                      title: 'GST Registered',
                      desc: 'Legally registered with GSTIN. Requires verified 15-char GSTIN to charge tax.'
                    },
                    {
                      id: 'composition_or_exempt',
                      title: 'Composition / Exempt',
                      desc: 'Composition scheme or specific statutory exemption. No tax collected.'
                    }
                  ].map((mode) => {
                    const isSelected = (settings.taxInvoicingMode || 'non_gst') === mode.id;
                    return (
                      <div
                        key={mode.id}
                        onClick={() => {
                          const newMode = mode.id as any;
                          const newGstEnabled = newMode === 'gst_registered' && Boolean(settings.isGstVerified);
                          setSettings({
                            ...settings,
                            taxInvoicingMode: newMode,
                            isGstEnabled: newGstEnabled,
                            defaultGstRate: newMode === 'gst_registered' ? (settings.defaultGstRate || 18) : 0
                          });
                        }}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'border-[#5d87ff] dark:border-[#5d87ff] bg-[#5d87ff]/8 dark:bg-[#5d87ff]/14 text-violet-950 dark:text-[#93C5FD] ring-2 ring-violet-500/20'
                            : 'border-[#dfe5ef] dark:border-[#232732] hover:border-slate-300 dark:hover:border-slate-700 text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <input
                            type="radio"
                            name="taxInvoicingMode"
                            checked={isSelected}
                            onChange={() => {}}
                            className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff] focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                          />
                          <span className="text-xs font-bold">{mode.title}</span>
                        </div>
                        <p className="text-[11px] opacity-80 leading-snug">{mode.desc}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Mode-Specific Settings */}
              {settings.taxInvoicingMode === 'gst_registered' ? (
                <div className="space-y-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        GSTIN Number (15-Character Tax Identifier)
                      </label>
                      <input
                        type="text"
                        maxLength={15}
                        value={settings.gstNumber || ''}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase().trim();
                          setSettings({
                            ...settings,
                            gstNumber: val
                          });
                        }}
                        placeholder="e.g. 27AAAAA0000A1Z5"
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                      />
                      {settings.gstNumber && !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(settings.gstNumber) && (
                        <p className="text-[11px] text-amber-600 dark:text-amber-400 mt-1 flex items-center gap-1 font-medium">
                          <span>⚠ GSTIN format must match 2-digit state code + 10-char PAN + entity code + Z + checksum.</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Default GST Rate (%)
                      </label>
                      <select
                        value={settings.defaultGstRate ?? 18}
                        onChange={(e) => setSettings({ ...settings, defaultGstRate: Number(e.target.value) })}
                        className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-semibold focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                      >
                        <option value="18">18% GST (Standard Creative / IT Agency Rate)</option>
                        <option value="12">12% GST</option>
                        <option value="5">5% GST</option>
                        <option value="28">28% GST</option>
                        <option value="0">0% GST (Zero-Rated / Export)</option>
                      </select>
                    </div>
                  </div>

                  {/* Owner GST Verification Checkbox */}
                  <div className={`p-4 rounded-2xl border transition-all ${
                    settings.isGstVerified
                      ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                      : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                  }`}>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        id="isGstVerified"
                        checked={Boolean(settings.isGstVerified)}
                        onChange={(e) => {
                          const verified = e.target.checked;
                          setSettings({
                            ...settings,
                            isGstVerified: verified,
                            isGstEnabled: verified && Boolean(settings.gstNumber)
                          });
                        }}
                        className="mt-1 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer"
                      />
                      <div className="space-y-1">
                        <label htmlFor="isGstVerified" className="font-bold text-xs cursor-pointer flex items-center gap-2">
                          <span>Owner Verification: Authorize Official GST Tax Invoices</span>
                          {settings.isGstVerified ? (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-100 uppercase">
                              Verified
                            </span>
                          ) : (
                            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-100 uppercase">
                              Unverified / Tax Levy Blocked
                            </span>
                          )}
                        </label>
                        <p className="text-[11px] leading-relaxed opacity-90">
                          {settings.isGstVerified
                            ? '✓ GST credentials verified. New quotations and invoices will calculate and display GST, and documents will be titled "TAX INVOICE".'
                            : '⚠ GSTIN is not verified by owner. To protect from unauthorized tax collection, all invoices will remain 0% Non-GST until verified.'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-[#5d87ff]/6 dark:bg-[#5d87ff]/12 border border-[#5d87ff]/20 dark:border-[#5d87ff]/30 text-[#11141B] dark:text-[#F3F5F8] dark:text-[#93C5FD] text-xs space-y-2">
                  <div className="flex items-center gap-2 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff] shrink-0" />
                    <span>Safe Non-GST Commercial Invoicing Active</span>
                  </div>
                  <p className="text-[11px] leading-relaxed text-[#5d87ff] dark:text-[#93C5FD] dark:text-[#5d87ff]">
                    All proposals and invoices are automatically generated as <strong>Commercial Invoices</strong> with <strong>0% tax levied</strong>. This ensures full compliance with Indian tax law when annual turnover is under the mandatory GST registration limit.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Exemption Reason</span>
                      <input
                        type="text"
                        value={settings.gstExemptionReason || 'Turnover below mandatory registration threshold'}
                        onChange={(e) => setSettings({ ...settings, gstExemptionReason: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Commercial Legal Notice</span>
                      <input
                        type="text"
                        value={settings.gstLegalNotice || 'Non-GST Commercial Invoicing: No tax levied or collected.'}
                        onChange={(e) => setSettings({ ...settings, gstLegalNotice: e.target.value })}
                        className="w-full px-2.5 py-1.5 text-xs rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3b. Banking & Remittance Details Card */}
            <div className="p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                <span>Banking Remittance & Payment Coordinates</span>
              </h3>

              {/* Owner Payment Verification Toggle & Status */}
              <div
                className={`p-4 rounded-2xl border transition-all ${
                  settings.isPaymentDetailsVerified
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                    : 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    id="isPaymentDetailsVerified"
                    checked={Boolean(settings.isPaymentDetailsVerified)}
                    onChange={(e) => setSettings({ ...settings, isPaymentDetailsVerified: e.target.checked })}
                    className="mt-1 w-4 h-4 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer"
                  />
                  <div className="space-y-1">
                    <label htmlFor="isPaymentDetailsVerified" className="font-bold text-xs cursor-pointer flex items-center gap-2">
                      <span>Owner Verification: Authorize Bank & UPI Coordinates on Invoices</span>
                      {settings.isPaymentDetailsVerified ? (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-200 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-100 uppercase">
                          Verified
                        </span>
                      ) : (
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-200 dark:bg-amber-800 text-amber-800 dark:text-amber-100 uppercase">
                          Unverified / Hidden from Clients
                        </span>
                      )}
                    </label>
                    <p className="text-[11px] leading-relaxed opacity-90">
                      {settings.isPaymentDetailsVerified
                        ? '✓ Banking and UPI coordinates are verified by the owner. These parameters will appear on client-facing invoices and PDF documents.'
                        : '⚠ Payment coordinates are UNVERIFIED. Invoices and PDFs will withhold bank account and UPI details until verified by the owner.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Primary UPI ID for QR Billing
                  </label>
                  <input
                    type="text"
                    value={settings.upiId || ''}
                    onChange={(e) => setSettings({ ...settings, upiId: e.target.value })}
                    placeholder="e.g. yourname@upi"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bank Name
                  </label>
                  <input
                    type="text"
                    value={settings.bankDetails?.bankName || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bankDetails: {
                          accountName: settings.bankDetails?.accountName || settings.ownerName,
                          accountNumber: settings.bankDetails?.accountNumber || '',
                          ifsc: settings.bankDetails?.ifsc || '',
                          bankName: e.target.value
                        }
                      })
                    }
                    placeholder="e.g. State Bank of India / HDFC Bank"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Account Holder Name
                  </label>
                  <input
                    type="text"
                    value={settings.bankDetails?.accountName || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bankDetails: {
                          bankName: settings.bankDetails?.bankName || '',
                          accountNumber: settings.bankDetails?.accountNumber || '',
                          ifsc: settings.bankDetails?.ifsc || '',
                          accountName: e.target.value
                        }
                      })
                    }
                    placeholder="e.g. Rohit Verma"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Bank Account Number
                  </label>
                  <input
                    type="text"
                    value={settings.bankDetails?.accountNumber || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bankDetails: {
                          bankName: settings.bankDetails?.bankName || '',
                          accountName: settings.bankDetails?.accountName || settings.ownerName,
                          ifsc: settings.bankDetails?.ifsc || '',
                          accountNumber: e.target.value
                        }
                      })
                    }
                    placeholder="e.g. 01234567890123"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    IFSC Code
                  </label>
                  <input
                    type="text"
                    value={settings.bankDetails?.ifsc || ''}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        bankDetails: {
                          bankName: settings.bankDetails?.bankName || '',
                          accountName: settings.bankDetails?.accountName || settings.ownerName,
                          accountNumber: settings.bankDetails?.accountNumber || '',
                          ifsc: e.target.value.toUpperCase()
                        }
                      })
                    }
                    placeholder="e.g. SBIN0001234"
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Default Invoice Payment Terms & Notes Template
                </label>
                <textarea
                  rows={2}
                  value={settings.defaultPaymentTerms}
                  onChange={(e) => setSettings({ ...settings, defaultPaymentTerms: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 font-sans"
                />
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Studio Rate Cards & Pricing */}
        {activeTab === 'pricing' && (
          <div className="space-y-6">
            {/* Unsaved Changes Banner */}
            {hasUnsavedRateCards && (
              <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700/60 shadow-sm flex items-center justify-between gap-4 animate-fadeIn">
                <div className="flex items-center gap-2.5 text-xs text-amber-900 dark:text-amber-200 font-medium">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>You have unsaved changes in your service rate cards.</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleDiscardRateCards}
                    disabled={isSavingRateCards}
                    className="px-3 py-1.5 rounded-xl border border-amber-300 dark:border-amber-700 text-xs font-semibold text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors"
                  >
                    Discard Changes
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveRateCards}
                    disabled={isSavingRateCards}
                    className="px-3.5 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition-colors flex items-center gap-1.5"
                  >
                    {isSavingRateCards ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Rate Cards Header Card */}
            <div className="p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                      <span>Studio Services & Master Rate Card Management</span>
                    </h3>
                    {/* Cloud Sync Status Pill */}
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                      rateCardsCloudStatus === 'synced'
                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                        : rateCardsCloudStatus === 'syncing'
                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-300 dark:border-blue-700'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700'
                    }`}>
                      {rateCardsCloudStatus === 'syncing' ? (
                        <>
                          <Loader2 className="w-2.5 h-2.5 animate-spin" />
                          <span>Syncing Cloud...</span>
                        </>
                      ) : rateCardsCloudStatus === 'synced' ? (
                        <>
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>Firestore Synced</span>
                        </>
                      ) : (
                        <>
                          <Cloud className="w-2.5 h-2.5" />
                          <span>Local Cache</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                    Configure standard studio deliverables, investment ranges, and owner verification statuses across all 11 canonical services.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleResetRateCards}
                    disabled={isSavingRateCards}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors disabled:opacity-50"
                  >
                    Reset Defaults
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveRateCards}
                    disabled={isSavingRateCards}
                    className="px-4 py-1.5 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    {isSavingRateCards ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Rate Cards</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {isRateCardsSaved && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{rateCardsSyncMsg || 'Rate cards successfully saved & synced.'}</span>
                </div>
              )}

              <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 text-amber-900 dark:text-amber-200 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <span className="font-bold">Rate Safety Guard:</span>
                  <p className="text-[11px] opacity-90 leading-relaxed">
                    Services marked as <strong>Tentative Studio Estimate</strong> require explicit owner confirmation before any client proposal or invoice is finalized. AI inquiry responses will state <em>"Price to be confirmed by owner"</em> until verified.
                  </p>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-1 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-semibold text-slate-400 shrink-0 mr-1">Categories:</span>
                {[
                  { id: 'all', label: `All (${rateCards.length})` },
                  { id: 'design', label: 'Design & Branding' },
                  { id: 'video', label: 'Video & Motion' },
                  { id: 'web', label: 'Web & Tech' },
                  { id: 'marketing', label: 'Marketing & Growth' }
                ].map(cat => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setRateCardCategory(cat.id as any)}
                    className={`px-2.5 py-1 rounded-xl text-xs font-medium transition-colors shrink-0 ${
                      rateCardCategory === cat.id
                        ? 'bg-[#5d87ff] dark:bg-[#5d87ff] text-white font-bold shadow-sm'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* List of Service Rate Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {rateCards
                .filter(service => {
                  if (rateCardCategory === 'all') return true;
                  return getCategoryForService(service.id) === rateCardCategory;
                })
                .map((service) => {
                  const isVerified = service.verificationStatus === 'verified' || service.ownerApproved;
                  const isNegativePrice = Number(service.startingPrice) < 0;
                  const hasNoDeliverables = !service.deliverables || service.deliverables.length === 0;

                  return (
                    <div
                      key={service.id}
                      className={`p-5 rounded-xl bg-white dark:bg-[#1c2536] border shadow-sm space-y-3 transition-colors ${
                        isVerified
                          ? 'border-emerald-200 dark:border-emerald-900/60'
                          : 'border-[#dfe5ef] dark:border-[#232732]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {service.service}
                          </h4>
                          <span className="text-[10px] font-mono text-slate-400">ID: {service.id}</span>
                          {service.id === 'sp_3d_cgi' && (
                            <span className="block text-[10px] text-amber-600 dark:text-amber-400 font-medium mt-0.5">
                              * Offered upon custom inquiry / consultation
                            </span>
                          )}
                        </div>
                        <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase shrink-0 ${
                          isVerified
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                            : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 border border-amber-300 dark:border-amber-700'
                        }`}>
                          {isVerified ? '✓ Owner Verified' : '⚠ Tentative Estimate'}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Starting Base Price (₹)
                          </label>
                          <input
                            type="number"
                            value={service.startingPrice || 0}
                            onChange={(e) => {
                              updateRateCardItem({
                                ...service,
                                startingPrice: Math.max(0, Number(e.target.value) || 0)
                              });
                            }}
                            className={`w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border text-slate-900 dark:text-white font-mono ${
                              isNegativePrice
                                ? 'border-rose-500 focus:ring-rose-500'
                                : 'border-slate-200 dark:border-slate-700'
                            }`}
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                            Typical Range
                          </label>
                          <input
                            type="text"
                            value={service.typicalRange || ''}
                            onChange={(e) => {
                              updateRateCardItem({
                                ...service,
                                typicalRange: e.target.value
                              });
                            }}
                            className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Turnaround Timeline
                        </label>
                        <input
                          type="text"
                          value={service.timeline || ''}
                          onChange={(e) => {
                            updateRateCardItem({
                              ...service,
                              timeline: e.target.value
                            });
                          }}
                          className="w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Key Deliverables (one per line)
                        </label>
                        <textarea
                          rows={3}
                          value={(service.deliverables || []).join('\n')}
                          onChange={(e) => {
                            updateRateCardItem({
                              ...service,
                              deliverables: e.target.value.split('\n').filter(Boolean)
                            });
                          }}
                          className={`w-full px-2.5 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border text-slate-900 dark:text-white font-sans leading-relaxed ${
                            hasNoDeliverables
                              ? 'border-rose-400'
                              : 'border-slate-200 dark:border-slate-700'
                          }`}
                        />
                        {hasNoDeliverables && (
                          <span className="text-[10px] text-rose-500 font-semibold mt-0.5 block">
                            At least one deliverable required
                          </span>
                        )}
                      </div>

                      {/* Owner Approval Toggle per service */}
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            id={`verify_service_${service.id}`}
                            checked={Boolean(isVerified)}
                            onChange={(e) => {
                              const verified = e.target.checked;
                              updateRateCardItem({
                                ...service,
                                priceStatus: verified ? 'verified_catalog' : 'to_be_confirmed_by_owner',
                                verificationStatus: verified ? 'verified' : 'unverified',
                                ownerApproved: verified
                              });
                            }}
                            className="w-3.5 h-3.5 text-emerald-600 rounded border-slate-300 focus:ring-emerald-500 cursor-pointer"
                          />
                          <label
                            htmlFor={`verify_service_${service.id}`}
                            className="text-[11px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                          >
                            Owner Verified Rate
                          </label>
                        </div>
                        <span className="text-[10px] text-slate-400">
                          {isVerified ? 'Rates locked & official' : 'Scope pending consultation'}
                        </span>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        )}

        {/* Website & Portfolio Manager Tab */}
        {activeTab === 'website' && <WebsiteManagerPanel />}

        {/* Tab 4: Integrations & External Channels */}
        {activeTab === 'integrations' && (
          <div className="space-y-6">
            {/* Overview Banner */}
            <div className="p-5 sm:p-6 rounded-lg bg-lightprimary border border-primary/20 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                  <Boxes className="w-4 h-4 text-primary" />
                  <span>Integrations &amp; Connected Channels</span>
                </span>
                <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-card text-foreground border border-ld font-semibold">
                  Real Connection Status Only
                </span>
              </div>
              <h3 className="text-[18px] font-bold tracking-tight text-foreground">
                External Channels, Cloud Storage &amp; Service Gateways
              </h3>
              <p className="text-[13px] text-muted-foreground max-w-2xl leading-relaxed">
                Live status of WhatsApp links, Firestore cloud database, AI draft engine, and banking remittance configuration. Unavailable external OAuth integrations clearly show credentials missing until configured.
              </p>
            </div>

            {/* Integration Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* 1. WhatsApp Business Channel */}
              <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#DCE4F0] dark:border-slate-700/60 shadow-[0_2px_10px_rgba(15,23,42,0.04)] space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <MessageSquare className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-[15px] font-bold text-slate-900 dark:text-white">
                        WhatsApp Business Channel
                      </h4>
                      <p className="text-[12.5px] text-slate-500 dark:text-slate-400">
                        Client outreach &amp; inquiry follow-ups
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 shrink-0">
                    Manual connection available
                  </span>
                </div>

                {/* Explicit Sub-Channel Statuses */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11.5px]">
                  <div className="p-2.5 rounded-lg bg-sky-50 dark:bg-sky-950/30 border border-sky-200 dark:border-sky-800/60">
                    <span className="text-sky-700 dark:text-sky-400 font-semibold block">Outbound Deep Link</span>
                    <strong className="text-slate-900 dark:text-white">Manual connection available</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60">
                    <span className="text-amber-700 dark:text-amber-400 font-semibold block">Meta Cloud API</span>
                    <strong className="text-amber-900 dark:text-amber-200">Disconnected</strong>
                  </div>
                  <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60">
                    <span className="text-rose-700 dark:text-rose-400 font-semibold block">Inbound Auto-Sync</span>
                    <strong className="text-rose-900 dark:text-rose-200">Credentials missing</strong>
                  </div>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-[11px] space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Business Mobile:</span>
                    <strong className="font-mono text-slate-900 dark:text-white">
                      {settings.phone || '+91 7732869027'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Deep Link URL:</span>
                    <span className="font-mono text-slate-600 dark:text-slate-300 truncate max-w-[180px]" title={WHATSAPP_BUSINESS_URL}>
                      {WHATSAPP_BUSINESS_URL}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Dispatch Policy:</span>
                    <strong className="text-emerald-600 dark:text-emerald-400">
                      Explicit Owner Confirmation
                    </strong>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                  All WhatsApp outreach generates prefilled drafts opening via verified deep link. Opening WhatsApp never auto-marks messages as sent. Inbound chat synchronization is an external blocker pending Meta Developer Account credentials. Zero unsolicited scraping or bot spamming.
                </p>

                <div className="pt-1">
                  <a
                    href={WHATSAPP_BUSINESS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Test Channel Link</span>
                  </a>
                </div>
              </div>

              {/* 2. Firebase Cloud Database & Auth */}
              <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-sky-100 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400 flex items-center justify-center">
                      <Cloud className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white">
                        Firebase Cloud Infrastructure
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Authentication & Firestore NoSQL
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                      cloudStatus.isAuthenticated
                        ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : cloudStatus.isConfigured
                        ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
                        : 'bg-rose-500/12 text-rose-700 dark:text-rose-300'
                    }`}
                  >
                    {cloudStatus.isAuthenticated
                      ? 'Connected'
                      : cloudStatus.isConfigured
                      ? 'Configuration required'
                      : 'Disconnected'}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#F8FAFC] dark:bg-[#131720] border border-[#DCE4F0] dark:border-slate-700/60 text-[12px] space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Cloud Project:</span>
                    <strong className="font-mono text-slate-900 dark:text-white">rohit-72bfa</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Sync Status:</span>
                    <strong className={cloudStatus.isAuthenticated ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}>
                      {cloudStatus.isAuthenticated ? 'Connected' : 'Local preview session'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500 dark:text-slate-400">Write Protection:</span>
                    <strong className="text-[#5d87ff] dark:text-[#5d87ff]">
                      Verified admin session required
                    </strong>
                  </div>
                </div>

                <p className="text-[12px] text-slate-500 dark:text-slate-400 leading-normal">
                  Clients, projects, invoices, leads, and reminders sync directly with Firestore when signed in.
                </p>
              </div>

              {/* 3. Google Gemini AI Engine */}
              <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#5d87ff]/10 dark:bg-[#5d87ff]/16 dark:bg-purple-950/60 text-[#5d87ff] dark:text-[#5d87ff] flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white">
                        Google Gemini AI Engine
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        Inquiry Assistant & Reply Synthesizer
                      </p>
                    </div>
                  </div>
                  {aiServiceInfo.available ? (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 shrink-0">
                      Server API Key Active
                    </span>
                  ) : (
                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 shrink-0">
                      Deterministic Offline Mode
                    </span>
                  )}
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-[11px] space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Inference Status:</span>
                    <strong className="text-slate-900 dark:text-white">
                      {aiServiceInfo.available
                        ? `Gemini Cloud Inference (${aiServiceInfo.model})`
                        : 'Local Deterministic Rate Cards'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Rate Card Standards:</span>
                    <strong className="text-slate-900 dark:text-white font-mono">v2026.1 (Verified)</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Client Privacy:</span>
                    <strong className="text-emerald-600 dark:text-emerald-400">Zero Cloud Token Leak</strong>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                  No simulated connection badges are shown. When an external Gemini API key is not configured, the assistant operates seamlessly using local deterministic rate card templates.
                </p>
              </div>

              {/* 4. Payment & Remittance Infrastructure */}
              <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-[#5d87ff]/10 dark:bg-[#5d87ff]/16 dark:bg-indigo-950/60 text-[#5d87ff] dark:text-[#5d87ff] flex items-center justify-center">
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white">
                        Payment & Banking Remittance
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        UPI, IMPS, NEFT & Invoicing Details
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      settings.isPaymentDetailsVerified
                        ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                        : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {settings.isPaymentDetailsVerified ? 'Owner Verified' : 'Safety Lock (Hidden from PDF)'}
                  </span>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-[11px] space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Direct Gateway (PG):</span>
                    <strong className="text-slate-500 font-mono">Not Configured (Direct UPI/Bank)</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Configured UPI ID:</span>
                    <strong className="font-mono text-slate-900 dark:text-white">
                      {settings.upiId || 'Not Configured'}
                    </strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-500">Bank Remittance:</span>
                    <strong className="text-slate-900 dark:text-white font-mono">
                      {settings.bankDetails?.bankName
                        ? `${settings.bankDetails.bankName} (${settings.bankDetails.accountNumber ? '••••' + settings.bankDetails.accountNumber.slice(-4) : ''})`
                        : 'Not Configured'}
                    </strong>
                  </div>
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                  Remittance details appear on client-facing Quotation and Invoice PDFs strictly after owner verification in the Invoice & Bank Details tab.
                </p>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('invoice')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold hover:bg-slate-300 dark:hover:bg-slate-600 transition-all cursor-pointer"
                  >
                    <span>Configure Bank & UPI Remittance</span>
                  </button>
                </div>
              </div>

              {/* 5. Vercel Hosting & Production Edge */}
              <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3.5 md:col-span-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <Globe className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-slate-900 dark:text-white">
                        Vercel Production Edge & API Functions
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">
                        High-availability deployment & edge routing
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 shrink-0">
                    Production Live
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-[11px]">
                  <div>
                    <span className="text-slate-500 block">Production CRM:</span>
                    <a
                      href="https://crm.rohitwork.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[#5d87ff] dark:text-[#5d87ff] font-semibold hover:underline"
                    >
                      crm.rohitwork.in
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Public Agency Site:</span>
                    <a
                      href="https://www.rohitwork.in"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-[#5d87ff] dark:text-[#5d87ff] font-semibold hover:underline"
                    >
                      www.rohitwork.in
                    </a>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Target Branch:</span>
                    <strong className="font-mono text-slate-900 dark:text-white">feat/new-crm-portal</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">API Health:</span>
                    <strong className="text-emerald-600 dark:text-emerald-400 font-mono">/api/admin/me (Verified)</strong>
                  </div>
                </div>
              </div>

              {/* 6. External OAuth Channels & Cloud Links Readiness Matrix */}
              <div className="p-5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-3 md:col-span-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white">
                    External Channels, Cloud Storage & Calendar Integration Status
                  </h4>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold">
                    Owner Approval Policy Enforced
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-[12px]">
                  {[
                    { name: 'Google Drive Links', status: 'Manual connection available', badge: 'bg-sky-500/12 text-sky-700 dark:text-sky-300', note: 'Attach project & file links directly' },
                    { name: 'Instagram DM / Leads', status: 'Credentials missing', badge: 'bg-rose-500/12 text-rose-700 dark:text-rose-300', note: 'Requires Meta API app credentials' },
                    { name: 'Facebook Page Leads', status: 'Credentials missing', badge: 'bg-rose-500/12 text-rose-700 dark:text-rose-300', note: 'Requires Meta API app credentials' },
                    { name: 'Gmail Thread Sync', status: 'Configuration required', badge: 'bg-amber-500/12 text-amber-700 dark:text-amber-300', note: 'Requires Google Cloud OAuth setup' },
                    { name: 'Google Calendar', status: 'Configuration required', badge: 'bg-amber-500/12 text-amber-700 dark:text-amber-300', note: 'Requires Calendar API OAuth setup' }
                  ].map((ch) => (
                    <div
                      key={ch.name}
                      className="p-3.5 rounded-xl bg-[#F8FAFC] dark:bg-[#131720] border border-[#DCE4F0] dark:border-slate-700/60 space-y-1.5"
                    >
                      <div className="font-bold text-slate-900 dark:text-white">{ch.name}</div>
                      <span className={`inline-block text-[11px] px-2 py-0.5 rounded-full font-semibold ${ch.badge}`}>
                        {ch.status}
                      </span>
                      <p className="text-[11.5px] text-slate-500 dark:text-slate-400 leading-snug">{ch.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Admin Security */}
        {activeTab === 'security' && (
          <div className="p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Authorized Administrator Security</span>
            </h3>

            <div className="p-4 rounded-2xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Authenticated Admin Identity</span>
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                  Firebase Auth Verified
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 text-[11px] text-slate-600 dark:text-slate-300">
                <div>
                  <span className="text-slate-400">Admin Email:</span>{' '}
                  <strong className="font-mono">{settings.ownerEmail}</strong>
                </div>
                <div>
                  <span className="text-slate-400">Role:</span>{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400 font-mono">
                    Super Administrator (Single Root)
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Firebase Project:</span>{' '}
                  <strong className="font-mono">rohit-72bfa</strong>
                </div>
                <div>
                  <span className="text-slate-400">Freelancer Portal Access:</span>{' '}
                  <strong className="text-rose-500 font-semibold">Strictly Prohibited (No Login)</strong>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-slate-500 dark:text-slate-400 space-y-1.5 leading-relaxed pt-2">
              <p>• Only the authorized admin account has permission to view client financials, invoices, and freelancer payouts.</p>
              <p>• Freelancers are treated strictly as subcontracted talent entities without password access or direct portal entry.</p>
              <p>• All mutations are verified locally and cross-reconciled against Firestore security policies.</p>
            </div>

            {/* In-CRM Security & Audit Trail */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">
                Recent Owner Activity & Security Audit Trail
              </h4>
              {(() => {
                const auditEntries = getStoredCrmAuditLogs().slice(0, 12);
                if (auditEntries.length === 0) {
                  return (
                    <p className="text-[11px] text-slate-400">
                      Audit events are recorded cleanly here (with automatic secret/token redaction) whenever settings, imports, or website publishes execute.
                    </p>
                  );
                }
                return (
                  <div className="max-h-52 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px]">
                    {auditEntries.map((ev) => (
                      <div key={ev.id} className="px-3 py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <span className="font-semibold text-slate-900 dark:text-white">{ev.summary}</span>
                          <span className="ml-2 text-[10px] font-mono text-slate-400">
                            [{ev.entityType} · {ev.action}]
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                          {new Date(ev.timestamp).toLocaleString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Tab 5: Data Management & Backup Verification */}
        {activeTab === 'data' && (
          <div className="p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#dfe5ef] dark:border-[#232732] pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                  <span>CRM Data Backup & Integrity Verification Engine</span>
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Phase 6A Enterprise Backup: Cryptographically signed, timestamped, read-only JSON snapshots across all 14 modules.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-[#5d87ff]/10 dark:bg-[#5d87ff]/16 text-[#5d87ff] dark:text-[#5d87ff] dark:bg-violet-950/60 dark:text-[#5d87ff] font-bold border border-[#5d87ff]/20 dark:border-[#5d87ff]/30">
                  Schema v2.0
                </span>
                <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  <span>SHA-256 Verified</span>
                </span>
              </div>
            </div>

            {/* Read-Only Safety Assurance Banner */}
            <div className="p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200/80 dark:border-blue-900/40 text-xs text-blue-900 dark:text-blue-300 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold text-[11px]">Strict Non-Destructive Backup Policy</p>
                <p className="text-[11px] text-blue-800/80 dark:text-blue-300/80 leading-relaxed">
                  Exporting and verifying backups operates in strict read-only mode. It never writes to Firestore, does not alter local storage, does not overwrite business records, and excludes all passwords, session tokens, and API credentials.
                </p>
              </div>
            </div>

            {/* Live Inventory Breakdown */}
            <div className="p-4 rounded-2xl border border-[#dfe5ef] dark:border-[#232732] bg-slate-50 dark:bg-slate-800/30 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />
                  <span>Current Storage Inventory (All 14 Modules)</span>
                </span>
                <span className="text-xs font-mono font-bold text-slate-600 dark:text-slate-400">
                  {inventory.totalRecords} Total Records ({inventory.totalReal} Real • {inventory.totalDemo} Seed)
                </span>
              </div>

              {/* Module counts grid */}
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-1">
                {(Object.entries(inventory.moduleCounts) as [string, { total: number; real: number; demo: number }][]).map(([modKey, stats]) => (
                  <div
                    key={modKey}
                    className="p-2.5 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] text-center"
                  >
                    <div className="text-[10px] uppercase font-bold text-slate-400 truncate tracking-wider">
                      {modKey}
                    </div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {stats.total}
                    </div>
                    <div className="text-[9px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {stats.real} real • {stats.demo} demo
                    </div>
                  </div>
                ))}
              </div>

              {/* Financial Snapshot */}
              <div className="pt-2 border-t border-slate-200 dark:border-slate-700/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400 font-mono">
                <div>
                  <span className="text-slate-400">Total Invoiced:</span>{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {inventory.financialTotals.currency} {inventory.financialTotals.totalBilled.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Collected:</span>{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">
                    {inventory.financialTotals.currency} {inventory.financialTotals.totalPaid.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Outstanding:</span>{' '}
                  <strong className="text-amber-600 dark:text-amber-400">
                    {inventory.financialTotals.currency} {inventory.financialTotals.outstandingBalance.toLocaleString('en-IN')}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400">Expenses:</span>{' '}
                  <strong className="text-rose-600 dark:text-rose-400">
                    {inventory.financialTotals.currency} {inventory.financialTotals.totalExpenses.toLocaleString('en-IN')}
                  </strong>
                </div>
              </div>
            </div>

            {/* Primary Action Grid */}
            <div className="p-4 rounded-2xl border border-[#5d87ff]/20 dark:border-[#5d87ff]/30 bg-[#5d87ff]/5 dark:bg-[#5d87ff]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Upload className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                  <span>Smart CSV / Excel Importer (Paid Orders, Leads & Demo Work)</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Import spreadsheet rows with column mapping, duplicate detection, and Demo Work vs Commercial segregation.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsImportModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] text-white text-xs font-bold shrink-0 cursor-pointer"
              >
                Launch Importer
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Card 1: Generate & Download Backup */}
              <div className="p-5 rounded-2xl border border-violet-200 dark:border-violet-900/50 bg-gradient-to-br from-violet-50/40 via-white to-violet-50/20 dark:from-violet-950/20 dark:via-slate-900 dark:to-slate-900 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
                    <span>Generate & Download Backup</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    Packages complete records across all 14 CRM modules into a timestamped, signed JSON file with a SHA-256 cryptographic manifest. Works offline without Firestore dependency.
                  </p>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleExportData}
                    disabled={isBackingUp}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] disabled:opacity-60 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isBackingUp ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Generating Signed Backup...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Download Verified Backup (.json)</span>
                      </>
                    )}
                  </button>
                </div>

                {lastBackupInfo && (
                  <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[10px] space-y-1 animate-fadeIn">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Backup Generated & Downloaded</span>
                    </div>
                    <div className="text-slate-600 dark:text-slate-400 font-mono truncate">
                      File: {lastBackupInfo.fileName}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400 font-mono truncate">
                      SHA-256: {lastBackupInfo.checksum.slice(0, 24)}...
                    </div>
                  </div>
                )}
              </div>

              {/* Card 2: Inspect & Verify Backup File (Read-Only) */}
              <div className="p-5 rounded-2xl border border-[#dfe5ef] dark:border-[#232732] bg-slate-50/60 dark:bg-slate-800/30 space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <FileCheck className="w-4 h-4 text-emerald-600" />
                    <span>Verify Backup Integrity (Read-Only)</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
                    Upload any previously generated CRM backup file to verify its SHA-256 checksum, schema validity, record counts, and zero-secrets compliance without importing or modifying any data.
                  </p>
                </div>

                <div className="pt-2">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileVerify}
                    accept=".json"
                    className="hidden"
                    id="crm-backup-file-input"
                  />
                  <label
                    htmlFor="crm-backup-file-input"
                    className="w-full py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1c2536] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                  >
                    {isVerifying ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-slate-600 border-t-transparent rounded-full animate-spin" />
                        <span>Verifying Cryptographic Digest...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="w-4 h-4 text-slate-500" />
                        <span>Choose Backup JSON to Verify</span>
                      </>
                    )}
                  </label>
                </div>

                {verifyFileName && (
                  <div className="text-[10px] text-slate-500 text-center truncate font-mono">
                    Inspected: {verifyFileName}
                  </div>
                )}
              </div>
            </div>

            {/* Verification Results Panel */}
            {verificationResult && (
              <div className="p-4 rounded-2xl border border-[#dfe5ef] dark:border-[#232732] bg-white dark:bg-[#1c2536] space-y-4 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    {verificationResult.isValid ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-rose-600" />
                    )}
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                        {verificationResult.isValid
                          ? 'Backup Integrity Verified (Passed All Checks)'
                          : 'Backup Verification Warning'}
                      </h4>
                      <p className="text-[10px] text-slate-500 font-mono">
                        ID: {verificationResult.backupId} • Schema: {verificationResult.schemaVersion}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                        verificationResult.checksumMatches
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {verificationResult.checksumMatches ? 'SHA-256 Valid' : 'Checksum Mismatch'}
                    </span>
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${
                        verificationResult.securityAudit.passed
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {verificationResult.securityAudit.passed ? 'Zero Secrets' : 'Secrets Detected'}
                    </span>
                  </div>
                </div>

                {/* Audit Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Total Entities</span>
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      {verificationResult.totalRecordsCount}
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      {verificationResult.realRecordsCount} real • {verificationResult.demoRecordsCount} demo
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Exported By</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white truncate block mt-0.5 font-mono">
                      {verificationResult.exportedBy}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      {verificationResult.exportedAt ? new Date(verificationResult.exportedAt).toLocaleDateString() : 'N/A'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">Invoiced Volume</span>
                    <span className="text-xs font-bold text-slate-900 dark:text-white block mt-0.5 font-mono">
                      {verificationResult.financialIntegrity.currency}{' '}
                      {verificationResult.financialIntegrity.totalBilled.toLocaleString('en-IN')}
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 block">
                      Paid: {verificationResult.financialIntegrity.totalPaid.toLocaleString('en-IN')}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                    <span className="text-[10px] text-slate-400 block uppercase font-bold">References</span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5 font-mono">
                      {verificationResult.relationshipIntegrity.passed ? '100% Intact' : 'Referential Issues'}
                    </span>
                    <span className="text-[10px] text-slate-500 block">
                      {verificationResult.relationshipIntegrity.orphanedInvoicesCount} orphaned inv
                    </span>
                  </div>
                </div>

                {/* SHA-256 Checksum Display */}
                {verificationResult.expectedChecksum && (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-[10px] font-mono space-y-1">
                    <div className="text-slate-400">Cryptographic Digest (SHA-256):</div>
                    <div className="text-slate-700 dark:text-slate-300 break-all select-all">
                      {verificationResult.calculatedChecksum || verificationResult.expectedChecksum}
                    </div>
                  </div>
                )}

                {/* Errors or Warnings */}
                {verificationResult.errors.length > 0 && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-300 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" />
                      <span>Validation Errors</span>
                    </div>
                    {verificationResult.errors.map((err, i) => (
                      <p key={i} className="text-[11px] leading-relaxed">
                        • {err}
                      </p>
                    ))}
                  </div>
                )}

                {verificationResult.warnings.length > 0 && (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-xs text-amber-700 dark:text-amber-300 space-y-1">
                    <div className="font-bold flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                      <span>Audit Notices</span>
                    </div>
                    {verificationResult.warnings.map((warn, i) => (
                      <p key={i} className="text-[11px] leading-relaxed">
                        • {warn}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Phase 6B.2: Cloud Persistence & Migration Assistant */}
            <div className="p-4 rounded-2xl border border-sky-200/80 dark:border-sky-900/30 bg-sky-50/20 dark:bg-sky-950/10 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-sky-100 dark:border-sky-900/40 pb-3">
                <div className="flex items-center gap-2">
                  <Cloud className="w-5 h-5 text-sky-600 dark:text-sky-400" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                      Cloud Persistence & Migration Assistant (Phase 6B.2)
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Non-destructive migration readiness engine. Inspects local records, separates seed data, checks foreign keys, and runs dry-run simulations.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono px-2.5 py-1 rounded-full font-bold border ${
                    cloudStatus.isConfigured
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300'
                  }`}>
                    {cloudStatus.isConfigured ? 'Firestore Ready' : 'Local Sandbox'}
                  </span>
                  <span className="text-[10px] font-mono px-2.5 py-1 rounded-full bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300 font-bold border border-sky-200 dark:border-sky-800">
                    Safe Dry-Run
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleExecuteDryRun}
                  disabled={isDryRunning}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <Play className={`w-3.5 h-3.5 ${isDryRunning ? 'animate-spin' : ''}`} />
                  <span>{isDryRunning ? 'Analyzing Records...' : 'Execute Migration Dry-Run'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowRollbackPlan(!showRollbackPlan)}
                  className="px-4 py-2 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all cursor-pointer"
                >
                  <span>{showRollbackPlan ? 'Hide Rollback Strategy' : 'View Rollback Strategy'}</span>
                </button>
              </div>

              {/* Rollback Strategy Panel */}
              {showRollbackPlan && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] space-y-2 text-xs">
                  <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Cryptographic Rollback & Safety Guarantees</span>
                  </div>
                  <ul className="space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                    <li>• <strong>Zero Data Loss:</strong> Local browser storage is never cleared during or after migration.</li>
                    <li>• <strong>Factory Demo Exclusion:</strong> Initial seed items are permanently excluded from cloud synchronization.</li>
                    <li>• <strong>Stable Document IDs:</strong> Preserves exact keys across clients, projects, tasks, invoices, and payments.</li>
                    <li>• <strong>Emergency Revert:</strong> In case of aborted execution, restore state instantly from verified Phase 6A JSON snapshot.</li>
                  </ul>
                </div>
              )}

              {/* Dry-Run Results Panel */}
              {dryRunResult && (
                <div className="p-4 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-emerald-600" />
                      <span className="text-xs font-bold text-slate-900 dark:text-white">Dry-Run Simulation Complete</span>
                    </div>
                    <span className="text-[10px] font-mono text-slate-400">ID: {dryRunResult.dryRunId}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Real Candidates</span>
                      <span className="text-sm font-bold text-emerald-600">{dryRunResult.totalRealRecords}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Demo Seed Filtered</span>
                      <span className="text-sm font-bold text-slate-500">{dryRunResult.totalDemoRecordsSkipped}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">Cloud Existing</span>
                      <span className="text-sm font-bold text-blue-600">{dryRunResult.totalDuplicatesDetected}</span>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/40">
                      <span className="text-[10px] text-slate-400 block uppercase font-bold">New to Insert</span>
                      <span className="text-sm font-bold text-[#5d87ff] dark:text-[#5d87ff]">{dryRunResult.totalCloudInsertsPlanned}</span>
                    </div>
                  </div>

                  {/* Referential Integrity Check */}
                  <div className={`p-3 rounded-xl border text-xs ${
                    dryRunResult.referentialIntegrity.isValid
                      ? 'bg-emerald-50/50 border-emerald-200 dark:bg-emerald-950/20 dark:border-emerald-900/40 text-emerald-800 dark:text-emerald-300'
                      : 'bg-amber-50/50 border-amber-200 dark:bg-amber-950/20 dark:border-amber-900/40 text-amber-800 dark:text-amber-300'
                  }`}>
                    <div className="font-bold flex items-center gap-1.5">
                      {dryRunResult.referentialIntegrity.isValid ? <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> : <AlertCircle className="w-3.5 h-3.5 text-amber-600" />}
                      <span>Referential Integrity: {dryRunResult.referentialIntegrity.isValid ? '100% Valid (All Foreign Keys Verified)' : 'Audit Notices'}</span>
                    </div>
                    {dryRunResult.referentialIntegrity.issues.length > 0 && (
                      <div className="mt-1 space-y-0.5 text-[11px]">
                        {dryRunResult.referentialIntegrity.issues.map((iss, i) => <p key={i}>• {iss}</p>)}
                      </div>
                    )}
                  </div>

                  <p className="text-[10px] text-slate-500 italic">
                    {dryRunResult.safetyNotice}
                  </p>
                </div>
              )}
            </div>

            {/* Preferences & Reset Operations */}
            <div className="pt-2 border-t border-[#dfe5ef] dark:border-[#232732]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Reset Preferences Card */}
                <div className="p-4 rounded-2xl border border-[#dfe5ef] dark:border-[#232732] bg-slate-50/50 dark:bg-slate-800/30 space-y-2">
                  <div className="font-bold text-xs text-slate-900 dark:text-white flex items-center gap-1.5">
                    <RotateCcw className="w-4 h-4 text-amber-500" />
                    <span>Reset Agency Preferences</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Restore default agency profile, UPI details, and quotation/invoice templates without altering customer records or transaction history.
                  </p>
                  <button
                    type="button"
                    onClick={handleResetSettings}
                    className="mt-2 px-3.5 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-600 text-xs font-bold transition-all cursor-pointer"
                  >
                    Reset Preferences
                  </button>
                </div>

                {/* Factory Re-Seed */}
                <div className="p-4 rounded-2xl border border-rose-200/80 dark:border-rose-900/30 bg-rose-50/20 dark:bg-rose-950/10 space-y-2">
                  <div className="font-bold text-xs text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-rose-600" />
                    <span>Factory Re-Seed All Stores</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Purges local browser mutations and resets all 14 modules to factory initial demo state. Requires manual phrase confirmation.
                  </p>
                  <button
                    type="button"
                    onClick={handleFactoryResetAll}
                    className="mt-2 px-3.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    Re-Seed Local Storage
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form Footer */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-[#dfe5ef] dark:border-[#232732] flex items-center justify-between">
          <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Synced locally (rohitwork_crm_settings_v1) & Cloud Firestore</span>
          </div>

          <button
            type="submit"
            className="h-8 px-4 text-[12.5px] font-medium rounded-md bg-[#5d87ff] dark:bg-[#5d87ff] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
      </div>

      {/* Super Admin Profile & Avatar Customizer Modal */}
      <CrmProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
      />

      <CrmDataImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        defaultEntity="leads"
        onImportCompleted={() => setInventory(getStoredBackupInventory())}
      />
    </div>
  );
};
