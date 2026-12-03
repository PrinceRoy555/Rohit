import React, { useEffect, useState } from 'react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import { CrmModuleId } from '../../../types/crm';
import { getAdminProfile } from '../../../services/crmProfileService';
import { AdminUserProfile } from '../../../types/crmProfile';
import { CrmAvatar } from '../profile/CrmAvatar';
import {
  LayoutGrid,
  Users,
  UserCheck,
  Sparkles,
  FolderKanban,
  CheckSquare,
  Briefcase,
  FileText,
  Receipt,
  CreditCard,
  TrendingDown,
  BarChart3,
  Bell,
  Boxes,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  Power,
  X,
} from 'lucide-react';
import { RohitworkApprovedIcon } from '../branding/RohitworkSignatureLogo';

interface CrmSidebarProps {
  activeModule: CrmModuleId;
  onSelectModule: (moduleId: CrmModuleId) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  isMobileOpen: boolean;
  onCloseMobile: () => void;
  adminEmail?: string;
  adminRole?: string;
  newLeadsCount?: number;
  onLogout: () => void;
  onViewWebsite: () => void;
  onOpenSearch?: () => void;
}

interface NavItem {
  id: string;
  label: string;
  icon: React.ElementType;
  targetModule: CrmModuleId;
}

const NAV_SECTIONS: { category: string; items: NavItem[] }[] = [
  {
    category: 'HOME',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid, targetModule: 'dashboard' },
    ],
  },
  {
    category: 'SALES & CLIENTS',
    items: [
      { id: 'leads', label: 'Leads & Inquiries', icon: Users, targetModule: 'leads' },
      { id: 'clients', label: 'Clients Management', icon: UserCheck, targetModule: 'clients' },
      { id: 'ai-assistant', label: 'AI Inquiry Assistant', icon: Sparkles, targetModule: 'ai-assistant' },
    ],
  },
  {
    category: 'OPERATIONS',
    items: [
      { id: 'projects', label: 'Project Management', icon: FolderKanban, targetModule: 'projects' },
      { id: 'tasks', label: 'Tasks & Activities', icon: CheckSquare, targetModule: 'tasks' },
      { id: 'freelancers', label: 'Freelancer Hub', icon: Briefcase, targetModule: 'freelancers' },
    ],
  },
  {
    category: 'FINANCE',
    items: [
      { id: 'quotations', label: 'Quotations & Proposals', icon: FileText, targetModule: 'quotations' },
      { id: 'invoices', label: 'Invoices & Billing', icon: Receipt, targetModule: 'invoices' },
      { id: 'payments', label: 'Payments', icon: CreditCard, targetModule: 'payments' },
      { id: 'expenses', label: 'Expenses', icon: TrendingDown, targetModule: 'expenses' },
    ],
  },
  {
    category: 'MANAGEMENT',
    items: [
      { id: 'reports', label: 'Reports & Analytics', icon: BarChart3, targetModule: 'reports' },
      { id: 'reminders', label: 'Reminders', icon: Bell, targetModule: 'reminders' },
      { id: 'integrations', label: 'Integrations', icon: Boxes, targetModule: 'integrations' },
      { id: 'settings', label: 'Settings', icon: Settings, targetModule: 'settings' },
    ],
  },
];

/**
 * Ported directly from TailwindAdmin React Sidebar.tsx (MIT License):
 * 270px fixed sidebar, #5d87ff active pills, SimpleBar scroll region,
 * uppercase group captions, Rohitwork CRM branding, and authenticated owner footer.
 */
export const CrmSidebar: React.FC<CrmSidebarProps> = ({
  activeModule,
  onSelectModule,
  isCollapsed,
  onToggleCollapse,
  isMobileOpen,
  onCloseMobile,
  adminRole = 'super_admin',
  newLeadsCount = 0,
  onLogout,
}) => {
  const [adminProfile, setAdminProfile] = useState<AdminUserProfile>(getAdminProfile());

  useEffect(() => {
    setAdminProfile(getAdminProfile());
    const onProfileChange = () => setAdminProfile(getAdminProfile());
    window.addEventListener('rohitwork-profile-updated', onProfileChange);
    return () => window.removeEventListener('rohitwork-profile-updated', onProfileChange);
  }, []);

  const handleNavClick = (target: CrmModuleId) => {
    onSelectModule(target);
    onCloseMobile();
  };

  const renderSidebarBody = (mobileView = false) => {
    const collapsed = isCollapsed && !mobileView;

    return (
      <div className="group/sidebar flex flex-col h-full bg-sidebar text-sidebar-foreground border-r border-border select-none">
        {/* TailwindAdmin Brand Logo Row */}
        <div
          className={`min-h-[68px] flex items-center shrink-0 ${
            collapsed ? 'justify-center px-2' : 'justify-between px-6'
          }`}
        >
          <button
            type="button"
            onClick={() => handleNavClick('dashboard')}
            className="flex items-center gap-2.5 min-w-0 cursor-pointer"
            title="Rohitwork CRM"
          >
            <RohitworkApprovedIcon size={28} className="shrink-0" />
            {!collapsed && (
              <span className="text-[18px] tracking-[-0.02em] text-foreground truncate leading-none">
                <strong className="font-bold">Rohitwork</strong>
                <span className="font-normal ml-1 text-muted-foreground">CRM</span>
              </span>
            )}
          </button>

          {!collapsed && !mobileView && (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="opacity-0 group-hover/sidebar:opacity-100 focus-visible:opacity-100 p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-lightprimary transition-all cursor-pointer"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          )}

          {mobileView && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-md text-muted-foreground hover:text-primary hover:bg-lightprimary cursor-pointer"
              aria-label="Close navigation menu"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Expand Trigger when Collapsed */}
        {collapsed && !mobileView && (
          <div className="px-3 pb-2 shrink-0 flex flex-col items-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              className="w-10 h-9 flex items-center justify-center rounded-md text-muted-foreground hover:text-primary hover:bg-lightprimary transition-colors cursor-pointer"
              title="Expand sidebar"
              aria-label="Expand sidebar"
            >
              <PanelLeftOpen className="w-4.5 h-4.5" />
            </button>
          </div>
        )}

        {/* SimpleBar Vertical Menu */}
        <SimpleBar className="flex-1 h-[calc(100vh-136px)] px-4">
          <nav aria-label="CRM Navigation" className="pb-4 space-y-2.5">
            {NAV_SECTIONS.map((section) => (
              <div key={section.category}>
                {!collapsed && (
                  <h5 className="px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-[0.06em] text-muted-foreground">
                    {section.category}
                  </h5>
                )}
                <div className="space-y-0.5">
                  {section.items.map((item) => {
                    const IconComponent = item.icon;
                    const isActive = activeModule === item.targetModule;
                    const showLeadBadge = item.id === 'leads' && newLeadsCount > 0;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNavClick(item.targetModule)}
                        title={collapsed ? item.label : undefined}
                        className={`group relative w-full h-9 flex items-center gap-3 px-3 rounded-md text-[13.5px] transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-primary text-white font-medium shadow-xs'
                            : 'text-sidebar-foreground hover:bg-lightprimary hover:text-primary font-normal'
                        } ${collapsed ? 'justify-center px-0' : ''}`}
                      >
                        <IconComponent
                          className={`w-[18px] h-[18px] shrink-0 ${
                            isActive
                              ? 'text-white'
                              : 'text-sidebar-foreground/80 group-hover:text-primary'
                          }`}
                          strokeWidth={1.65}
                        />
                        {!collapsed ? (
                          <span className="flex-1 text-left truncate">{item.label}</span>
                        ) : (
                          <span className="sr-only">{item.label}</span>
                        )}

                        {!collapsed && showLeadBadge && (
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full leading-none ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-lightprimary text-primary'
                            }`}
                          >
                            {newLeadsCount}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </SimpleBar>

        {/* Bottom Authenticated Owner Profile Card (matches TailwindAdmin Sidebar bottom section) */}
        <div className="shrink-0 p-4 border-t border-border">
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center p-2' : 'justify-between gap-2.5 p-3'
            } rounded-lg bg-lightsecondary dark:bg-lightprimary/15`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <CrmAvatar
                profile={adminProfile}
                size="md"
                showPresence={false}
                borderStyle="none"
              />
              {!collapsed && (
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-foreground truncate leading-tight">
                    {adminProfile.displayName || 'Rohit Verma'}
                  </div>
                  <div className="text-xs text-muted-foreground capitalize truncate mt-0.5">
                    {adminRole.replace('_', ' ')}
                  </div>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                type="button"
                onClick={onLogout}
                title="Logout"
                aria-label="Logout"
                className="p-2 rounded-md text-primary hover:bg-primary hover:text-white transition-colors cursor-pointer shrink-0"
              >
                <Power className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col fixed left-0 top-0 bottom-0 z-30 transition-all duration-150 ease-out ${
          isCollapsed ? 'w-[72px]' : 'w-[270px]'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        >
          <aside className="w-[270px] h-full" onClick={(e) => e.stopPropagation()}>
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}
    </>
  );
};
