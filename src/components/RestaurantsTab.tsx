import React, { lazy, Suspense, useMemo, useState } from 'react';
import { Dices, Plus, Search, SlidersHorizontal, Star, UtensilsCrossed, X } from 'lucide-react';
import { Restaurant } from '../types';
import { isVisited, RESTAURANT_SORTS, type RestaurantSort } from '../utils/restaurantFields';
import { VISITED_FILTERS, type RestaurantFilters } from '../hooks/useRestaurantFilters';
import { oneOfKeys, usePersistentState } from '../hooks/usePersistentState';
import { cn } from '../utils/cn';
import { CARD, CHIP_SELECT, FIELD } from '../utils/ui';
import { ALL_AREAS } from '../utils/areas';
import { AreaSelect } from './AreaSelect';
import { Button } from './Button';
import { CardSkeletons } from './CardSkeletons';
import { EmptyState } from './EmptyState';
import { RestaurantCard } from './RestaurantCard';
import { SegmentedControl } from './SegmentedControl';
import { PLACE_VIEWS, ViewToggle, type PlaceView } from './ViewToggle';

// Leaflet només es descarrega quan s'obre la vista de mapa.
const PlacesMap = lazy(() => import('./PlacesMap').then((m) => ({ default: m.PlacesMap })));

// Botons i selectors petits de la barra de filtres
const CHIP =
  'flex items-center gap-1.5 min-h-10 sm:min-h-0 px-3 py-2 rounded-control font-medium transition-[background-color,color,transform] active:scale-[0.98]';
const CHIP_IDLE = 'bg-surface text-stone-700 ring-thin ring-line hover:bg-stone-100';

interface Props {
  restaurants: Restaurant[];
  filters: RestaurantFilters;
  loading: boolean;
  isPersonal: boolean;
  onAdd: () => void;
  onOpen: (restaurant: Restaurant) => void;
  onOpenRandom: () => void;
  onToggleFavorite: (restaurant: Restaurant) => void;
  onRegisterVisit: (restaurant: Restaurant) => void;
  onLocate: React.ComponentProps<typeof PlacesMap>['onLocate'];
}

export const RestaurantsTab: React.FC<Props> = ({
  restaurants,
  filters,
  loading,
  isPersonal,
  onAdd,
  onOpen,
  onOpenRandom,
  onToggleFavorite,
  onRegisterVisit,
  onLocate,
}) => {
  const [view, setView] = usePersistentState<PlaceView>('restaurant-view', 'list', oneOfKeys(PLACE_VIEWS));
  const { filtered, hasFilters, clear } = filters;
  // Al mòbil, els filtres secundaris es pleguen darrere del botó «Filtres»; a partir de `sm` sempre es veuen
  const [showMore, setShowMore] = useState(false);
  const moreActive = [
    filters.favorite,
    filters.cuisine !== filters.allCuisines,
    filters.area !== ALL_AREAS,
    filters.sort !== 'recent',
  ].filter(Boolean).length;
  const visitedCount = useMemo(() => restaurants.filter(isVisited).length, [restaurants]);
  const mapPlaces = useMemo(() => filtered.map((r) => ({ ...r, details: [r.cuisine ?? '', r.priceRange ?? ''] })), [filtered]);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-[28px] leading-tight heading text-stone-900">Restaurants</h1>
          <p className="mt-1 text-sm text-stone-600">
            {restaurants.length} {restaurants.length === 1 ? 'lloc' : 'llocs'} · {visitedCount}{' '}
            {visitedCount === 1 ? 'visitat' : 'visitats'}
          </p>
        </div>
        <Button onClick={onAdd} variant="primary" className="hidden sm:inline-flex">
          <Plus className="w-4 h-4" />
          <span>Afegir restaurant</span>
        </Button>
      </div>

      <div className="space-y-3">
        <div className="relative max-w-xl">
          <Search className="w-4 h-4 text-stone-500 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filters.query}
            onChange={(e) => filters.setQuery(e.target.value)}
            placeholder="Cercar per nom, adreça, cuina, notes..."
            aria-label="Cercar restaurants"
            className={cn(FIELD, 'pl-11 py-3 sm:py-2.5 text-[15px] sm:text-sm')}
          />
        </div>

        {/* Filtres */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <SegmentedControl
            label="Estat de visita"
            options={VISITED_FILTERS}
            value={filters.visited}
            onChange={filters.setVisited}
            tone="page"
          />

          <button
            onClick={() => setShowMore(!showMore)}
            aria-expanded={showMore}
            className={cn(
              CHIP,
              'sm:hidden',
              showMore || moreActive > 0 ? 'bg-accent-soft text-accent-ink ring-thin ring-accent-edge' : CHIP_IDLE,
            )}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtres{moreActive > 0 ? ` (${moreActive})` : ''}</span>
          </button>

          <div className={cn('w-full flex-wrap items-center gap-2 sm:contents', showMore ? 'flex' : 'hidden')}>
            <button
              onClick={() => filters.setFavorite(!filters.favorite)}
              aria-pressed={filters.favorite}
              className={cn(CHIP, filters.favorite ? 'bg-amber-50 text-amber-900 ring-thin ring-amber-500/40' : CHIP_IDLE)}
            >
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>Favorits</span>
            </button>

            {filters.cuisines.length > 1 && (
              <select
                value={filters.cuisine}
                onChange={(e) => filters.setCuisine(e.target.value)}
                aria-label="Cuina"
                className={CHIP_SELECT}
              >
                <option value={filters.allCuisines}>Totes les cuines</option>
                {filters.cuisines.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            )}

            <AreaSelect areas={filters.areas} value={filters.area} onChange={filters.setArea} />

            <select
              value={filters.sort}
              onChange={(e) => filters.setSort(e.target.value as RestaurantSort)}
              aria-label="Ordena per"
              className={CHIP_SELECT}
            >
              {(Object.keys(RESTAURANT_SORTS) as RestaurantSort[]).map((key) => (
                <option key={key} value={key}>
                  {RESTAURANT_SORTS[key]}
                </option>
              ))}
            </select>
          </div>

          <ViewToggle value={view} onChange={setView} tone="page" />

          <button
            onClick={onOpenRandom}
            disabled={filtered.length === 0}
            title="Obre un dels restaurants de la llista a l'atzar"
            className={cn(CHIP, CHIP_IDLE, 'disabled:opacity-40')}
          >
            <Dices className="w-3.5 h-3.5" />
            <span>Sorprèn-me</span>
          </button>

          {hasFilters && (
            <button onClick={clear} className={cn(CHIP, 'gap-1 text-stone-600 hover:text-stone-900 hover:bg-stone-100')}>
              <X className="w-3.5 h-3.5" />
              <span>Netejar filtres</span>
            </button>
          )}

          <span className={cn('ml-auto text-stone-500 text-xs', !hasFilters && 'sr-only')} aria-live="polite">
            {filtered.length} de {restaurants.length} llocs
          </span>
        </div>
      </div>

      {loading ? (
        <CardSkeletons className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Cap restaurant trobat"
          icon={UtensilsCrossed}
          actions={
            hasFilters ? (
              <Button onClick={clear} variant="secondary">
                <X className="w-4 h-4" /> Netejar filtres
              </Button>
            ) : (
              <Button onClick={onAdd} variant="primary">
                <Plus className="w-4 h-4" /> Afegir el primer restaurant
              </Button>
            )
          }
        >
          {hasFilters
            ? 'No hi ha resultats amb els filtres seleccionats.'
            : isPersonal
              ? 'El teu espai personal és buit. Afegeix els teus restaurants i després comparteix-los amb els teus grups!'
              : 'Encara no hi ha restaurants al grup. Sigues el primer a afegir-ne un!'}
        </EmptyState>
      ) : view === 'map' ? (
        <Suspense fallback={<div className={cn(CARD, 'h-[60vh] min-h-80 bg-stone-100 shimmer')} />}>
          <PlacesMap
            places={mapPlaces}
            kind="restaurant"
            openLabel="Veure detalls →"
            onOpen={(id) => {
              const res = filtered.find((r) => r.id === id);
              if (res) onOpen(res);
            }}
            onLocate={onLocate}
          />
        </Suspense>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 stagger">
          {filtered.map((res) => (
            <RestaurantCard
              key={res.id}
              res={res}
              showAuthor={!isPersonal}
              onOpen={onOpen}
              onToggleFavorite={onToggleFavorite}
              onRegisterVisit={onRegisterVisit}
            />
          ))}
        </div>
      )}
    </div>
  );
};
