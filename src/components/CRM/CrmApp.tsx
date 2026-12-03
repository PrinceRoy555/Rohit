import React, { useState, useEffect } from 'react';
import { CrmModuleId, CrmLead } from '../../types/crm';
import { CRM_MODULES } from './crmModules';
import { CrmLayout } from './layout/CrmLayout';
import { CrmDashboard } from './dashboard/CrmDashboard';
import { LeadsModule } from './modules/leads/LeadsModule';
import { ClientsModule } from './modules/clients/ClientsModule';
import { FreelancersModule } from './modules/freelancers/FreelancersModule';
import { ProjectsModule } from './modules/projects/ProjectsModule';
import { TasksModule } from './modules/tasks/TasksModule';
import { QuotationsModule } from './modules/quotations/QuotationsModule';
import { InvoicesModule } from './modules/invoices/InvoicesModule';
import { PaymentsModule } from './modules/payments/PaymentsModule';
import { ExpensesModule } from './modules/expenses/ExpensesModule';
import { AiAssistantModule } from './modules/ai-assistant/AiAssistantModule';
import { ReportsModule } from './modules/reports/ReportsModule';
import { RemindersModule } from './modules/reminders/RemindersModule';
import { SettingsModule } from './modules/settings/SettingsModule';
import { CrmPlaceholderModule } from './shared/CrmPlaceholderModule';
import { CrmLoginView } from './auth/CrmLoginView';
import { CrmLoadingState } from './shared/CrmLoadingState';
import {
  observeAuthState,
  verifyAdminRole,
  signOutAdmin,
  syncAdminFirestoreProfile
} from '../../services/firebase/auth';
import { isFirebaseConfigured, auth } from '../../lib/firebase';
import {
  checkAdminSession,
  logoutAdmin,
  syncFirebaseAdminSession,
  AdminSessionInfo
} from '../../services/adminApi';
import { useTheme } from '../../context/ThemeContext';
import { CRM_WORKFLOW_INTENT_EVENT } from '../../services/crmBusinessEngine';
import { getCrmDashboardMetrics } from '../../services/crmService';
import { startLiveCloudSync } from '../../services/crmStorageService';
import { syncProfileWithFirestore } from '../../services/crmProfileService';

interface CrmAppProps {
  onClose: () => void;
  onLogout?: () => void;
  onAuthSettled?: () => void;
  initialModule?: CrmModuleId;
}

export const CrmApp: React.FC<CrmAppProps> = ({
  onClose,
  onLogout,
  onAuthSettled,
  initialModule = 'dashboard'
}) => {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [activeModule, setActiveModule] = useState<CrmModuleId>(initialModule);

  useEffect(() => {
    const handleWorkflowIntent = (ev: Event) => {
      const detail = (ev as CustomEvent<{ targetModule?: CrmModuleId }>).detail;
      if (detail?.targetModule) {
        setActiveModule(detail.targetModule);
      }
    };
    window.addEventListener(CRM_WORKFLOW_INTENT_EVENT, handleWorkflowIntent as EventListener);
    return () => {
      window.removeEventListener(CRM_WORKFLOW_INTENT_EVENT, handleWorkflowIntent as EventListener);
    };
  }, []);

  // Authentication State — Hardened Preview Security
  // Direct Preview mode is strictly restricted to local development environment on localhost/127.0.0.1.
  // In production builds (import.meta.env.PROD || !import.meta.env.DEV) or non-localhost origins,
  // preview flags are strictly rejected and normal Firebase Auth is mandatory.
  const isProductionBuild = Boolean(import.meta.env.PROD || !import.meta.env.DEV);
  const isLocalhost = !isProductionBuild && typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isForceLogin = urlParams?.get('view') === 'login' || urlParams?.get('preview') === 'login';
  const hasPreviewFlag = Boolean(urlParams?.get('preview') === 'true' || urlParams?.get('preview') === 'dashboard' || urlParams?.get('dev') === 'true');
  const isLoaderPreview = !isProductionBuild && isLocalhost && urlParams?.get('loader') === 'preview';
  const isDirectPreview = !isProductionBuild && !isForceLogin && !isLoaderPreview && isLocalhost && hasPreviewFlag;

  // Security warning if preview flag is attempted outside local development
  if (typeof window !== 'undefined' && hasPreviewFlag && (!isLocalhost || isProductionBuild)) {
    console.warn('[Security Guard]: Direct preview bypass is strictly restricted to local development environment. Production flag rejected.');
  }

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !isForceLogin && !isLoaderPreview && isDirectPreview);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(() => isLoaderPreview || (!isForceLogin && !isDirectPreview));
  const [adminEmail, setAdminEmail] = useState<string>(() => isDirectPreview ? 'workall724038@gmail.com' : '');
  const [adminRole, setAdminRole] = useState<'super_admin' | 'admin' | 'editor'>(() => isDirectPreview ? 'super_admin' : 'editor');

  // Live Leads stream for Notification Badge & Search
  const [cachedLeads, setCachedLeads] = useState<CrmLead[]>([]);
  const [newLeadsCount, setNewLeadsCount] = useState<number>(0);

  // Notify persistent CrmStartupBoundary once auth verification settles
  useEffect(() => {
    if (!isAuthChecking && !isLoaderPreview) {
      onAuthSettled?.();
    }
  }, [isAuthChecking, isLoaderPreview, onAuthSettled]);

  // 1. Check Authentication on Mount
  useEffect(() => {
    let isMounted = true;

    if (isLoaderPreview) {
      return;
    }

    if (isForceLogin) {
      setIsAuthenticated(false);
      setIsAuthChecking(false);
      return;
    }

    // Failsafe timeout so network/auth SDK stalls never trap users permanently on splash
    const authWatchdog = window.setTimeout(() => {
      if (isMounted) {
        setIsAuthenticated(false);
        setIsAuthChecking(false);
      }
    }, 12000);

    // Subscribe to Firebase Auth (authoritative state for CRM cloud access)
    const unsubscribe = observeAuthState(async (user) => {
      if (!isMounted) return;
      window.clearTimeout(authWatchdog);
      try {
        if (isDirectPreview) {
          setIsAuthenticated(true);
          return;
        }
        if (user) {
          const roleRes = await verifyAdminRole(user);
          if (!isMounted) return;
          if (roleRes.authorized) {
            // Keep Firestore profile docs in sync with authenticated user
            await syncAdminFirestoreProfile(user);
            if (!isMounted) return;
            setIsAuthenticated(true);
            setAdminEmail(roleRes.email || user.email || '');
            setAdminRole(roleRes.role);
            try {
              const idToken = await user.getIdToken();
              syncFirebaseAdminSession(roleRes.email, idToken, user.uid);
            } catch {
              // offline fallback
            }
          } else {
            await signOutAdmin();
            setIsAuthenticated(false);
            setAdminEmail('');
            setAdminRole('editor');
          }
        } else {
          // If no Firebase user: when Firebase is configured, user is unauthenticated
          if (isFirebaseConfigured()) {
            setIsAuthenticated(false);
            setAdminEmail('');
            setAdminRole('editor');
          } else {
            // Only fallback to API session if Firebase is completely unconfigured
            const sess: AdminSessionInfo = await checkAdminSession().catch((): AdminSessionInfo => ({ authenticated: false }));
            if (!isMounted) return;
            if (sess.authenticated && sess.adminEmail) {
              setIsAuthenticated(true);
              setAdminEmail(sess.adminEmail);
            } else {
              setIsAuthenticated(false);
              setAdminEmail('');
              setAdminRole('editor');
            }
          }
        }
      } catch (authErr) {
        console.warn('[CRM App] Auth verification notice:', authErr);
        if (isMounted) {
          setIsAuthenticated(false);
          setAdminEmail('');
          setAdminRole('editor');
        }
      } finally {
        if (isMounted) {
          setIsAuthChecking(false);
        }
      }
    });

    return () => {
      isMounted = false;
      window.clearTimeout(authWatchdog);
      unsubscribe();
    };
  }, []);

  // 1b. Real-Time Cross-Browser Cloud Sync & Profile Sync
  useEffect(() => {
    if (!isAuthenticated) return;
    const stopLiveSync = startLiveCloudSync();
    syncProfileWithFirestore();
    return () => {
      stopLiveSync();
    };
  }, [isAuthenticated]);

  // 2. Fetch Inquiries for Notifications & Command Search
  useEffect(() => {
    if (!isAuthenticated) return;

    let isMounted = true;
    getCrmDashboardMetrics()
      .then((metrics) => {
        if (isMounted) {
          setCachedLeads(metrics.recentLeads);
          setNewLeadsCount(metrics.newLeads);
        }
      })
      .catch((err) => {
        console.warn('[CRM App] Note fetching leads stream:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, activeModule]);

  useEffect(() => {
    const prevTitle = document.title;
    const modMeta = CRM_MODULES.find((m) => m.id === activeModule);
    document.title = !isAuthenticated
      ? 'Rohitwork CRM — Sign In'
      : `Rohitwork CRM — ${modMeta?.label || 'Dashboard'}`;

    const svgFavicon = `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="#0057D9"/><path d="M18 16h18c7.7 0 13 4.6 13 11.5 0 5.4-3.4 9.5-9 10.9L49 48h-8.8l-8.2-9h-6v9h-8V16zm8 16.5h9.2c3.5 0 5.8-1.9 5.8-4.9 0-3-2.3-4.6-5.8-4.6H26v9.5z" fill="#fff"/></svg>`
    )}`;
    let iconLink = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    const prevHref = iconLink?.getAttribute('href') || '';
    let createdLink = false;
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      document.head.appendChild(iconLink);
      createdLink = true;
    }
    iconLink.type = 'image/svg+xml';
    iconLink.href = svgFavicon;

    return () => {
      document.title = prevTitle;
      if (createdLink && iconLink?.parentNode) {
        iconLink.parentNode.removeChild(iconLink);
      } else if (iconLink && prevHref) {
        iconLink.href = prevHref;
      }
    };
  }, [activeModule, isAuthenticated]);

  // Handle Logout
  const handleLogout = async () => {
    try {
      await signOutAdmin();
    } catch {
      // ignore
    }
    logoutAdmin();
    setIsAuthenticated(false);
    if (onLogout) onLogout();
  };

  // Keep protected CRM UI unmounted behind dark barrier until auth & RBAC verification settles.
  // Persistent Signature Logo Assembly UI is coordinated at CrmStartupBoundary without duplicating loaders.
  if (isAuthChecking) {
    return <div className="min-h-screen bg-[#111317]" aria-hidden="true" />;
  }

  // If unauthenticated, show high-security Login screen
  if (!isAuthenticated) {
    return (
      <CrmLoginView
        onSuccess={async (email, role) => {
          setIsAuthenticated(true);
          setAdminEmail(email);
          setAdminRole(role);
          try {
            if (auth?.currentUser) {
              const idToken = await auth.currentUser.getIdToken();
              await syncFirebaseAdminSession(email, idToken, auth.currentUser.uid);
            }
          } catch (syncErr) {
            console.warn('[CRM App] Session sync notice:', syncErr);
          }
        }}
        onBackToWebsite={onClose}
      />
    );
  }

  const currentModuleMeta =
    CRM_MODULES.find((m) => m.id === activeModule) || CRM_MODULES[0];

  return (
    <CrmLayout
      activeModule={activeModule}
      onSelectModule={setActiveModule}
      adminEmail={adminEmail}
      adminRole={adminRole}
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      onToggleTheme={toggleTheme}
      onLogout={handleLogout}
      onViewWebsite={onClose}
      newLeadsCount={newLeadsCount}
      leads={cachedLeads}
      onSelectLead={() => setActiveModule('leads')}
    >
      {isDirectPreview && (
        <div className="fixed bottom-2 right-2 z-30 pointer-events-none hidden sm:flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 text-[10px] font-medium opacity-75">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
          <span>Local Preview</span>
        </div>
      )}
      {activeModule === 'dashboard' ? (
        <CrmDashboard onNavigateToModule={setActiveModule} />
      ) : activeModule === 'leads' ? (
        <LeadsModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'clients' ? (
        <ClientsModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'projects' ? (
        <ProjectsModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'freelancers' ? (
        <FreelancersModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'tasks' ? (
        <TasksModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'quotations' ? (
        <QuotationsModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'invoices' ? (
        <InvoicesModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'payments' ? (
        <PaymentsModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'expenses' ? (
        <ExpensesModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'ai-assistant' ? (
        <AiAssistantModule onNavigateToModule={setActiveModule} userRole={adminRole} userEmail={adminEmail} />
      ) : activeModule === 'reports' ? (
        <ReportsModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'reminders' ? (
        <RemindersModule onNavigateToModule={setActiveModule} />
      ) : activeModule === 'settings' ? (
        <SettingsModule key="settings-main" onNavigateToModule={setActiveModule} />
      ) : activeModule === 'integrations' ? (
        <SettingsModule key="settings-integrations" initialTab="integrations" onNavigateToModule={setActiveModule} />
      ) : (
        <CrmPlaceholderModule
          module={currentModuleMeta}
          onNavigateToDashboard={() => setActiveModule('dashboard')}
        />
      )}
    </CrmLayout>
  );
};

export default CrmApp;
