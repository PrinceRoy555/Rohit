import React, { useState, useEffect } from 'react';
import { CrmModuleId, CrmLead } from '../../../types/crm';
import { CrmSidebar } from './CrmSidebar';
import { CrmHeader } from './CrmHeader';
import { CrmSearchModal } from './CrmSearchModal';
import { CrmProfileModal } from '../profile/CrmProfileModal';

const SIDEBAR_COLLAPSE_KEY = 'rohitwork_crm_sidebar_collapsed_v1';

interface CrmLayoutProps {
  activeModule: CrmModuleId;
  onSelectModule: (moduleId: CrmModuleId) => void;
  adminEmail?: string;
  adminRole?: 'super_admin' | 'admin' | 'editor';
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogout: () => void;
  onViewWebsite: () => void;
  newLeadsCount?: number;
  leads?: CrmLead[];
  onSelectLead?: (lead: CrmLead) => void;
  onOpenProfileModal?: () => void;
  onProfileUpdated?: () => void;
  onRefreshData?: () => void;
  children: React.ReactNode;
}

export const CrmLayout: React.FC<CrmLayoutProps> = ({
  activeModule,
  onSelectModule,
  adminEmail,
  adminRole = 'super_admin',
  theme,
  onToggleTheme,
  onLogout,
  onViewWebsite,
  newLeadsCount = 0,
  leads = [],
  onSelectLead,
  onProfileUpdated,
  onRefreshData,
  children,
}) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    const queryCollapsed = new URLSearchParams(window.location.search).get('collapsed');
    if (queryCollapsed === 'true') return true;
    if (queryCollapsed === 'false') return false;
    try {
      return window.localStorage.getItem(SIDEBAR_COLLAPSE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

  const handleToggleCollapse = () => {
    setIsSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SIDEBAR_COLLAPSE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div
      id="crm-workspace-root"
      className="rw-crm-workspace min-h-screen bg-background text-foreground flex flex-col selection:bg-primary selection:text-white"
    >
      <CrmSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectModule={(modId) => {
          onSelectModule(modId);
          setIsSearchOpen(false);
        }}
        leads={leads}
        onSelectLead={(lead) => {
          if (onSelectLead) {
            onSelectLead(lead);
          } else {
            onSelectModule('leads');
          }
          setIsSearchOpen(false);
        }}
      />

      <CrmProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        onProfileUpdated={() => {
          if (onProfileUpdated) onProfileUpdated();
        }}
      />

      <CrmSidebar
        activeModule={activeModule}
        onSelectModule={(modId) => {
          onSelectModule(modId);
          setIsMobileSidebarOpen(false);
        }}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleCollapse}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
        adminEmail={adminEmail}
        adminRole={adminRole}
        onLogout={onLogout}
        onViewWebsite={onViewWebsite}
        onOpenSearch={() => setIsSearchOpen(true)}
        newLeadsCount={newLeadsCount}
      />

      <div
        className={`flex-1 flex flex-col min-w-0 bg-background transition-all duration-150 ease-out ${
          isSidebarCollapsed ? 'lg:pl-[72px]' : 'lg:pl-[270px]'
        }`}
      >
        <CrmHeader
          activeModule={activeModule}
          onOpenMobileSidebar={() => setIsMobileSidebarOpen(true)}
          onToggleSidebar={handleToggleCollapse}
          isSidebarCollapsed={isSidebarCollapsed}
          adminEmail={adminEmail}
          adminRole={adminRole}
          theme={theme}
          onToggleTheme={onToggleTheme}
          onLogout={onLogout}
          onViewWebsite={onViewWebsite}
          onOpenSearch={() => setIsSearchOpen(true)}
          onNavigateToModule={(modId) => {
            onSelectModule(modId);
            setIsMobileSidebarOpen(false);
          }}
          newLeadsCount={newLeadsCount}
          onRefreshData={onRefreshData}
          onOpenProfileModal={() => setIsProfileModalOpen(true)}
        />

        <main className="flex-1 w-full max-w-[1640px] mx-auto px-4 sm:px-6 pb-6 pt-2">
          {children}
        </main>
      </div>
    </div>
  );
};
