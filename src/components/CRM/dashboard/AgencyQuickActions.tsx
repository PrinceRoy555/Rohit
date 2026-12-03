import React from 'react';
import { CrmModuleId } from '../../../types/crm';
import {
  UserPlus,
  FileSpreadsheet,
  Receipt,
  FolderPlus,
  CheckSquare,
  Sparkles,
} from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';

interface AgencyQuickActionsProps {
  onNavigateToModule: (moduleId: CrmModuleId) => void;
}

const ACTIONS = [
  { label: 'New Lead', target: 'leads' as CrmModuleId, icon: UserPlus, primary: true },
  { label: 'Quotation', target: 'quotations' as CrmModuleId, icon: FileSpreadsheet },
  { label: 'Invoice', target: 'invoices' as CrmModuleId, icon: Receipt },
  { label: 'Project', target: 'projects' as CrmModuleId, icon: FolderPlus },
  { label: 'Add Task', target: 'tasks' as CrmModuleId, icon: CheckSquare },
  { label: 'AI Draft', target: 'ai-assistant' as CrmModuleId, icon: Sparkles },
];

export const AgencyQuickActions: React.FC<AgencyQuickActionsProps> = ({
  onNavigateToModule,
}) => {
  return (
    <CardBox className="p-5">
      <div className="text-[12px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
        Quick Workflows
      </div>
      <div className="grid grid-cols-3 gap-2">
        {ACTIONS.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => onNavigateToModule(item.target)}
              className={`h-9 px-2.5 rounded-md border text-[12.5px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer truncate ${
                item.primary
                  ? 'bg-primary hover:bg-primaryemphasis border-transparent text-white'
                  : 'bg-muted/40 hover:bg-lightprimary hover:text-primary border-ld text-foreground'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>
    </CardBox>
  );
};
