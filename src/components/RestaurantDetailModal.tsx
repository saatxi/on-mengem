import React, { useState } from 'react';
import {
  X,
  Star,
  MapPin,
  ExternalLink,
  Trash2,
  Share2,
  Copy,
  ArrowRightLeft,
  Pencil,
  Lock,
  Globe,
  Plus,
  Dices,
  Lightbulb,
  Navigation,
} from 'lucide-react';
import { InstagramIcon } from './InstagramIcon';
import { Modal, ModalCloseButton } from './Modal';
import { Button } from './Button';
import { useAlert, useConfirm } from './ConfirmDialog';
import { Restaurant, Visit } from '../types';
import {
  instagramUrl,
  isInstagramHandle,
  canEditVisit,
  isVisited,
  visitAverage,
  lastVisit,
  safeHttpUrl,
  mapsUrl,
  directionsUrl,
} from '../utils/restaurantFields';
import { restaurantUrl } from '../utils/restaurantLink';
import { useAuth } from '../context/AuthContext';
import { useReactions } from '../context/ReactionsContext';
import { parseLocalDate } from '../utils/time';
import { ReactionBar } from './ReactionBar';
import { cn } from '../utils/cn';

const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' };

interface Props {
  restaurant: Restaurant | null;
  onClose: () => void;
  /** Només si s'ha obert amb «Sorprèn-me»: destaca el detall i permet tirar de nou. */
  onReroll?: () => void;
  onEdit: (r: Restaurant) => void;
  onToggleFavorite: (r: Restaurant) => void;
  onDelete: (id: string) => void;
  onRegisterVisit: (r: Restaurant, v?: Visit) => void;
  onDeleteVisit: (visitId: string) => void;
  onCopyToGroup?: (r: Restaurant) => void;
  onMoveToGroup?: (r: Restaurant) => void;
}

export const RestaurantDetailModal: React.FC<Props> = ({
  restaurant,
  onClose,
  onReroll,
  onEdit,
  onToggleFavorite,
  onDelete,
  onRegisterVisit,
  onDeleteVisit,
  onCopyToGroup,
  onMoveToGroup,
}) => {
  const { authUser, activeGroup, userProfile } = useAuth();
  const uid = authUser?.uid ?? '';
  const { members } = useReactions();
  const confirm = useConfirm();
  const showAlert = useAlert();
  // Augmenta cada cop que l'usuari marca el favorit, per tornar a disparar l'animació de l'estrella
  const [popKey, setPopKey] = useState(0);

  if (!restaurant) return null;

  const visited = isVisited(restaurant);
  const avgRating = visitAverage(restaurant);
  const last = lastVisit(restaurant);
  const visitCount = restaurant.visits.length;

  const handleShare = async () => {
    const text = `T'agrada aquest restaurant? Descobreix "${restaurant.name}" (${restaurant.cuisine || 'Cuina'}) a On mengem?!`;
    const url = restaurantUrl(restaurant.id, window.location.origin);
    if (navigator.share) {
      navigator.share({ title: restaurant.name, text, url }).catch(() => {});
    } else {
      try {
        await navigator.clipboard.writeText(`${text} ${url}`);
        showAlert('Enllaç copiat al porta-retalls!');
      } catch {
        showAlert("No s'ha pogut copiar l'enllaç");
      }
    }
  };

  const link = safeHttpUrl(restaurant.link);
  // Nota gran de la capçalera: la mitjana de les visites o, si no n'hi ha, la valoració del restaurant
  const shownRating = avgRating ?? restaurant.rating ?? null;
  const toggleFavorite = () => {
    if (!restaurant.favorite) setPopKey((key) => key + 1);
    onToggleFavorite(restaurant);
  };

  // visitedOn és un dia sense hora (YYYY-MM-DD): s'interpreta en local, no en UTC
  const formatDate = (day?: string) => (day ? parseLocalDate(day).toLocaleDateString('ca', DATE_FORMAT) : null);

  return (
    <Modal label={`Detall de ${restaurant.name}`} onClose={onClose} size="lg">
      {/* Capçalera */}
      <div className="sticky top-0 z-10 flex items-start justify-between gap-3 px-5 sm:px-6 pt-4 pb-4 bg-surface/95 backdrop-blur-sm border-b border-line">
        <div className="min-w-0">
          <h2 className="text-2xl leading-tight heading text-stone-900">{restaurant.name}</h2>
          <p className="mt-1 text-sm text-stone-600">
            {[restaurant.cuisine || 'Restaurant', restaurant.priceRange].filter(Boolean).join(' · ')}
          </p>
        </div>
        <div className="flex items-center gap-1 -mr-2 shrink-0">
          <button
            onClick={toggleFavorite}
            aria-pressed={!!restaurant.favorite}
            className={cn(
              'p-2 rounded-soft transition-colors',
              restaurant.favorite ? 'text-amber-500' : 'text-stone-500 hover:text-amber-500 hover:bg-stone-100',
            )}
            title={restaurant.favorite ? 'Treure de favorits' : 'Afegir a favorits'}
            aria-label={restaurant.favorite ? 'Treure de favorits' : 'Afegir a favorits'}
          >
            <Star
              key={`star-${popKey}`}
              className={cn('w-5 h-5', restaurant.favorite && 'fill-amber-400', restaurant.favorite && popKey > 0 && 'animate-pop')}
            />
          </button>
          <ModalCloseButton
            aria-label="Tanca"
            className="p-2 rounded-soft bg-stone-100 text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </ModalCloseButton>
        </div>
      </div>

      {/* Content */}
      <div className="p-5 sm:p-6 space-y-5">
        {onReroll && (
          // La key torna a reproduir l'entrada cada vegada que el dau tria un altre restaurant
          <div
            key={restaurant.id}
            className="flex items-center justify-between gap-3 p-3 rounded-inner bg-accent-soft ring-thin ring-accent-edge animate-scale-in"
          >
            <p className="flex items-center gap-2 text-sm font-semibold text-accent-ink">
              <Dices className="w-4 h-4" />
              Avui toca anar aquí!
            </p>
            <Button onClick={onReroll} variant="secondary" size="sm">
              <Dices className="w-3.5 h-3.5" />
              Tornar a tirar
            </Button>
          </div>
        )}

        {/* Valoració */}
        <div className="flex items-center gap-3">
          {shownRating != null ? (
            <>
              <span className="text-[32px] leading-none heading text-stone-900 tabular-nums">{shownRating.toFixed(1)}</span>
              <div className="space-y-1">
                <span className="flex gap-0.5" role="img" aria-label={`${shownRating.toFixed(1)} de 5`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={cn('w-3.5 h-3.5 text-amber-500', n <= Math.round(shownRating) && 'fill-amber-400')} />
                  ))}
                </span>
                <p className="text-[13px] text-stone-600">
                  {avgRating != null
                    ? `Mitjana de ${visitCount === 1 ? '1 visita' : `${visitCount} visites`}${last?.visitedOn ? ` · darrera, ${formatDate(last.visitedOn)}` : ''}`
                    : 'Valoració inicial, encara sense visites puntuades'}
                </p>
              </div>
            </>
          ) : (
            <p className="text-sm text-stone-600">
              {visited ? `${visitCount === 1 ? '1 visita' : `${visitCount} visites`}, sense valorar` : 'Encara no hi heu anat'}
            </p>
          )}
        </div>

        {/* Accions principals */}
        <div className="flex gap-2">
          <Button onClick={() => onRegisterVisit(restaurant)} size="lg" className="flex-1">
            <Plus className="w-4 h-4" />
            <span>Registrar visita</span>
          </Button>
          <Button onClick={() => onEdit(restaurant)} variant="secondary" size="lg">
            <Pencil className="w-4 h-4" />
            <span>Editar</span>
          </Button>
        </div>

        {/* Adreça i enllaços */}
        {(restaurant.address || link || isInstagramHandle(restaurant.instagram)) && (
          <div className="rounded-card ring-thin ring-line divide-y divide-line overflow-hidden">
            {restaurant.address && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3">
                <div className="flex items-center gap-3 min-w-0 flex-1 basis-56">
                  <MapPin className="w-4 h-4 text-stone-500 shrink-0" />
                  <span className="text-sm text-stone-900">{restaurant.address}</span>
                </div>
                <div className="flex items-center gap-4 shrink-0 ml-7 sm:ml-auto">
                  <a
                    href={directionsUrl(restaurant.name, restaurant.address, restaurant)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:text-accent-hover"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Com arribar-hi</span>
                  </a>
                  <a
                    href={mapsUrl(restaurant.name, restaurant.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-accent hover:text-accent-hover"
                  >
                    <span>Mapa</span>
                  </a>
                </div>
              </div>
            )}
            {link && (
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 text-sm text-stone-900 hover:bg-stone-50 transition-colors"
              >
                <Globe className="w-4 h-4 text-stone-500 shrink-0" />
                <span className="flex-1 min-w-0 truncate">{link.replace(/^https?:\/\/(www\.)?/, '')}</span>
                <ExternalLink className="w-4 h-4 text-stone-500 shrink-0" />
              </a>
            )}
            {isInstagramHandle(restaurant.instagram) && (
              <a
                href={instagramUrl(restaurant.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-4 py-3 text-sm text-stone-900 hover:bg-stone-50 transition-colors"
              >
                <InstagramIcon className="w-4 h-4 text-stone-500 shrink-0" />
                <span className="flex-1 min-w-0 truncate">@{restaurant.instagram}</span>
                <ExternalLink className="w-4 h-4 text-stone-500 shrink-0" />
              </a>
            )}
          </div>
        )}

        {/* Notes */}
        {restaurant.notes && (
          <div>
            <h3 className="mb-1.5 text-[13px] font-semibold text-stone-600">Notes i plats recomanats</h3>
            <p className="text-[15px] text-stone-900 leading-relaxed">{restaurant.notes}</p>
          </div>
        )}

        <ReactionBar target={{ type: 'restaurant', id: restaurant.id }} />

        {/* Origen: convertit des d'un desitjat */}
        {restaurant.wishFulfilledAt && (
          <p className="flex items-center gap-1.5 text-[13px] text-stone-600">
            <Lightbulb className="w-4 h-4 shrink-0 text-violet-700" />
            <span>Era a la llista de desitjats</span>
          </p>
        )}

        {(onCopyToGroup || onMoveToGroup) && (
          <div className="flex flex-wrap gap-2">
            {onCopyToGroup && (
              <Button onClick={() => onCopyToGroup(restaurant)} variant="secondary" size="sm">
                <Copy className="w-3.5 h-3.5" />
                <span>Copiar a un grup</span>
              </Button>
            )}
            {onMoveToGroup && (
              <Button onClick={() => onMoveToGroup(restaurant)} variant="secondary" size="sm">
                <ArrowRightLeft className="w-3.5 h-3.5" />
                <span>Moure a un grup</span>
              </Button>
            )}
          </div>
        )}

        {/* Historial de visites */}
        {visitCount > 0 && (
          <div>
            <div className="flex items-baseline justify-between">
              <h3 className="text-[13px] font-semibold text-stone-600">Visites</h3>
              <span className="text-[13px] text-stone-500">{visitCount}</span>
            </div>
            <div className="divide-y divide-line">
              {restaurant.visits.map((v) => {
                const canEdit = canEditVisit(v, uid, activeGroup?.memberUids ?? []);
                const attendeeNames = v.attendeeIds
                  .map((id) => members[id]?.nickname ?? (id === uid ? userProfile?.nickname || 'Tu' : null))
                  .filter(Boolean)
                  .join(', ');

                return (
                  <div key={v.id} className="py-3 space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-x-3 gap-y-1 flex-wrap">
                        <span className="text-sm font-medium text-stone-900">
                          {v.visitedOn ? formatDate(v.visitedOn) : 'Data desconeguda'}
                        </span>
                        {v.rating != null && v.rating > 0 && (
                          <span className="flex items-center gap-1 text-sm font-semibold text-stone-900 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                            {v.rating}
                          </span>
                        )}
                        {!v.shared && (
                          <span className="flex items-center gap-1 text-xs text-stone-500">
                            <Lock className="w-3 h-3" /> Privada
                          </span>
                        )}
                        {v.shared && restaurant.groupId && (
                          <span className="flex items-center gap-1 text-xs text-stone-500">
                            <Globe className="w-3 h-3" /> Grupal
                          </span>
                        )}
                      </div>
                      {canEdit && (
                        <div className="flex items-center gap-0.5 -mr-1.5 -mt-1 shrink-0">
                          <button
                            onClick={() => onRegisterVisit(restaurant, v)}
                            className="p-1.5 rounded-soft text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                            title="Editar visita"
                            aria-label="Editar visita"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={async () => {
                              if (
                                await confirm({ message: 'Vols eliminar aquesta visita?', confirmLabel: 'Eliminar', destructive: true })
                              ) {
                                onDeleteVisit(v.id);
                              }
                            }}
                            className="p-1.5 rounded-soft text-stone-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Eliminar visita"
                            aria-label="Eliminar visita"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                    {v.notes && <p className="text-[13px] text-stone-600 leading-relaxed">{v.notes}</p>}
                    {(v.createdByName || attendeeNames) && (
                      <div className="text-xs text-stone-500 flex flex-wrap gap-x-3 gap-y-0.5">
                        {v.createdByName && (
                          <span>
                            Per <strong className="font-medium text-stone-600">{v.createdByName}</strong>
                          </span>
                        )}
                        {attendeeNames && (
                          <span>
                            Amb <strong className="font-medium text-stone-600">{attendeeNames}</strong>
                          </span>
                        )}
                      </div>
                    )}
                    <ReactionBar target={{ type: 'visit', id: v.id }} className="pt-1" />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Metadades i accions secundàries */}
        <div className="pt-4 border-t border-line flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-xs text-stone-500">
          <span>
            Afegit per <strong className="font-medium text-stone-600">{restaurant.createdByName || 'Membre del grup'}</strong>
            {restaurant.createdAt && ` · ${new Date(restaurant.createdAt).toLocaleDateString('ca', DATE_FORMAT)}`}
          </span>
          <div className="flex items-center gap-1 -mr-2">
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-soft font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Compartir</span>
            </button>
            <button
              onClick={async () => {
                if (
                  await confirm({
                    message: 'Vols eliminar aquest restaurant?',
                    details: "També s'esborraran totes les seves visites.",
                    confirmLabel: 'Eliminar',
                    destructive: true,
                  })
                ) {
                  onDelete(restaurant.id);
                  onClose();
                }
              }}
              className="flex items-center gap-1.5 px-2 py-1.5 rounded-soft font-medium text-red-600 hover:bg-red-50 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Eliminar</span>
            </button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
