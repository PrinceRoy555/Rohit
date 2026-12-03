import React, { useState, useEffect, useMemo } from 'react';
import {
  Bell,
  CheckCircle2,
  Clock,
  AlertCircle,
  Calendar,
  Filter,
  Plus,
  Trash2,
  RefreshCw,
  MoreVertical,
  Flame,
  ChevronRight,
  ShieldCheck,
  Receipt,
  User,
  FolderKanban,
  CheckSquare,
  Sparkles,
  Info,
  X,
  FastForward,
  CornerDownRight
} from 'lucide-react';
import { CrmReminder } from '../../../../types/crm';
import {
  getAllActiveRemindersWithDynamic,
  toggleReminderCompleted,
  toggleReminderCompletedWithCloud,
  deleteStoredReminder,
  deleteReminderWithCloud,
  snoozeReminder,
  saveStoredReminder,
  saveReminderWithCloud,
  initCrmStorage,
  subscribeCrmStore
} from '../../../../services/crmStorageService';
import { CrmPageHeader } from '../../shared/CrmPageHeader';
import { CrmMetricStrip } from '../../shared/CrmMetricStrip';

interface RemindersModuleProps {
  onNavigateToModule?: (moduleId: any) => void;
}

export const RemindersModule: React.FC<RemindersModuleProps> = ({ onNavigateToModule }) => {
  const [reminders, setReminders] = useState<CrmReminder[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Filters
  const [selectedType, setSelectedType] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'pending' | 'completed' | 'all'>('pending');

  // Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<CrmReminder['type']>('lead_followup');
  const [newTargetDate, setNewTargetDate] = useState(new Date().toISOString().split('T')[0]);
  const [newPriority, setNewPriority] = useState<CrmReminder['priority']>('high');
  const [newNotes, setNewNotes] = useState('');

  const loadReminders = async () => {
    try {
      await initCrmStorage();
      setReminders(getAllActiveRemindersWithDynamic());
    } catch (err) {
      console.error('Error loading reminders:', err);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadReminders();

    const unsubscribe = subscribeCrmStore(() => {
      setReminders(getAllActiveRemindersWithDynamic());
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await loadReminders();
  };

  // KPIs
  const todayStr = new Date().toISOString().split('T')[0];
  const kpis = useMemo(() => {
    const overdue = reminders.filter((r) => !r.isCompleted && r.targetDate < todayStr).length;
    const dueToday = reminders.filter((r) => !r.isCompleted && r.targetDate === todayStr).length;
    const upcoming = reminders.filter((r) => !r.isCompleted && r.targetDate > todayStr).length;
    const completed = reminders.filter((r) => r.isCompleted).length;

    return { overdue, dueToday, upcoming, completed };
  }, [reminders, todayStr]);

  // Filtered List
  const filteredReminders = useMemo(() => {
    let result = [...reminders];

    if (statusFilter === 'pending') {
      result = result.filter((r) => !r.isCompleted);
    } else if (statusFilter === 'completed') {
      result = result.filter((r) => r.isCompleted);
    }

    if (selectedType !== 'all') {
      result = result.filter((r) => r.type === selectedType);
    }

    if (selectedPriority !== 'all') {
      result = result.filter((r) => r.priority === selectedPriority);
    }

    return result;
  }, [reminders, statusFilter, selectedType, selectedPriority]);

  // Actions
  const handleToggle = async (id: string) => {
    const res = await toggleReminderCompletedWithCloud(id);
    if (!res.success) {
      alert(res.error || 'Failed to update reminder status in cloud.');
    }
    handleRefresh();
  };

  const handleSnooze = (id: string, days: number) => {
    snoozeReminder(id, days);
    handleRefresh();
  };

  const handleDelete = async (id: string) => {
    const res = await deleteReminderWithCloud(id);
    if (!res.success) {
      alert(res.error || 'Failed to delete reminder.');
      return;
    }
    handleRefresh();
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const res = await saveReminderWithCloud({
      title: newTitle.trim(),
      type: newType,
      targetDate: newTargetDate,
      priority: newPriority,
      notes: newNotes.trim() || undefined
    });

    if (!res.success) {
      alert(res.error || 'Failed to create reminder.');
      return;
    }

    setNewTitle('');
    setNewNotes('');
    setIsAddModalOpen(false);
    handleRefresh();
  };

  const getTypeIcon = (type: CrmReminder['type']) => {
    switch (type) {
      case 'invoice_due':
        return <Receipt className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />;
      case 'lead_followup':
        return <User className="w-3.5 h-3.5 text-blue-500" />;
      case 'project_deadline':
        return <FolderKanban className="w-3.5 h-3.5 text-[#5d87ff] dark:text-[#5d87ff]" />;
      case 'freelancer_task':
        return <CheckSquare className="w-3.5 h-3.5 text-emerald-500" />;
      default:
        return <Bell className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* 1. Header */}
      <CrmPageHeader
        title="Reminders & Notifications"
        subtitle="Automated agenda, overdue invoice payment alerts, project deadlines, and client follow-ups"
        icon={Bell}
        actions={
          <div className="flex items-center gap-2.5">
            <button
              onClick={handleRefresh}
              className={`p-2.5 rounded-xl border border-[#dfe5ef] dark:border-[#232732] bg-white dark:bg-[#1c2536] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer ${
                isRefreshing ? 'animate-spin text-[#5d87ff] dark:text-[#5d87ff]' : ''
              }`}
              title="Refresh Agenda"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-[#5d87ff] hover:bg-[#012CA3] dark:bg-[#5d87ff] dark:hover:bg-[#1D5AE0] text-white text-xs font-bold shadow-md flex items-center gap-2 transition-all cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Create Reminder</span>
            </button>
          </div>
        }
      />

      {/* 2. Consolidated Alert Strip */}
      <CrmMetricStrip
        items={[
          { label: 'Overdue & Critical', value: kpis.overdue, accent: kpis.overdue > 0 ? 'rose' : 'default', icon: AlertCircle },
          { label: 'Due Today', value: kpis.dueToday, accent: kpis.dueToday > 0 ? 'amber' : 'default', icon: Calendar },
          { label: 'Upcoming (7d)', value: kpis.upcoming, accent: 'blue', icon: Clock },
          { label: 'Completed', value: kpis.completed, accent: 'emerald', icon: CheckCircle2 },
        ]}
      />

      {/* 3. Toolbar: Filter by Category, Priority & Status */}
      <div className="px-3 py-2 rounded-lg bg-[#F7F8FA] dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] flex items-center justify-between flex-wrap gap-2.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Status Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-semibold">
            <button
              onClick={() => setStatusFilter('pending')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'pending'
                  ? 'bg-white dark:bg-[#1c2536] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Active Agenda ({kpis.overdue + kpis.dueToday + kpis.upcoming})
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'completed'
                  ? 'bg-white dark:bg-[#1c2536] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              Completed ({kpis.completed})
            </button>
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                statusFilter === 'all'
                  ? 'bg-white dark:bg-[#1c2536] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              All Items
            </button>
          </div>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 cursor-pointer"
          >
            <option value="all">All Categories</option>
            <option value="lead_followup">Lead Follow-ups</option>
            <option value="quotation_followup">Quotation Follow-ups</option>
            <option value="invoice_due">Client Payments Due</option>
            <option value="project_deadline">Project Deadlines</option>
            <option value="freelancer_task">Freelancer Tasks Due</option>
            <option value="client_approval">Client Approvals</option>
            <option value="domain_renewal">Domain Renewals</option>
            <option value="subscription_renewal">Subscription Renewals</option>
            <option value="recurring_project">Recurring Projects</option>
            <option value="meeting">Meetings & Calls</option>
            <option value="general">General Reminders</option>
          </select>

          {/* Priority Filter */}
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 cursor-pointer"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>

        <div className="text-xs text-slate-400">
          Showing {filteredReminders.length} items
        </div>
      </div>

      {/* 5. Reminders List View */}
      {filteredReminders.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-white dark:bg-[#1c2536] border border-[#E7E9EF] dark:border-[#21252F] text-slate-500">
          <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
            All Clear! No Pending Reminders
          </h4>
          <p className="text-xs text-slate-400 mt-1">
            You are fully caught up with follow-ups, invoices, and deadlines.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReminders.map((rem) => {
            const isOverdue = !rem.isCompleted && rem.targetDate < todayStr;
            const isToday = !rem.isCompleted && rem.targetDate === todayStr;

            return (
              <div
                key={rem.id}
                className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                  rem.isCompleted
                    ? 'bg-slate-50/60 dark:bg-slate-800/20 border-slate-200/60 dark:border-slate-800 opacity-60'
                    : isOverdue
                    ? 'bg-rose-50/20 dark:bg-rose-950/10 border-rose-200 dark:border-rose-900/50 shadow-xs'
                    : isToday
                    ? 'bg-amber-50/20 dark:bg-amber-950/10 border-amber-200 dark:border-amber-900/50 shadow-xs'
                    : 'bg-white dark:bg-[#1c2536] border-[#dfe5ef] dark:border-[#232732] shadow-xs'
                }`}
              >
                {/* Checkbox & Content */}
                <div className="flex items-start gap-3 flex-1">
                  <button
                    onClick={() => handleToggle(rem.id)}
                    className={`p-1.5 rounded-xl border mt-0.5 transition-all ${
                      rem.isCompleted
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'border-slate-300 dark:border-slate-600 text-transparent hover:border-emerald-500 hover:text-emerald-500'
                    }`}
                    title={rem.isCompleted ? 'Mark Pending' : 'Mark Completed'}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="p-1 rounded-md bg-slate-100 dark:bg-slate-800">
                        {getTypeIcon(rem.type)}
                      </span>
                      <h4
                        className={`text-xs font-bold ${
                          rem.isCompleted
                            ? 'line-through text-slate-400'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {rem.title}
                      </h4>

                      {/* Priority Tag */}
                      <span
                        className={`text-[10px] font-bold px-2 py-0.2 rounded-full uppercase ${
                          rem.priority === 'urgent'
                            ? 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                            : rem.priority === 'high'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {rem.priority}
                      </span>

                      {rem.isDynamic && (
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#5d87ff]/8 dark:bg-[#5d87ff]/14 text-[#5d87ff] dark:text-[#5d87ff] border border-[#5d87ff]/20 dark:border-[#5d87ff]/30 font-mono">
                          Auto-Synced
                        </span>
                      )}
                    </div>

                    {rem.subtitle && (
                      <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        {rem.subtitle}
                      </div>
                    )}

                    {rem.notes && (
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                        {rem.notes}
                      </p>
                    )}

                    <div className="flex items-center gap-3 text-[10px] text-slate-400 pt-1">
                      <span
                        className={`flex items-center gap-1 font-semibold ${
                          isOverdue
                            ? 'text-rose-600 dark:text-rose-400'
                            : isToday
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500'
                        }`}
                      >
                        <Calendar className="w-3 h-3" />
                        <span>
                          {isOverdue ? 'Overdue: ' : isToday ? 'Due Today: ' : 'Target: '}
                          {new Date(rem.targetDate).toLocaleDateString('en-IN', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </span>
                      </span>

                      {rem.snoozedUntil && (
                        <span className="text-amber-500 flex items-center gap-0.5">
                          <FastForward className="w-2.5 h-2.5" />
                          <span>Snoozed until {rem.snoozedUntil}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Snooze & Actions */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {!rem.isCompleted && (
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleSnooze(rem.id, 1)}
                        className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Snooze 1 Day"
                      >
                        +1 Day
                      </button>
                      <button
                        onClick={() => handleSnooze(rem.id, 3)}
                        className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Snooze 3 Days"
                      >
                        +3 Days
                      </button>
                      <button
                        onClick={() => handleSnooze(rem.id, 7)}
                        className="px-2 py-1 rounded-lg text-[10px] font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Snooze 7 Days"
                      >
                        +7 Days
                      </button>
                    </div>
                  )}

                  {!rem.isDynamic && (
                    <button
                      onClick={() => handleDelete(rem.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                      title="Delete Reminder"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 6. Add Custom Reminder Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
          <div className="relative w-full max-w-lg bg-white dark:bg-[#1c2536] rounded-xl shadow-2xl border border-[#dfe5ef] dark:border-[#232732] overflow-hidden">
            <div className="px-6 py-4 border-b border-[#dfe5ef] dark:border-[#232732] flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-[#5d87ff]/8 dark:bg-[#5d87ff]/14 text-[#5d87ff] dark:text-[#5d87ff] border border-[#5d87ff]/20 dark:border-[#5d87ff]/30">
                  <Bell className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Create Studio Reminder
                </h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Reminder Title / Action <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Call Rajesh on Instagram Brand Reel quotation"
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  >
                    <option value="lead_followup">Lead Follow-up</option>
                    <option value="quotation_followup">Quotation Follow-up</option>
                    <option value="invoice_due">Client Payment / Invoice Due</option>
                    <option value="project_deadline">Project Delivery / Milestone</option>
                    <option value="freelancer_task">Freelancer Payout / Task</option>
                    <option value="client_approval">Client Approval Pending</option>
                    <option value="domain_renewal">Domain Renewal</option>
                    <option value="subscription_renewal">Software / Hosting Renewal</option>
                    <option value="recurring_project">Recurring Project</option>
                    <option value="meeting">Scheduled Call / Meeting</option>
                    <option value="general">General Studio Agenda</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Target Date
                  </label>
                  <input
                    type="date"
                    required
                    value={newTargetDate}
                    onChange={(e) => setNewTargetDate(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Priority
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['urgent', 'high', 'medium', 'low'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setNewPriority(p)}
                      className={`py-1.5 text-[11px] font-bold rounded-xl border uppercase transition-all ${
                        newPriority === p
                          ? 'bg-[#5d87ff] dark:bg-[#5d87ff] text-white border-[#5d87ff] dark:border-[#5d87ff] shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Remarks / Context
                </label>
                <textarea
                  rows={2}
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Additional reference numbers, links or phone details..."
                  className="w-full px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#5d87ff]/25 dark:focus:ring-[#5d87ff]/30 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold rounded-xl bg-[#5d87ff] dark:bg-[#5d87ff] hover:bg-[#012CA3] dark:hover:bg-[#1D5AE0] text-white shadow-md"
                >
                  Save Reminder
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
