import React, { ReactNode } from 'react';
import { LucideIcon, Inbox } from 'lucide-react';
import { CardBox } from '../template-ui/CardBox';

interface CrmEmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}

export const CrmEmptyState: React.FC<CrmEmptyStateProps> = ({
  icon: Icon = Inbox,
  title,
  description,
  action,
}) => {
  return (
    <CardBox className="border-dashed px-5 py-7 min-h-[168px] text-center flex flex-col items-center justify-center my-1.5 gap-2">
      <div className="w-11 h-11 rounded-full bg-lightprimary text-primary flex items-center justify-center mb-1">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-[16px] font-semibold text-foreground">{title}</h3>
      <p className="text-[13px] text-muted-foreground max-w-md leading-snug mb-2">
        {description}
      </p>
      {action && <div>{action}</div>}
    </CardBox>
  );
};
