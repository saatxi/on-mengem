import React from 'react';
import { Utensils, BookmarkPlus, Users, BarChart3, Bell } from 'lucide-react';
import { cn } from '../utils/cn';

type TabType = 'restaurants' | 'wishlist' | 'group' | 'stats' | 'alerts';

interface Props {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  isPersonal: boolean;
  alertCount: number;
}

const ALL_TABS: { id: TabType; label: string; icon: React.FC<{ className?: string }> }[] = [
  { id: 'restaurants', label: 'Restaurants', icon: Utensils },
  { id: 'wishlist', label: 'Desitjats', icon: BookmarkPlus },
  { id: 'group', label: 'Grup', icon: Users },
  { id: 'stats', label: 'Resum', icon: BarChart3 },
  { id: 'alerts', label: 'Activitat', icon: Bell },
];

export const BottomNav: React.FC<Props> = ({ activeTab, onTabChange, isPersonal, alertCount }) => {
  const tabs = ALL_TABS.filter((t) => {
    if (t.id === 'group' || t.id === 'alerts') return !isPersonal;
    return true;
  });

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 flex sm:hidden bg-surface border-t border-line h-(--bottom-nav-h) pb-[env(safe-area-inset-bottom)]">
      {tabs.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            onClick={() => onTabChange(id)}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'relative flex-1 flex flex-col items-center justify-center gap-1 transition-colors',
              isActive ? 'text-accent' : 'text-stone-500 active:text-stone-700',
            )}
          >
            {/* Marca fina a dalt de la pestanya activa */}
            {isActive && <span aria-hidden="true" className="absolute -top-px h-0.5 w-7 rounded-full bg-accent" />}
            <span className="relative flex items-center justify-center">
              <Icon className="size-5.5" />
              {id === 'alerts' && alertCount > 0 && (
                <span className="absolute -top-1.5 -right-2.5 min-w-4 h-4 rounded-full bg-accent text-on-accent text-[10px] font-semibold ring-2 ring-surface flex items-center justify-center px-1">
                  {alertCount > 9 ? '9+' : alertCount}
                </span>
              )}
            </span>
            <span className={cn('text-[11px]', isActive ? 'font-semibold' : 'font-medium')}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
};
