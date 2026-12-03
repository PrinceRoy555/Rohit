import React from 'react';
import { CardBox } from '../template-ui/CardBox';

export const CrmLoadingState: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <CardBox key={i} className="p-5 space-y-2.5 h-[104px]">
            <div className="w-24 h-3.5 rounded bg-muted" />
            <div className="w-32 h-6 rounded bg-muted" />
          </CardBox>
        ))}
      </div>

      <CardBox className="h-12 p-0" />

      <CardBox className="p-0 overflow-hidden gap-0">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="px-5 py-3.5 border-b border-ld last:border-b-0 flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3 flex-1">
              <div className="w-8 h-8 rounded-full bg-muted shrink-0" />
              <div className="w-52 h-4 rounded bg-muted" />
            </div>
            <div className="hidden sm:block w-28 h-4 rounded bg-muted" />
            <div className="w-20 h-6 rounded bg-muted" />
          </div>
        ))}
      </CardBox>
    </div>
  );
};
