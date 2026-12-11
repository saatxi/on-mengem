import React, { useMemo, useState } from 'react';
import { ChevronRight, Sparkles } from 'lucide-react';
import { Restaurant, WishlistItem } from '../types';
import { filterByPeriod, yearsWithVisits, type StatsPeriod } from '../utils/stats';
import { oneOfKeys, usePersistentState } from '../hooks/usePersistentState';
import { ActivityChart } from './ActivityChart';
import { AreaStatsCard } from './AreaStatsCard';
import { CuisineStatsChart } from './CuisineStatsChart';
import { PriceStatsCard } from './PriceStatsCard';
import { RankingsCard } from './RankingsCard';
import { SegmentedControl } from './SegmentedControl';
import { StatTiles } from './StatTiles';
import { YearInNumbers } from './YearInNumbers';
import { cn } from '../utils/cn';
import { CARD } from '../utils/ui';

const STATS_PERIODS: Record<StatsPeriod, string> = { year: 'Aquest any', all: 'Sempre' };

interface Props {
  restaurants: Restaurant[];
  wishlist: WishlistItem[];
  /** Nom del grup; buit a l'espai personal. */
  groupName?: string;
  onSelectRestaurant: (restaurantId: string) => void;
  onNotice: (message: string) => void;
}

export const StatsTab: React.FC<Props> = ({ restaurants, wishlist, groupName, onSelectRestaurant, onNotice }) => {
  const [period, setPeriod] = usePersistentState<StatsPeriod>('stats-period', 'all', oneOfKeys(STATS_PERIODS));
  const [showYearInNumbers, setShowYearInNumbers] = useState(false);

  const periodRestaurants = useMemo(() => filterByPeriod(restaurants, period), [restaurants, period]);
  const latestVisitYear = yearsWithVisits(restaurants)[0];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl sm:text-[28px] leading-tight heading text-stone-900">Resum</h1>
      <StatTiles restaurants={restaurants} wishlist={wishlist} />
      {latestVisitYear !== undefined && (
        <button
          onClick={() => setShowYearInNumbers(true)}
          className={cn(
            CARD,
            'w-full flex items-center gap-4 p-4 sm:p-5 text-left hover:ring-stone-300 active:scale-[0.99] transition-[box-shadow,transform]',
          )}
        >
          <span className="size-10 shrink-0 rounded-tile bg-accent-soft text-accent flex items-center justify-center">
            <Sparkles className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block heading text-stone-900">El {latestVisitYear} en xifres</span>
            <span className="block text-sm text-stone-600">L'any resumit, a punt per compartir</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-stone-500" />
        </button>
      )}
      <ActivityChart restaurants={restaurants} />

      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[15px] heading text-stone-900">Rànquings i preferències</h2>
        <SegmentedControl label="Període" options={STATS_PERIODS} value={period} onChange={setPeriod} tone="page" />
      </div>
      <RankingsCard restaurants={periodRestaurants} allRestaurants={restaurants} onSelect={onSelectRestaurant} />
      <CuisineStatsChart restaurants={periodRestaurants} groupName={groupName} collectionSize={restaurants.length} />
      <PriceStatsCard restaurants={periodRestaurants} />
      <AreaStatsCard restaurants={periodRestaurants} />

      {showYearInNumbers && (
        <YearInNumbers
          restaurants={restaurants}
          wishlist={wishlist}
          spaceName={groupName}
          onClose={() => setShowYearInNumbers(false)}
          onNotice={onNotice}
        />
      )}
    </div>
  );
};
