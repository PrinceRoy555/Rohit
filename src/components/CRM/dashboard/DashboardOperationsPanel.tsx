import React, { useState, useMemo, useEffect } from 'react';
import { CrmLead, CrmModuleId } from '../../../types/crm';
import {
  getStoredProjects,
  getStoredTasks,
  getAllActiveRemindersWithDynamic,
  subscribeCrmStore,
} from '../../../services/crmStorageService';
import { FolderKanban, CheckSquare, Bell, ArrowRight, Clock } from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';

interface DashboardOperationsPanelProps {
  upcomingFollowUps: CrmLead[];
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  refreshKey?: string;
}

export const DashboardOperationsPanel: React.FC<DashboardOperationsPanelProps> = ({
  upcomingFollowUps,
  onNavigateToModule,
  refreshKey,
}) => {
  const [tab, setTab] = useState<'work' | 'reminders'>('work');
  const [storeTick, setStoreTick] = useState(0);

  useEffect(() => {
    const unsub = subscribeCrmStore(() => setStoreTick((t) => t + 1));
    return unsub;
  }, []);

  const activeProjects = useMemo(() => {
    const all = getStoredProjects({ includeDemo: false });
    return all
      .filter((p) => p.status === 'in_progress' || p.status === 'in_review' || p.status === 'planning')
      .slice(0, 3);
  }, [upcomingFollowUps, refreshKey, storeTick]);

  const openTasks = useMemo(() => {
    const all = getStoredTasks({ includeDemo: false });
    return all
      .filter((t) => t.status !== 'completed')
      .slice(0, 3);
  }, [upcomingFollowUps, refreshKey, storeTick]);

  const activeReminders = useMemo(() => {
    return getAllActiveRemindersWithDynamic().slice(0, 4);
  }, [upcomingFollowUps, refreshKey, storeTick]);

  const workCount = activeProjects.length + openTasks.length;
  const alertsCount = activeReminders.length + upcomingFollowUps.length;

  return (
    <CardBox className="p-0 flex flex-col justify-between h-full min-w-0 gap-0 overflow-hidden">
      {/* Header + Tabs */}
      <div className="px-5 py-3.5 border-b border-ld flex items-center justify-between gap-2">
        <div className="flex items-center gap-1 bg-muted/50 p-1 rounded-md border border-ld">
          <button
            type="button"
            onClick={() => setTab('work')}
            className={`px-2.5 py-1 rounded text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'work' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Active Work ({workCount})
          </button>
          <button
            type="button"
            onClick={() => setTab('reminders')}
            className={`px-2.5 py-1 rounded text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              tab === 'reminders' ? 'bg-primary text-white' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Follow-ups ({alertsCount})
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigateToModule(tab === 'work' ? 'projects' : 'reminders')}
          className="text-[12.5px] font-semibold text-primary hover:underline inline-flex items-center gap-1 cursor-pointer shrink-0"
        >
          <span>View all</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Content Rows */}
      <div className="p-3.5 flex-1">
        {tab === 'work' ? (
          workCount === 0 ? (
            <div className="py-6 text-center">
              <FolderKanban className="w-5 h-5 text-[#D5D9E3] dark:text-[#2E3442] mx-auto mb-1.5" />
              <p className="text-[12px] font-medium text-[#4B5366] dark:text-[#9EA7B8]">
                No active production projects or open tasks
              </p>
              <button
                type="button"
                onClick={() => onNavigateToModule('projects')}
                className="mt-2 text-[11.5px] font-medium text-[#5d87ff] dark:text-[#5d87ff] hover:underline cursor-pointer"
              >
                + Launch Project
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#E7E9EF]/80 dark:divide-[#21252F]">
              {activeProjects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigateToModule('projects')}
                  className="w-full py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1A1E26] -mx-1.5 px-1.5 rounded transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <FolderKanban className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff] shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium text-[#0F1218] dark:text-[#F1F3F7] truncate">
                        {p.title}
                      </p>
                      <p className="text-[11px] text-[#70788A] dark:text-[#727B8E] truncate">
                        {p.clientName} · Due {p.deadline || 'TBD'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold text-[#5d87ff] dark:text-[#5d87ff] tabular-nums shrink-0">
                    {p.progress || 0}%
                  </span>
                </button>
              ))}

              {openTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onNavigateToModule('tasks')}
                  className="w-full py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2.5 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1A1E26] -mx-1.5 px-1.5 rounded transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <CheckSquare className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-[12.5px] font-medium text-[#0F1218] dark:text-[#F1F3F7] truncate">
                        {t.title}
                      </p>
                      <p className="text-[11px] text-[#70788A] dark:text-[#727B8E] truncate">
                        {t.projectTitle || t.clientName || 'Task'} · {t.priority || 'medium'}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-[#F4F5F8] dark:bg-[#1D212A] text-[#4B5366] dark:text-[#9EA7B8] capitalize whitespace-nowrap shrink-0">
                    {(t.status || 'to_do').replace('_', ' ')}
                  </span>
                </button>
              ))}
            </div>
          )
        ) : alertsCount === 0 ? (
          <div className="py-6 text-center">
            <Bell className="w-5 h-5 text-[#D5D9E3] dark:text-[#2E3442] mx-auto mb-1.5" />
            <p className="text-[12px] font-medium text-[#4B5366] dark:text-[#9EA7B8]">
              No pending reminders or overdue follow-ups
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E7E9EF]/80 dark:divide-[#21252F]">
            {upcomingFollowUps.slice(0, 3).map((lead) => (
              <button
                key={lead.id}
                type="button"
                onClick={() => onNavigateToModule('leads')}
                className="w-full py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1A1E26] -mx-1.5 px-1.5 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[#0F1218] dark:text-[#F1F3F7] truncate">
                    Follow up: {lead.name}
                  </p>
                  <p className="text-[11px] text-[#70788A] dark:text-[#727B8E] truncate">
                    {lead.service || 'Inquiry'}
                  </p>
                </div>
                <span className="text-[11px] text-amber-600 dark:text-amber-400 inline-flex items-center gap-1 shrink-0 whitespace-nowrap">
                  <Clock className="w-3 h-3" /> Due
                </span>
              </button>
            ))}
            {activeReminders.slice(0, 3).map((rem) => (
              <button
                key={rem.id}
                type="button"
                onClick={() => onNavigateToModule('reminders')}
                className="w-full py-2 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-left hover:bg-[#F7F8FA] dark:hover:bg-[#1A1E26] -mx-1.5 px-1.5 rounded transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-medium text-[#0F1218] dark:text-[#F1F3F7] truncate">
                    {rem.title}
                  </p>
                  <p className="text-[11px] text-[#70788A] dark:text-[#727B8E] truncate">
                    {rem.targetDate}
                  </p>
                </div>
                <span className="text-[10.5px] font-medium px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-700 dark:text-amber-400 capitalize shrink-0">
                  {rem.priority || 'normal'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </CardBox>
  );
};
