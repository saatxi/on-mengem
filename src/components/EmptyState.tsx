import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '../utils/cn';
import { EMPTY_STATE } from '../utils/ui';

interface Props {
  title: string;
  /** Icona en un requadre neutre sobre el títol. Sense icona, la targeta és més baixa. */
  icon?: LucideIcon;
  /** 'brand' per als restaurants; 'wish' (violeta) per als desitjats: només acoloreix la icona. */
  tone?: 'brand' | 'wish';
  /** Text explicatiu sota el títol. */
  children?: React.ReactNode;
  /** Botons d'acció. */
  actions?: React.ReactNode;
}

const ICON_TONES = {
  brand: 'text-stone-600',
  wish: 'text-violet-700',
};

// Estat buit d'una llista (sense resultats o encara sense elements)
export const EmptyState: React.FC<Props> = ({ title, icon: Icon, tone = 'brand', children, actions }) => (
  <div className={cn(EMPTY_STATE, !Icon && 'py-12')}>
    {Icon && (
      <div className={cn('size-12 mx-auto mb-4 rounded-tile bg-stone-100 flex items-center justify-center', ICON_TONES[tone])}>
        <Icon className="size-6" />
      </div>
    )}
    <h3 className="text-lg heading text-stone-900">{title}</h3>
    {children && <div className="text-sm text-stone-600 max-w-sm mx-auto text-pretty">{children}</div>}
    {actions && <div className="pt-2 flex flex-wrap justify-center gap-2">{actions}</div>}
  </div>
);
