import React, { useState, useEffect, useRef, useMemo } from 'react';
import { CrmModuleId, CrmLead } from '../../../types/crm';
import { CRM_MODULES } from '../crmModules';
import {
  Search,
  X,
  ArrowRight,
  Compass,
  Users,
  UserCheck,
  FolderKanban,
  Receipt,
  CornerDownLeft,
} from 'lucide-react';
import {
  getStoredClients,
  getStoredProjects,
  getStoredInvoices,
} from '../../../services/crmStorageService';

interface CrmSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectModule: (moduleId: CrmModuleId) => void;
  leads?: CrmLead[];
  onSelectLead?: (lead: CrmLead) => void;
}

interface CommandItem {
  id: string;
  section: 'Navigation' | 'Leads' | 'Clients' | 'Projects' | 'Invoices';
  title: string;
  subtitle: string;
  badge?: string;
  onExecute: () => void;
}

export const CrmSearchModal: React.FC<CrmSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectModule,
  leads = [],
  onSelectLead,
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen]);

  const items = useMemo<CommandItem[]>(() => {
    if (!isOpen) return [];
    const normalized = query.trim().toLowerCase();

    const moduleResults: CommandItem[] = CRM_MODULES.filter((mod) => {
      if (!normalized) return true;
      return (
        mod.label.toLowerCase().includes(normalized) ||
        mod.description.toLowerCase().includes(normalized) ||
        mod.category.toLowerCase().includes(normalized)
      );
    }).map((mod) => ({
      id: `mod-${mod.id}`,
      section: 'Navigation',
      title: mod.label,
      subtitle: mod.description,
      badge: mod.category,
      onExecute: () => {
        onSelectModule(mod.id);
        onClose();
      },
    }));

    if (!normalized) {
      return moduleResults.slice(0, 7);
    }

    const leadResults: CommandItem[] = leads
      .filter(
        (l) =>
          l.name.toLowerCase().includes(normalized) ||
          l.email.toLowerCase().includes(normalized) ||
          (l.service || '').toLowerCase().includes(normalized) ||
          (l.phone || '').includes(normalized)
      )
      .slice(0, 5)
      .map((l) => ({
        id: `lead-${l.id}`,
        section: 'Leads',
        title: l.name,
        subtitle: `${l.email}${l.service ? ` · ${l.service}` : ''}`,
        badge: l.status || 'new',
        onExecute: () => {
          if (onSelectLead) {
            onSelectLead(l);
          } else {
            onSelectModule('leads');
          }
          onClose();
        },
      }));

    const clientResults: CommandItem[] = getStoredClients({ includeDemo: true })
      .filter(
        (c) =>
          c.name.toLowerCase().includes(normalized) ||
          (c.company || '').toLowerCase().includes(normalized) ||
          (c.email || '').toLowerCase().includes(normalized)
      )
      .slice(0, 4)
      .map((c) => ({
        id: `client-${c.id}`,
        section: 'Clients',
        title: c.name,
        subtitle: `${c.company || 'Client'}${c.email ? ` · ${c.email}` : ''}`,
        badge: c.status,
        onExecute: () => {
          onSelectModule('clients');
          onClose();
        },
      }));

    const projectResults: CommandItem[] = getStoredProjects({ includeDemo: true })
      .filter(
        (p) =>
          p.title.toLowerCase().includes(normalized) ||
          (p.clientName || '').toLowerCase().includes(normalized) ||
          (p.serviceCategory || '').toLowerCase().includes(normalized)
      )
      .slice(0, 4)
      .map((p) => ({
        id: `project-${p.id}`,
        section: 'Projects',
        title: p.title,
        subtitle: `${p.clientName} · ${p.serviceCategory}`,
        badge: p.status,
        onExecute: () => {
          onSelectModule('projects');
          onClose();
        },
      }));

    const invoiceResults: CommandItem[] = getStoredInvoices({ includeDemo: true })
      .filter(
        (inv) =>
          inv.invoiceNumber.toLowerCase().includes(normalized) ||
          inv.clientName.toLowerCase().includes(normalized)
      )
      .slice(0, 4)
      .map((inv) => ({
        id: `inv-${inv.id}`,
        section: 'Invoices',
        title: `${inv.invoiceNumber} — ${inv.clientName}`,
        subtitle: `₹${inv.totalAmount.toLocaleString('en-IN')}`,
        badge: inv.status,
        onExecute: () => {
          onSelectModule('invoices');
          onClose();
        },
      }));

    return [
      ...moduleResults.slice(0, 4),
      ...leadResults,
      ...clientResults,
      ...projectResults,
      ...invoiceResults,
    ];
  }, [isOpen, query, leads, onSelectModule, onSelectLead, onClose]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [items.length, query]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length > 0 ? (prev + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (items.length > 0 ? (prev - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[selectedIndex]) {
        e.preventDefault();
        items[selectedIndex].onExecute();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, items, selectedIndex, onClose]);

  if (!isOpen) return null;

  const sectionIcon = (section: CommandItem['section']) => {
    switch (section) {
      case 'Leads':
        return <Users className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />;
      case 'Clients':
        return <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
      case 'Projects':
        return <FolderKanban className="w-3.5 h-3.5 text-[#0EA5E9]" />;
      case 'Invoices':
        return <Receipt className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
      default:
        return <Compass className="w-3.5 h-3.5 text-[#70798C] dark:text-[#8E96A8]" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4">
      <div
        className="fixed inset-0 bg-[#0B0E14]/50 dark:bg-black/70 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Workspace Command Palette"
        className="relative w-full max-w-xl bg-white dark:bg-[#1c2536] border border-[#dfe5ef] dark:border-[#333f55] rounded-xl shadow-[0_24px_60px_rgba(17,20,27,0.22)] dark:shadow-[0_28px_70px_rgba(0,0,0,0.65)] overflow-hidden"
      >
        <div className="flex items-center px-4 py-3 border-b border-[#dfe5ef] dark:border-[#232732] gap-3">
          <Search className="w-4.5 h-4.5 text-[#5d87ff] dark:text-[#5d87ff] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to module, lead, client, project, or invoice..."
            className="w-full bg-transparent text-[14px] text-[#11141B] dark:text-[#F3F5F8] placeholder:text-[#70798C] dark:placeholder:text-[#6B7487] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-md text-[#70798C] hover:text-[#11141B] dark:hover:text-[#F3F5F8] hover:bg-[#F2F4F8] dark:hover:bg-[#1D212B] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[380px] overflow-y-auto p-2 space-y-1">
          {items.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-[13px] font-medium text-[#4A5264] dark:text-[#A6B0C2]">
                No matches for "{query}"
              </p>
              <p className="text-[12px] text-[#70798C] dark:text-[#6B7487] mt-1">
                Try a module name, client company, or invoice number.
              </p>
            </div>
          ) : (
            items.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={item.onExecute}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#5d87ff]/8 dark:bg-[#5d87ff]/16'
                      : 'hover:bg-[#F8F9FB] dark:hover:bg-[#1C2029]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 h-7 rounded-md bg-[#F2F4F8] dark:bg-[#1D212B] border border-[#dfe5ef] dark:border-[#333f55] flex items-center justify-center shrink-0">
                      {sectionIcon(item.section)}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium text-[#11141B] dark:text-[#F3F5F8] truncate">
                        {item.title}
                      </p>
                      <p className="text-[11.5px] text-[#70798C] dark:text-[#8E96A8] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 ml-2">
                    {item.badge && (
                      <span className="px-2 py-0.5 rounded text-[10.5px] font-medium bg-[#F2F4F8] dark:bg-[#1D212B] text-[#4A5264] dark:text-[#A6B0C2] border border-[#dfe5ef] dark:border-[#333f55] capitalize">
                        {item.badge}
                      </span>
                    )}
                    <ArrowRight
                      className={`w-3.5 h-3.5 ${
                        isSelected
                          ? 'text-[#5d87ff] dark:text-[#5d87ff]'
                          : 'text-[#70798C] opacity-40'
                      }`}
                    />
                  </div>
                </button>
              );
            })
          )}
        </div>

        <div className="px-4 py-2 border-t border-[#dfe5ef] dark:border-[#232732] bg-[#F8F9FB] dark:bg-[#13161B] flex items-center justify-between text-[11px] text-[#70798C] dark:text-[#8E96A8]">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" /> Open
            </span>
            <span>↑↓ Navigate</span>
          </div>
          <span>Esc Close</span>
        </div>
      </div>
    </div>
  );
};
