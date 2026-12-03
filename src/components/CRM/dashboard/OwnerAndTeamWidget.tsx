import React, { useMemo } from 'react';
import { Briefcase, MessageSquare } from 'lucide-react';
import { CrmModuleId } from '../../../types/crm';
import { AdminUserProfile } from '../../../types/crmProfile';
import { getStoredFreelancers } from '../../../services/crmStorageService';
import { CardBox } from '../template-ui/CardBox';
import { CrmAvatar } from '../profile/CrmAvatar';

interface OwnerAndTeamWidgetProps {
  adminProfile: AdminUserProfile;
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  refreshKey?: string;
}

/**
 * Adapted directly from TailwindAdmin React Social / Owner card (MIT License):
 * Displays the authenticated owner photo/profile + real CRM freelancers + Freelancer Hub shortcut.
 */
export const OwnerAndTeamWidget: React.FC<OwnerAndTeamWidgetProps> = ({
  adminProfile,
  onNavigateToModule,
  refreshKey,
}) => {
  const freelancers = useMemo(() => getStoredFreelancers().slice(0, 4), [refreshKey]);
  const currentPeriod = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <CardBox className="p-6 flex flex-col justify-between gap-5 flex-1 h-full">
      <div className="flex items-center gap-4 min-w-0">
        <div className="shrink-0">
          <CrmAvatar
            profile={adminProfile}
            size="lg"
            showPresence={false}
            borderStyle="none"
            className="rounded-md"
          />
        </div>
        <div className="min-w-0">
          <h5 className="card-title text-lg font-semibold leading-tight truncate">
            {adminProfile.displayName || 'Rohit Verma'}
          </h5>
          <p className="text-xs text-muted-foreground mt-1 truncate">
            {adminProfile.roleLabel || 'Agency Owner · Super Admin'}
          </p>
          <p className="text-xs text-muted-foreground/80 mt-0.5 truncate">
            {currentPeriod}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-1">
        {freelancers.length > 0 ? (
          <div className="flex items-center">
            {freelancers.map((fl) => {
              const initials = (fl.name || 'F')
                .trim()
                .split(/\s+/)
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase();
              return (
                <div
                  key={fl.id}
                  title={`${fl.name} · ${fl.specialty || 'Freelancer'}`}
                  className="-ml-2.5 first:ml-0 h-10 w-10 rounded-full border-2 border-card bg-lightprimary text-primary text-xs font-bold flex items-center justify-center shrink-0"
                >
                  {initials}
                </div>
              );
            })}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onNavigateToModule('freelancers')}
            className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary transition-colors cursor-pointer"
          >
            <span className="h-9 w-9 rounded-full bg-lightprimary text-primary flex items-center justify-center shrink-0">
              <Briefcase className="w-4 h-4" />
            </span>
            <span>Add talent in Hub</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => onNavigateToModule('freelancers')}
          title="Open Freelancer Hub"
          aria-label="Open Freelancer Hub"
          className="bg-lightprimary text-primary hover:bg-primary hover:text-white h-10 px-3.5 rounded-md inline-flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer shrink-0"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="hidden sm:inline">Freelancer Hub</span>
        </button>
      </div>
    </CardBox>
  );
};
