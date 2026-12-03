import React, { useMemo, useState } from 'react';
import { CalendarCheck2, Search } from 'lucide-react';
import { CrmModuleId, CrmMyDayItem } from '../../../types/crm';
import {
  buildMyDayAgenda,
  dispatchCrmWorkflowIntent,
} from '../../../services/crmBusinessEngine';
import { CardBox } from '../template-ui/CardBox';
import { Badge } from '../template-ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../template-ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../template-ui/table';

interface MyDayPerformanceTableProps {
  onNavigateToModule: (moduleId: CrmModuleId) => void;
  refreshKey?: string;
}

type AgendaTab =
  | 'all'
  | 'followup'
  | 'pending_reply'
  | 'task_due'
  | 'project_deadline'
  | 'payment_due'
  | 'payout_due'
  | 'awaiting_approval';

const formatINR = (n: number) => {
  const val = Math.round(n || 0);
  return val < 0
    ? `-₹${Math.abs(val).toLocaleString('en-IN')}`
    : `₹${val.toLocaleString('en-IN')}`;
};

/**
 * Ported directly from TailwindAdmin React ProuctPerformance.tsx / Top Performers (MIT License),
 * displaying the interactive My Day Owner Priority Queue with inline Search and Priority Filter.
 */
export const MyDayPerformanceTable: React.FC<MyDayPerformanceTableProps> = ({
  onNavigateToModule,
  refreshKey,
}) => {
  const [activeTab, setActiveTab] = useState<AgendaTab>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const agenda = useMemo(() => buildMyDayAgenda(), [refreshKey]);

  const allItems: CrmMyDayItem[] = useMemo(
    () => [
      ...agenda.todaysFollowUps,
      ...agenda.pendingLeadReplies,
      ...agenda.todaysTasks,
      ...agenda.upcomingDeadlines,
      ...agenda.clientPaymentsDue,
      ...agenda.freelancerPayoutsDue,
      ...agenda.projectsAwaitingApproval,
    ],
    [agenda]
  );

  const visibleItems = useMemo(() => {
    let base: CrmMyDayItem[];
    if (activeTab === 'all') base = allItems;
    else if (activeTab === 'followup') base = agenda.todaysFollowUps;
    else if (activeTab === 'pending_reply') base = agenda.pendingLeadReplies;
    else if (activeTab === 'task_due') base = agenda.todaysTasks;
    else if (activeTab === 'project_deadline') base = agenda.upcomingDeadlines;
    else if (activeTab === 'payment_due') base = agenda.clientPaymentsDue;
    else if (activeTab === 'payout_due') base = agenda.freelancerPayoutsDue;
    else base = agenda.projectsAwaitingApproval;

    const q = searchQuery.trim().toLowerCase();
    const filtered = q
      ? base.filter(
          (it) =>
            it.title.toLowerCase().includes(q) ||
            it.subtitle.toLowerCase().includes(q) ||
            it.targetModule.toLowerCase().includes(q)
        )
      : base;

    return filtered.slice(0, 6);
  }, [activeTab, allItems, agenda, searchQuery]);

  const handleOpenItem = (item: CrmMyDayItem) => {
    if (!item.entityId) {
      onNavigateToModule(item.targetModule);
      return;
    }
    dispatchCrmWorkflowIntent({
      targetModule: item.targetModule,
      action: 'open_record',
      projectId: item.targetModule === 'projects' ? item.entityId : undefined,
      taskId: item.targetModule === 'tasks' ? item.entityId : undefined,
      invoiceId: item.targetModule === 'invoices' ? item.entityId : undefined,
      leadId: item.targetModule === 'leads' ? item.entityId : undefined,
      freelancerId: item.targetModule === 'freelancers' ? item.entityId : undefined,
      clientId: item.targetModule === 'clients' ? item.entityId : undefined,
    });
    onNavigateToModule(item.targetModule);
  };

  const getPriorityBadge = (priority: CrmMyDayItem['priority'], overdue?: boolean) => {
    if (overdue || priority === 'urgent') return { variant: 'lightError' as const, label: 'High' };
    if (priority === 'high') return { variant: 'lightWarning' as const, label: 'Medium' };
    if (priority === 'medium') return { variant: 'lightPrimary' as const, label: 'Normal' };
    return { variant: 'lightSuccess' as const, label: 'Low' };
  };

  return (
    <CardBox className="p-6 h-full flex flex-col gap-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h5 className="card-title text-lg font-semibold">My Day &amp; Deliverables</h5>
          <p className="text-sm text-muted-foreground mt-0.5">
            Priority follow-ups, deadlines &amp; pending dues
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="relative">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search items..."
              aria-label="Search priority deliverables"
              className="h-9 w-[170px] sm:w-[190px] pl-9 pr-3 rounded-lg border border-border bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:border-primary transition-colors"
            />
          </div>

          <Select value={activeTab} onValueChange={(v) => setActiveTab(v as AgendaTab)}>
            <SelectTrigger className="w-[165px] h-9 rounded-lg border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priorities ({allItems.length})</SelectItem>
              <SelectItem value="followup">Follow-ups ({agenda.todaysFollowUps.length})</SelectItem>
              <SelectItem value="pending_reply">Lead Replies ({agenda.pendingLeadReplies.length})</SelectItem>
              <SelectItem value="task_due">Today&apos;s Tasks ({agenda.todaysTasks.length})</SelectItem>
              <SelectItem value="project_deadline">Deadlines ({agenda.upcomingDeadlines.length})</SelectItem>
              <SelectItem value="payment_due">Client Dues ({agenda.clientPaymentsDue.length})</SelectItem>
              <SelectItem value="payout_due">Payouts ({agenda.freelancerPayoutsDue.length})</SelectItem>
              <SelectItem value="awaiting_approval">Approvals ({agenda.projectsAwaitingApproval.length})</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <div className="flex-1 py-10 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-full bg-lightsuccess text-successemphasis flex items-center justify-center mb-2">
            <CalendarCheck2 className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-foreground">All caught up in this queue</p>
          <p className="text-xs text-muted-foreground mt-1 max-w-sm">
            Overdue client follow-ups, due tasks, pending invoices, and freelancer payouts will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-b border-border hover:bg-transparent">
                <TableHead className="w-10">#</TableHead>
                <TableHead>Assigned / Account</TableHead>
                <TableHead>Project / Action</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead className="text-right">Budget / Value</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleItems.map((item, idx) => {
                const badge = getPriorityBadge(item.priority, item.overdue);
                return (
                  <TableRow
                    key={item.id}
                    onClick={() => handleOpenItem(item)}
                    className="cursor-pointer border-b border-border/70 last:border-b-0"
                  >
                    <TableCell className="font-medium text-foreground tabular-nums">
                      {idx + 1}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-foreground text-sm line-clamp-1">
                        {item.title}
                      </div>
                      <div className="text-xs text-muted-foreground capitalize">
                        {item.targetModule.replace('-', ' ')}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground max-w-[220px]">
                      <span className="line-clamp-1">{item.subtitle}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={badge.variant} className="rounded-full px-3 py-0.5 text-xs font-medium">
                        {badge.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right font-semibold text-foreground tabular-nums">
                      {typeof item.amount === 'number' && item.amount > 0
                        ? formatINR(item.amount)
                        : 'Open'}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </CardBox>
  );
};
