import React, { useState } from 'react';
import { Check, MapPin, Plus, Star } from 'lucide-react';
import { Button } from './Button';
import { Restaurant } from '../types';
import { cn } from '../utils/cn';
import { CARD } from '../utils/ui';
import { isVisited, mapsUrl, visitAverage } from '../utils/restaurantFields';

interface Props {
  res: Restaurant;
  /** Mostra qui ha afegit el restaurant (només té sentit en un grup). */
  showAuthor: boolean;
  onOpen: (r: Restaurant) => void;
  onToggleFavorite: (r: Restaurant) => void;
  onRegisterVisit: (r: Restaurant) => void;
}

// Els elements interactius de dins de la targeta van per sobre del botó del títol, que la cobreix sencera
const OVER = 'relative z-10';

export const RestaurantCard: React.FC<Props> = ({ res, showAuthor, onOpen, onToggleFavorite, onRegisterVisit }) => {
  const shownRating = visitAverage(res) ?? res.rating;
  const visitCount = res.visits.length;
  const visited = isVisited(res);
  // Augmenta cada cop que l'usuari marca el favorit, per tornar a disparar l'animació de l'estrella
  const [popKey, setPopKey] = useState(0);

  return (
    <article className={cn(CARD, 'relative flex flex-col gap-2.5 p-4 hover:ring-stone-300 transition-[box-shadow]')}>
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[17px] leading-6 heading text-stone-900">
            <button
              type="button"
              onClick={() => onOpen(res)}
              className="text-left after:absolute after:inset-0 after:rounded-card focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-accent"
            >
              {res.name}
            </button>
          </h3>
          <p className="mt-0.5 text-sm text-stone-600 truncate">
            {[res.cuisine || 'Restaurant', res.priceRange].filter(Boolean).join(' · ')}
          </p>
        </div>

        <button
          onClick={() => {
            if (!res.favorite) setPopKey((key) => key + 1);
            onToggleFavorite(res);
          }}
          aria-pressed={!!res.favorite}
          aria-label={res.favorite ? 'Treure de favorits' : 'Afegir a favorits'}
          title={res.favorite ? 'Treure de favorits' : 'Afegir a favorits'}
          className={cn(
            OVER,
            'p-2.5 -m-2 shrink-0 rounded-soft',
            res.favorite ? 'text-amber-500' : 'text-stone-400 hover:text-amber-500 hover:bg-stone-100',
            'active:scale-[0.9] transition-[background-color,color,transform]',
          )}
        >
          <Star
            key={`star-${popKey}`}
            className={cn('w-5 h-5', res.favorite && 'fill-amber-400', res.favorite && popKey > 0 && 'animate-pop')}
          />
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-h-5.5 text-[13px] text-stone-600">
        {/* Valoració: mitjana de les visites o, si no n'hi ha, la del restaurant */}
        {shownRating != null && (
          <span className="flex items-center gap-1 font-semibold text-stone-900 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            {shownRating.toFixed(1)}
          </span>
        )}
        {shownRating != null && visited && (
          <span aria-hidden="true" className="text-stone-500">
            ·
          </span>
        )}
        {visited ? (
          <span className="flex items-center gap-1 font-medium text-emerald-700">
            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
            {visitCount === 1 ? '1 visita' : `${visitCount} visites`}
          </span>
        ) : (
          <span className="px-2 py-0.5 rounded-soft bg-accent-soft font-medium text-accent-ink">Per anar</span>
        )}
      </div>

      {res.notes && <p className="text-sm text-stone-600 leading-relaxed line-clamp-2">{res.notes}</p>}

      <div className="mt-auto pt-3 border-t border-line flex items-center justify-between gap-3">
        <div className="min-w-0 flex flex-col gap-0.5">
          {res.address && (
            <a
              href={mapsUrl(res.name, res.address)}
              target="_blank"
              rel="noopener noreferrer"
              title="Obrir al mapa"
              className={cn(
                OVER,
                'flex items-center gap-1.5 min-w-0 max-w-full text-[13px] text-stone-500 hover:text-accent transition-colors',
              )}
            >
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{res.address}</span>
            </a>
          )}
          {showAuthor && (
            <span className="text-xs text-stone-500 truncate">
              Per <strong className="font-medium text-stone-700">{res.createdByName || 'Membre'}</strong>
            </span>
          )}
        </div>

        <Button onClick={() => onRegisterVisit(res)} variant="secondary" size="sm" className={cn(OVER, 'shrink-0 gap-1')}>
          <Plus className="w-3.5 h-3.5" />
          <span>Visita</span>
        </Button>
      </div>
    </article>
  );
};
