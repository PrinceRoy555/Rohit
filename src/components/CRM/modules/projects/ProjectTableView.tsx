import React from 'react';
import { CrmProject, CrmProjectStatus } from '../../../../types/crm';
import { ProjectStatusBadge, ProjectPriorityBadge } from './ProjectStatusBadge';
import { updateProjectStatusWithCloud, getStoredFreelancers } from '../../../../services/crmStorageService';
import {
  FolderKanban,
  Building,
  Calendar,
  ChevronRight,
  Edit,
  ExternalLink,
  Users
} from 'lucide-react';

interface ProjectTableViewProps {
  projects: CrmProject[];
  onSelectProject: (project: CrmProject) => void;
  onEditProject?: (project: CrmProject) => void;
  onRefresh?: () => void;
}

export const ProjectTableView: React.FC<ProjectTableViewProps> = ({
  projects,
  onSelectProject,
  onEditProject,
  onRefresh
}) => {
  const allFreelancers = getStoredFreelancers();

  const handleQuickStatus = async (
    projectId: string,
    _current: CrmProject,
    newStatus: CrmProjectStatus,
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    e.stopPropagation();
    const res = await updateProjectStatusWithCloud(projectId, newStatus);
    if (!res.success) {
      alert(res.error || 'Failed to update project status.');
    }
    if (onRefresh) onRefresh();
  };

  return (
    <div className="overflow-x-auto rounded-lg border border-[#E7E9EF] dark:border-[#21252F] bg-white dark:bg-[#1c2536]">
      <table className="w-full text-left border-collapse text-xs">
        {/* Table Header */}
        <thead>
          <tr className="border-b border-[#E7E9EF] dark:border-[#21252F] bg-[#F7F8FA] dark:bg-[#1c2536] text-[10.5px] text-[#70788A] dark:text-[#727B8E] uppercase tracking-[0.06em] font-semibold">
            <th className="py-2.5 px-3.5">Project & Service</th>
            <th className="py-2.5 px-3.5">Client</th>
            <th className="py-2.5 px-3.5">Status & Priority</th>
            <th className="py-2.5 px-3.5">Progress</th>
            <th className="py-2.5 px-3.5">Deadline</th>
            <th className="py-2.5 px-3.5">Team</th>
            <th className="py-2.5 px-3.5">Budget & Balance</th>
            <th className="py-2.5 px-3.5 text-right">Actions</th>
          </tr>
        </thead>

        {/* Table Body */}
        <tbody className="divide-y divide-slate-100 dark:divide-[#232732]">
          {projects.map((p) => {
            const pending = p.pendingBalance ?? Math.max(0, (p.budget || 0) - (p.amountPaid || 0));
            const now = new Date().getTime();
            const deadlineTime = p.deadline ? new Date(p.deadline).getTime() : now;
            const daysLeft = Math.ceil((deadlineTime - now) / (1000 * 60 * 60 * 24));

            const assignedFreelancers = allFreelancers.filter((f) =>
              (p.assignedFreelancerIds || []).includes(f.id)
            );

            return (
              <tr
                key={p.id}
                onClick={() => onSelectProject(p)}
                className="hover:bg-[#F7F8FA] dark:hover:bg-[#1A1E26] transition-colors cursor-pointer group"
              >
                {/* 1. Project Title & Service */}
                <td className="py-2.5 px-3.5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#5d87ff] dark:bg-[#5d87ff] text-white font-semibold flex items-center justify-center shrink-0 text-sm">
                      <FolderKanban className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-[#5d87ff] dark:group-hover:text-[#5d87ff] transition-colors">
                        {p.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {p.serviceCategory}
                      </p>
                    </div>
                  </div>
                </td>

                {/* 2. Client */}
                <td className="py-2.5 px-3.5">
                  <div className="flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                    <Building className="w-3.5 h-3.5 text-slate-400" />
                    <span>{p.clientName}</span>
                  </div>
                </td>

                {/* 3. Status & Priority */}
                <td className="py-2.5 px-3.5" onClick={(e) => e.stopPropagation()}>
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <ProjectStatusBadge status={p.status} />
                      <select
                        value={p.status}
                        onChange={(e) => handleQuickStatus(p.id, p, e.target.value as CrmProjectStatus, e)}
                        className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-transparent border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:border-slate-400 focus:outline-none"
                      >
                        <option value="planning">Planning</option>
                        <option value="in_progress">In Progress</option>
                        <option value="in_review">In Review</option>
                        <option value="completed">Completed</option>
                        <option value="on_hold">On Hold</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </div>
                    <div>
                      <ProjectPriorityBadge priority={p.priority} />
                    </div>
                  </div>
                </td>

                {/* 4. Progress Bar */}
                <td className="py-2.5 px-3.5 min-w-[130px]">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-slate-700 dark:text-slate-300">
                        {p.progress || 0}%
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {(p.milestones || []).filter((m) => m.completed).length}/{(p.milestones || []).length} done
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          p.progress === 100
                            ? 'bg-emerald-500'
                            : (p.progress || 0) > 50
                            ? 'bg-[#5d87ff] dark:bg-[#5d87ff]'
                            : 'bg-amber-500'
                        }`}
                        style={{ width: `${p.progress || 0}%` }}
                      />
                    </div>
                  </div>
                </td>

                {/* 5. Deadline */}
                <td className="py-2.5 px-3.5 whitespace-nowrap tabular-nums">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-medium text-slate-900 dark:text-white flex items-center gap-1 whitespace-nowrap">
                      <Calendar className="w-3 h-3 text-slate-400 shrink-0" />
                      <span>{p.deadline || 'No Date'}</span>
                    </span>
                    {p.status !== 'completed' && p.deadline && (
                      <span className={`text-[10px] font-semibold ${
                        daysLeft < 0 ? 'text-red-500' : daysLeft <= 3 ? 'text-amber-500' : 'text-slate-400'
                      }`}>
                        {daysLeft < 0 ? `${Math.abs(daysLeft)}d overdue` : `${daysLeft}d left`}
                      </span>
                    )}
                  </div>
                </td>

                {/* 6. Team Avatars */}
                <td className="py-2.5 px-3.5">
                  {assignedFreelancers.length === 0 ? (
                    <span className="text-slate-400 italic text-[11px]">Unassigned</span>
                  ) : (
                    <div className="flex items-center -space-x-1.5">
                      {assignedFreelancers.slice(0, 3).map((f) => (
                        <div
                          key={f.id}
                          className="w-6 h-6 rounded-full bg-[#5d87ff] dark:bg-[#5d87ff] text-white font-bold text-[10px] flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm"
                          title={`${f.name} (${f.specialty})`}
                        >
                          {f.name.charAt(0)}
                        </div>
                      ))}
                      {assignedFreelancers.length > 3 && (
                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 font-bold text-[10px] flex items-center justify-center border-2 border-white dark:border-slate-900 shadow-sm">
                          +{assignedFreelancers.length - 3}
                        </div>
                      )}
                    </div>
                  )}
                </td>

                {/* 7. Budget & Balance */}
                <td className="py-2.5 px-3.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="font-bold text-slate-900 dark:text-white">
                      ₹{(p.budget || 0).toLocaleString('en-IN')}
                    </span>
                    <span className={`text-[10px] font-semibold ${
                      pending > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600'
                    }`}>
                      {pending > 0 ? `₹${pending.toLocaleString('en-IN')} Due` : 'Fully Paid'}
                    </span>
                  </div>
                </td>

                {/* 8. Actions */}
                <td className="py-2.5 px-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                  <div className="flex items-center justify-end gap-1.5">
                    {onEditProject && (
                      <button
                        onClick={() => onEditProject(p)}
                        className="p-1.5 text-slate-400 hover:text-[#5d87ff] dark:text-[#5d87ff] dark:hover:text-[#5d87ff] dark:text-[#5d87ff] hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                        title="Edit Project"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      onClick={() => onSelectProject(p)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
