import React from 'react';
import { useSlidingIndicator } from '../hooks/useSlidingIndicator';

interface Props {
  /** Pestanya activa: quan canvia, el subratllat llisca fins al TabButton marcat com a actiu. */
  activeTab: string;
  children: React.ReactNode;
}

// Barra de pestanyes d'escriptori (al mòbil hi ha el BottomNav)
export const TabBar: React.FC<Props> = ({ activeTab, children }) => {
  const { containerRef, indicatorStyle } = useSlidingIndicator(activeTab);

  return (
    <div
      ref={containerRef}
      className="relative hidden sm:flex items-center gap-6 mb-6 max-w-full overflow-x-auto scrollbar-none border-b border-line"
    >
      {/* Subratllat de la pestanya activa: ocupa la seva caixa i només en pinta la vora inferior */}
      <span
        aria-hidden="true"
        style={indicatorStyle}
        className="absolute top-0 left-0 border-b-2 border-accent pointer-events-none transition-[transform,width,height] duration-300 ease-out-soft"
      />
      {children}
    </div>
  );
};
