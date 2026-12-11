import React, { useEffect, useRef, useState } from 'react';
import { Utensils, ChevronDown, Plus, UserPlus, Check, Home } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PWAInstallButton } from './PWAInstallButton';
import { UpdateButton } from './UpdateButton';
import { usePresence } from '../hooks/usePresence';
import { cn } from '../utils/cn';

interface Props {
  onOpenCreateGroup: () => void;
  onOpenJoinGroup: () => void;
  onOpenProfile: () => void;
}

export const Navbar: React.FC<Props> = ({ onOpenCreateGroup, onOpenJoinGroup, onOpenProfile }) => {
  const { userProfile, activeGroup, userGroups, setActiveGroupId, authUser } = useAuth();
  const [showGroupMenu, setShowGroupMenu] = useState(false);
  const menusRef = useRef<HTMLDivElement>(null);
  const groupMenu = usePresence(showGroupMenu);

  // El desplegable es tanca en clicar fora o amb Escape
  useEffect(() => {
    if (!showGroupMenu) return;
    const closeMenus = () => setShowGroupMenu(false);
    const handlePointerDown = (e: PointerEvent) => {
      if (!(e.target instanceof Node) || !menusRef.current?.contains(e.target)) closeMenus();
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenus();
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [showGroupMenu]);

  return (
    <header className="sticky top-0 z-40 pt-[env(safe-area-inset-top)] bg-surface/95 backdrop-blur-sm border-b border-line">
      <div ref={menusRef} className="max-w-6xl mx-auto px-4 h-15 flex items-center justify-between gap-2">
        {/* Logo and Group Selector */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex items-center gap-2 flex-shrink-0">
            <div className="size-7.5 rounded-inner bg-accent flex items-center justify-center text-on-accent">
              <Utensils className="w-4 h-4" />
            </div>
            <span className="heading text-[17px] text-stone-900 hidden sm:inline">On mengem?</span>
          </div>

          {/* Group Switcher */}
          <div className="relative min-w-0">
            <button
              onClick={() => setShowGroupMenu(!showGroupMenu)}
              className="flex items-center gap-1.5 h-10 pl-3 pr-2.5 max-w-full rounded-control ring-thin ring-line hover:bg-stone-100 text-stone-900 text-sm font-medium transition-[background-color,transform] active:scale-[0.98]"
            >
              <span className="w-2 h-2 flex-shrink-0 rounded-full bg-emerald-600" />
              <span className="min-w-0 max-w-[130px] sm:max-w-[180px] truncate">{activeGroup?.name || 'El meu espai'}</span>
              <ChevronDown className="w-3.5 h-3.5 flex-shrink-0 text-stone-500" />
            </button>

            {groupMenu.mounted && (
              <div
                onAnimationEnd={groupMenu.onAnimationEnd}
                className={cn(
                  'absolute left-0 mt-2 w-72 rounded-card bg-surface shadow-popover ring-thin ring-line p-1.5 z-50 text-sm origin-top-left',
                  groupMenu.closing ? 'animate-scale-out pointer-events-none' : 'animate-scale-in',
                )}
              >
                <button
                  onClick={() => {
                    setActiveGroupId(null);
                    setShowGroupMenu(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-inner text-left transition-colors ${
                    !activeGroup ? 'bg-stone-100 text-stone-900 font-medium' : 'text-stone-700 hover:bg-stone-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <Home className="w-3.5 h-3.5" /> El meu espai
                    </div>
                    <div className="text-xs text-stone-500">Privat, només el veus tu</div>
                  </div>
                  {!activeGroup && <Check className="w-4 h-4 text-accent flex-shrink-0" />}
                </button>

                <div className="px-3 pt-3 pb-1 text-xs font-semibold text-stone-500">Els teus grups ({userGroups.length})</div>

                <div className="max-h-48 overflow-y-auto">
                  {userGroups.map((group) => {
                    const isActive = group.id === activeGroup?.id;
                    return (
                      <button
                        key={group.id}
                        onClick={() => {
                          setActiveGroupId(group.id);
                          setShowGroupMenu(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-inner text-left transition-colors ${
                          isActive ? 'bg-stone-100 text-stone-900 font-medium' : 'text-stone-700 hover:bg-stone-100'
                        }`}
                      >
                        <div className="truncate">
                          <div>{group.name}</div>
                          <div className="text-xs text-stone-500 font-mono">
                            Codi: {group.code} • {group.memberUids?.length || 1} membres
                          </div>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-accent flex-shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                <div className="border-t border-line mt-1 pt-1 space-y-0.5">
                  <button
                    onClick={() => {
                      setShowGroupMenu(false);
                      onOpenCreateGroup();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-inner text-accent hover:bg-accent-soft font-medium transition-colors text-left"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Crear un nou grup</span>
                  </button>
                  <button
                    onClick={() => {
                      setShowGroupMenu(false);
                      onOpenJoinGroup();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 rounded-inner text-stone-700 hover:bg-stone-100 font-medium transition-colors text-left"
                  >
                    <UserPlus className="w-4 h-4 text-stone-500" />
                    <span>Unir-se amb codi</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right side controls */}
        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          {/* Versió nova disponible */}
          <UpdateButton />

          {/* PWA Install Button */}
          <PWAInstallButton />

          {/* User Profile Button */}
          <button
            onClick={onOpenProfile}
            className="flex items-center gap-2 p-1 sm:pl-1 sm:pr-3 rounded-full ring-thin ring-line hover:bg-stone-100 text-stone-800 text-sm font-medium transition-[background-color,transform] active:scale-[0.98]"
            title="El teu perfil"
            aria-label="El teu perfil"
          >
            {authUser?.photoURL ? (
              <img src={authUser.photoURL} referrerPolicy="no-referrer" alt="Avatar" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <span className="size-8 flex items-center justify-center text-base">{userProfile?.avatar || '🍕'}</span>
            )}
            <span className="hidden sm:inline max-w-[120px] truncate">{userProfile?.nickname || 'Perfil'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
