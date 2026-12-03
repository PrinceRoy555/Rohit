import React, { useState } from 'react';
import {
  Globe,
  Plus,
  Trash2,
  Eye,
  Save,
  UploadCloud,
  RotateCcw,
  Star,
  Briefcase,
  Sparkles,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { useSiteConfig } from '../../../../context/SiteConfigContext';
import { recordCrmAuditEvent } from '../../../../services/crmBusinessEngine';

export const WebsiteManagerPanel: React.FC = () => {
  const {
    draftConfig,
    hasUnpublishedChanges,
    isSaving,
    isPublishing,
    updateDraft,
    saveDraft,
    publish,
    discardDraft
  } = useSiteConfig();

  const [subTab, setSubTab] = useState<'portfolio' | 'testimonials' | 'services'>('portfolio');
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const portfolio = draftConfig.portfolio || [];
  const testimonials = draftConfig.testimonials || [];
  const services = draftConfig.services || [];
  const pricingTiers = draftConfig.pricingTiers || [];

  const handleSaveDraft = async () => {
    const ok = await saveDraft();
    setStatusMessage(
      ok
        ? 'Draft saved safely to staging config. Public website unchanged until published.'
        : 'Saved locally (admin cloud session needed to persist server CMS draft).'
    );
    recordCrmAuditEvent('website_draft_saved', 'website', 'Saved website draft configuration changes');
  };

  const handlePublishConfirmed = async () => {
    const ok = await publish();
    setConfirmPublishOpen(false);
    setStatusMessage(
      ok
        ? 'Live website updated and published successfully!'
        : 'Publish requires an authenticated server admin session.'
    );
    if (ok) {
      recordCrmAuditEvent('website_published', 'website', 'Published staged website changes to production site config');
    }
  };

  const handleAddPortfolio = () => {
    const newItem = {
      id: `proj_${Date.now()}`,
      title: 'New Studio Showcase Project',
      category: 'Video Editing',
      image: '/assets/placeholder-portfolio.jpg',
      description: 'Brief public-safe summary without internal client contact details or costs.',
      tools: ['Premiere Pro', 'After Effects'],
      client: 'Client Showcase',
      year: String(new Date().getFullYear()),
      isFeatured: false
    };
    updateDraft({ portfolio: [newItem, ...portfolio] });
  };

  const handleAddTestimonial = () => {
    const newTest = {
      id: `test_${Date.now()}`,
      name: 'Client Name',
      role: 'Founder',
      company: 'Studio Partner',
      rating: 5,
      feedback: 'Clear communication, fast delivery, and high production polish.'
    };
    updateDraft({ testimonials: [newTest, ...testimonials] });
  };

  return (
    <div className="p-6 rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] shadow-sm space-y-5 text-xs">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#dfe5ef] dark:border-[#232732] pb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Globe className="w-4 h-4 text-[#5d87ff] dark:text-[#5d87ff]" />
            <span>Public Website & Portfolio CMS Manager</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Stage portfolio projects, testimonials, and service packages inside CRM without touching live visitors until Owner Publish confirmation.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <a
            href="/?preview=draft"
            target="_blank"
            rel="noopener noreferrer"
            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold inline-flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Preview Site</span>
          </a>

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveDraft}
            className="px-3 py-1.5 rounded-lg bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-semibold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? 'Saving...' : 'Save Draft'}</span>
          </button>

          {hasUnpublishedChanges && (
            <button
              type="button"
              onClick={discardDraft}
              className="px-2.5 py-1.5 rounded-lg border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-400 font-semibold inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Discard</span>
            </button>
          )}

          <button
            type="button"
            disabled={isPublishing}
            onClick={() => setConfirmPublishOpen(true)}
            className="px-3.5 py-1.5 rounded-lg bg-[#5d87ff] dark:bg-[#5d87ff] text-white font-bold inline-flex items-center gap-1.5 disabled:opacity-50"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>{isPublishing ? 'Publishing...' : 'Publish Live'}</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-center gap-2 font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
        {[
          { id: 'portfolio', label: `Portfolio (${portfolio.length})`, icon: Briefcase },
          { id: 'testimonials', label: `Testimonials (${testimonials.length})`, icon: Star },
          { id: 'services', label: `Services & Packages (${services.length})`, icon: Sparkles }
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-lg font-semibold inline-flex items-center gap-1.5 transition ${
                active
                  ? 'bg-[#5d87ff] dark:bg-[#5d87ff] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Portfolio Items */}
      {subTab === 'portfolio' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">
              Manage public portfolio entries. Keep private freelancer payouts & phone numbers out of public descriptions.
            </span>
            <button
              type="button"
              onClick={handleAddPortfolio}
              className="px-3 py-1.5 rounded-lg bg-[#5d87ff]/10 dark:bg-[#5d87ff]/15 text-[#5d87ff] dark:text-[#5d87ff] font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Project Card</span>
            </button>
          </div>

          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {portfolio.map((item, idx) => (
              <div
                key={item.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
              >
                <div className="md:col-span-4 space-y-1">
                  <input
                    type="text"
                    value={item.title}
                    onChange={(e) => {
                      const next = [...portfolio];
                      next[idx] = { ...item, title: e.target.value };
                      updateDraft({ portfolio: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 font-bold text-slate-900 dark:text-white"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={item.category}
                      onChange={(e) => {
                        const next = [...portfolio];
                        next[idx] = { ...item, category: e.target.value };
                        updateDraft({ portfolio: next });
                      }}
                      placeholder="Category"
                      className="flex-1 px-2 py-1 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-[11px]"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const isDemoTag = (item.client || '').toLowerCase().includes('demo');
                        const next = [...portfolio];
                        next[idx] = { ...item, client: isDemoTag ? 'Client Showcase' : 'Demo Concept' };
                        updateDraft({ portfolio: next });
                      }}
                      className={`px-2 py-1 rounded-lg text-[10px] font-semibold ${
                        (item.client || '').toLowerCase().includes('demo')
                          ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                          : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      }`}
                    >
                      {(item.client || '').toLowerCase().includes('demo') ? 'Demo Concept' : 'Client Work'}
                    </button>
                  </div>
                </div>

                <div className="md:col-span-7">
                  <textarea
                    rows={2}
                    value={item.description}
                    onChange={(e) => {
                      const next = [...portfolio];
                      next[idx] = { ...item, description: e.target.value };
                      updateDraft({ portfolio: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-[11px]"
                  />
                </div>

                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => updateDraft({ portfolio: portfolio.filter((p) => p.id !== item.id) })}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30"
                    title="Remove portfolio entry"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Testimonials */}
      {subTab === 'testimonials' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-500 dark:text-slate-400">Client testimonials displayed on the public website.</span>
            <button
              type="button"
              onClick={handleAddTestimonial}
              className="px-3 py-1.5 rounded-lg bg-[#5d87ff]/10 dark:bg-[#5d87ff]/15 text-[#5d87ff] dark:text-[#5d87ff] font-semibold inline-flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Testimonial</span>
            </button>
          </div>
          <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
            {testimonials.map((t, idx) => (
              <div
                key={t.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-12 gap-2.5 items-center"
              >
                <div className="md:col-span-4 space-y-1">
                  <input
                    type="text"
                    value={t.name}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...t, name: e.target.value };
                      updateDraft({ testimonials: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 font-bold"
                  />
                  <input
                    type="text"
                    value={`${t.role} · ${t.company}`}
                    onChange={(e) => {
                      const [role, company] = e.target.value.split('·').map((s) => s.trim());
                      const next = [...testimonials];
                      next[idx] = { ...t, role: role || '', company: company || '' };
                      updateDraft({ testimonials: next });
                    }}
                    className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-[11px]"
                  />
                </div>
                <div className="md:col-span-7">
                  <textarea
                    rows={2}
                    value={t.feedback || t.content || ''}
                    onChange={(e) => {
                      const next = [...testimonials];
                      next[idx] = { ...t, feedback: e.target.value };
                      updateDraft({ testimonials: next });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-[11px]"
                  />
                </div>
                <div className="md:col-span-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() => updateDraft({ testimonials: testimonials.filter((x) => x.id !== t.id) })}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: Public Services & Pricing Tiers */}
      {subTab === 'services' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
            {services.map((srv, idx) => (
              <div
                key={srv.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={srv.title}
                    onChange={(e) => {
                      const next = [...services];
                      next[idx] = { ...srv, title: e.target.value };
                      updateDraft({ services: next });
                    }}
                    className="flex-1 px-2.5 py-1 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 font-bold"
                  />
                  <input
                    type="text"
                    value={srv.priceStartingAt || ''}
                    placeholder="Starting at..."
                    onChange={(e) => {
                      const next = [...services];
                      next[idx] = { ...srv, priceStartingAt: e.target.value };
                      updateDraft({ services: next });
                    }}
                    className="w-28 px-2 py-1 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-right font-semibold"
                  />
                </div>
                <textarea
                  rows={2}
                  value={srv.description}
                  onChange={(e) => {
                    const next = [...services];
                    next[idx] = { ...srv, description: e.target.value };
                    updateDraft({ services: next });
                  }}
                  className="w-full px-2.5 py-1 rounded-lg bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-[11px]"
                />
              </div>
            ))}
          </div>

          {pricingTiers.length > 0 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
              <div className="font-bold text-slate-900 dark:text-white mb-2">
                Public Pricing Packages ({pricingTiers.length})
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {pricingTiers.map((tier, idx) => (
                  <div
                    key={tier.id}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-700 space-y-1.5"
                  >
                    <input
                      type="text"
                      value={tier.name}
                      onChange={(e) => {
                        const next = [...pricingTiers];
                        next[idx] = { ...tier, name: e.target.value };
                        updateDraft({ pricingTiers: next });
                      }}
                      className="w-full px-2 py-1 rounded bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 font-bold"
                    />
                    <input
                      type="text"
                      value={tier.price}
                      onChange={(e) => {
                        const next = [...pricingTiers];
                        next[idx] = { ...tier, price: e.target.value };
                        updateDraft({ pricingTiers: next });
                      }}
                      className="w-full px-2 py-1 rounded bg-white dark:bg-[#1c2536] border border-slate-200 dark:border-slate-700 text-emerald-600 dark:text-emerald-400 font-semibold"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Owner Confirmation Modal Before Live Publish */}
      {confirmPublishOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-[#1c2536] rounded-xl border border-[#dfe5ef] dark:border-[#232732] max-w-md w-full p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-400 font-bold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Owner Approval: Publish Website Updates?</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              This will push your staged Website & Portfolio draft ({portfolio.length} portfolio items, {testimonials.length} testimonials, {services.length} services) live to rohitwork.in. Private CRM client contacts, payments, and margins remain excluded.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmPublishOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePublishConfirmed}
                className="px-4 py-2 rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] text-white font-bold"
              >
                Confirm & Publish Live
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
