import React from 'react';
import { cn } from '../utils/cn';
import { CARD } from '../utils/ui';

interface Props {
  count?: number;
  className: string;
}

// Targetes buides mentre arriben les dades, amb la forma de les de debò: la graella no salta quan es carreguen
export const CardSkeletons: React.FC<Props> = ({ count = 6, className }) => (
  <div className={className} aria-busy="true" aria-label="Carregant">
    {Array.from({ length: count }, (_, i) => (
      <div key={i} className={cn(CARD, 'p-4 flex flex-col gap-2.5 shimmer')}>
        <div className="space-y-2 pt-0.5">
          <div className="h-4 w-2/3 rounded-full bg-stone-100" />
          <div className="h-3 w-1/3 rounded-full bg-stone-100" />
        </div>
        <div className="h-5 w-24 rounded-soft bg-stone-100" />
        <div className="pt-3 border-t border-line flex items-center justify-between">
          <div className="h-3 w-1/2 rounded-full bg-stone-100" />
          <div className="h-8 w-20 rounded-control bg-stone-100" />
        </div>
      </div>
    ))}
  </div>
);
