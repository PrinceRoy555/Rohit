import React, { useState, useRef, useEffect } from 'react';
import { CrmModuleId } from '../../../types/crm';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  Mail,
} from 'lucide-react';
import { getAdminProfile } from '../../../services/crmProfileService';
import { AdminUserProfile } from '../../../types/crmProfile';
import { CrmAvatar } from '../profile/CrmAvatar';
import { RohitworkApprovedIcon } from '../branding/RohitworkSignatureLogo';

// Original TailwindAdmin User Profile dropdown icons (MIT License)
import iconAccount from '../template-ui/assets/icon-account.svg';
import iconInbox from '../template-ui/assets/icon-inbox.svg';
import iconTasks from '../template-ui/assets/icon-tasks.svg';

interface CrmHeaderProps {
  activeModule: CrmModuleId;
  onOpenMobileSidebar: () => void;
  onToggleSidebar?: () => void;
  isSidebarCollapsed?: boolean;
  adminEmail?: string;
  adminRole?: 'super_admin' | 'admin' | 'editor';
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onLogout: () => void;
  onViewWebsite: () => void;
  onOpenSearch: () => void;
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  newLeadsCount?: number;
  onRefreshData?: () => void;
  onOpenProfileModal?: () => void;
}

/**
 * Ported directly from TailwindAdmin React Header.tsx & Profile.tsx (MIT License):
 * Clean header bar with Search input left, Theme/Bell/35px Avatar right,
 * and exact 360px TailwindAdmin User Profile dropdown menu.
 */
export const CrmHeader: React.FC<CrmHeaderProps> = ({
  onOpenMobileSidebar,
  adminEmail = 'rohit19verma19@gmail.com',
  adminRole = 'super_admin',
  theme,
  onToggleTheme,
  onLogout,
  onOpenSearch,
  onNavigateToModule,
  newLeadsCount = 0,
  onOpenProfileModal,
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [adminProfile, setAdminProfile] = useState<AdminUserProfile>(getAdminProfile());

  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setAdminProfile(getAdminProfile());
    const handleProfileChange = () => setAdminProfile(getAdminProfile());
    window.addEventListener('rohitwork-profile-updated', handleProfileChange);
    return () => window.removeEventListener('rohitwork-profile-updated', handleProfileChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifRef.current && !notifRef.current.contains(target)) {
        setIsNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(target)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const profileMenuItems = [
    {
      key: 'profile',
      title: 'My Profile',
      subtitle: 'Account Settings',
      iconImg: iconAccount,
      action: () => {
        if (onOpenProfileModal) {
          onOpenProfileModal();
        } else {
          onNavigateToModule('settings');
        }
        setIsProfileMenuOpen(false);
      },
    },
    {
      key: 'reminders',
      title: 'Reminders & Notes',
      subtitle: 'My Follow-ups',
      iconImg: iconInbox,
      action: () => {
        onNavigateToModule('reminders');
        setIsProfileMenuOpen(false);
      },
    },
    {
      key: 'tasks',
      title: 'My Tasks',
      subtitle: 'To-do and Daily Tasks',
      iconImg: iconTasks,
      action: () => {
        onNavigateToModule('tasks');
        setIsProfileMenuOpen(false);
      },
    },
  ];

  return (
    <header className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm py-3.5 px-4 sm:px-6 flex items-center justify-between gap-4">
      {/* Left: Mobile Menu + Compact Logo OR Desktop Inline Search Input */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="lg:hidden w-9 h-9 rounded-full hover:bg-lightprimary hover:text-primary flex items-center justify-center text-foreground transition-colors cursor-pointer shrink-0"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile Brand Mark */}
        <button
          type="button"
          onClick={() => onNavigateToModule('dashboard')}
          className="lg:hidden flex items-center gap-1.5 min-w-0 cursor-pointer"
        >
          <RohitworkApprovedIcon size={24} className="shrink-0" />
          <span className="text-[15px] sm:text-[17px] tracking-[-0.02em] text-foreground truncate">
            <strong className="font-bold">Rohitwork</strong>
            <span className="hidden min-[420px]:inline font-normal ml-1 text-muted-foreground">CRM</span>
          </span>
        </button>

        {/* Desktop Search Trigger */}
        <div className="hidden lg:flex items-center relative">
          <button
            id="crm-header-search-btn"
            type="button"
            onClick={onOpenSearch}
            className="w-[290px] xl:w-[320px] h-[38px] rounded-xl border border-border bg-transparent hover:border-primary/50 pl-9 pr-3 flex items-center justify-between text-left transition-colors cursor-pointer group"
            title="Search CRM (Ctrl+K)"
          >
            <Search className="w-4 h-4 text-muted-foreground group-hover:text-primary absolute left-3 top-1/2 -translate-y-1/2 transition-colors" />
            <span className="text-sm text-muted-foreground">Search....</span>
          </button>
        </div>
      </div>

      {/* Right: Theme Toggle, Notification Bell, 35px Profile Trigger */}
      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="lg:hidden w-9 h-9 rounded-full hover:bg-lightprimary hover:text-primary flex items-center justify-center text-foreground transition-colors cursor-pointer"
          aria-label="Search CRM"
        >
          <Search className="w-4.5 h-4.5" />
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          aria-label="Toggle CRM theme"
          className="w-9 h-9 rounded-full hover:bg-lightprimary hover:text-primary flex items-center justify-center text-foreground transition-colors cursor-pointer"
        >
          {theme === 'dark' ? (
            <Sun className="w-[19px] h-[19px]" strokeWidth={1.65} />
          ) : (
            <Moon className="w-[19px] h-[19px]" strokeWidth={1.65} />
          )}
        </button>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setIsNotifOpen((p) => !p)}
            aria-label="Notifications"
            className="w-9 h-9 rounded-full hover:bg-lightprimary hover:text-primary flex items-center justify-center text-foreground transition-colors cursor-pointer relative"
          >
            <Bell className="w-[19px] h-[19px]" strokeWidth={1.65} />
            {newLeadsCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-primary absolute top-1.5 right-2" />
            )}
          </button>

          {isNotifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-lg bg-popover text-popover-foreground border border-border shadow-md z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <span className="text-sm font-semibold">Notifications</span>
                {newLeadsCount > 0 && (
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-primary text-white font-semibold">
                    {newLeadsCount} new
                  </span>
                )}
              </div>
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => {
                    onNavigateToModule('leads');
                    setIsNotifOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-md hover:bg-lightprimary transition-colors cursor-pointer"
                >
                  <div className="text-sm font-medium text-foreground">
                    {newLeadsCount > 0
                      ? `${newLeadsCount} New Lead Inquiry Alert`
                      : 'All lead inquiries reviewed'}
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Click to inspect Leads &amp; Inquiries
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onNavigateToModule('reminders');
                    setIsNotifOpen(false);
                  }}
                  className="w-full text-left px-3 py-2.5 rounded-md hover:bg-lightprimary transition-colors cursor-pointer"
                >
                  <div className="text-sm font-medium text-foreground">
                    Follow-ups &amp; Dues Queue
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Review scheduled client follow-ups
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Exact TailwindAdmin User Profile Dropdown Trigger & Menu */}
        <div className="relative pl-1" ref={profileRef}>
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen((p) => !p)}
            aria-label="Account menu"
            aria-expanded={isProfileMenuOpen}
            className="w-9 h-9 rounded-full hover:bg-lightprimary flex items-center justify-center transition-all cursor-pointer"
          >
            <CrmAvatar
              profile={adminProfile}
              size="sm"
              showPresence={false}
              borderStyle="subtle"
            />
          </button>

          {isProfileMenuOpen && (
            <div
              role="menu"
              aria-label="User Profile"
              className="absolute right-0 mt-2 w-[310px] sm:w-[360px] py-6 px-0 rounded-md bg-card text-foreground shadow-md border border-border z-50"
            >
              {/* Heading */}
              <div className="px-6">
                <h3 className="text-lg font-semibold text-foreground">User Profile</h3>

                {/* Avatar + Name + Role + Email + Separator */}
                <div className="flex items-center gap-5 pb-5 border-b border-border mt-5 mb-3">
                  <CrmAvatar
                    profile={adminProfile}
                    size="xl"
                    showPresence={false}
                    borderStyle="none"
                    className="shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h5 className="text-sm font-medium text-foreground mb-0.5 truncate">
                      {adminProfile.displayName || 'Rohit Verma'}
                    </h5>
                    <span className="text-xs font-normal text-muted-foreground capitalize block">
                      {adminRole.replace('_', ' ')}
                    </span>
                    <p className="text-xs font-normal text-muted-foreground mt-1 flex items-center gap-1.5 min-w-0">
                      <Mail className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{adminEmail}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* 3 Authentic Menu Destinations */}
              <div>
                {profileMenuItems.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    role="menuitem"
                    onClick={item.action}
                    className="px-6 py-3 flex items-center hover:bg-lightprimary group/link w-full text-left transition-colors cursor-pointer"
                  >
                    <div className="h-11 w-11 flex-shrink-0 rounded-md flex justify-center items-center bg-lightprimary">
                      <img src={item.iconImg} alt="" className="w-5 h-5" />
                    </div>
                    <div className="ps-4 min-w-0">
                      <h5 className="mb-1 text-sm font-semibold text-foreground group-hover/link:text-primary transition-colors truncate">
                        {item.title}
                      </h5>
                      <div className="text-xs text-muted-foreground truncate">
                        {item.subtitle}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              {/* Full-Width Outlined Logout Button */}
              <div className="pt-3 px-6">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full h-10 px-4 py-2 rounded-md border border-primary text-primary bg-transparent hover:bg-primary hover:text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
