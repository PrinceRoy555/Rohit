import React from 'react';
import { Card } from './card';

interface CardBoxProps {
  children?: React.ReactNode;
  className?: string;
}

/**
 * Ported directly from TailwindAdmin React (src/components/shared/CardBox.tsx, MIT License).
 */
export const CardBox: React.FC<CardBoxProps> = ({ children, className = '' }) => {
  return (
    <Card className={`card no-inset no-ring ${className} shadow-none border border-ld rounded-lg w-full`}>
      {children}
    </Card>
  );
};

export default CardBox;
