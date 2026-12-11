// Classes compartides perquè tots els camps i targetes de l'app tinguin el mateix aspecte

/** Input, select o textarea dels formularis. */
export const FIELD =
  'w-full px-4 py-2.5 rounded-inner border-thin border-line bg-surface text-sm text-stone-900 placeholder:text-stone-500 focus:border-accent focus:ring-3 focus:ring-accent/15 outline-hidden transition-[border-color,box-shadow]';

/** Etiqueta d'un camp de formulari. */
export const LABEL = 'flex items-center gap-1 mb-1.5 text-sm font-semibold text-stone-700';

/** Superfície de targeta: fons blanc i vora fina, sense ombra. */
export const CARD = 'bg-surface rounded-card ring-thin ring-card-edge';

/** Selector petit de les barres de filtres (cuina, zona). */
export const CHIP_SELECT =
  'min-h-10 sm:min-h-0 px-3 py-2 rounded-control bg-surface ring-thin ring-line text-xs text-stone-700 font-medium focus:ring-2 focus:ring-accent outline-hidden';

/** Estat buit d'una llista (sense resultats o encara sense elements). */
export const EMPTY_STATE = `${CARD} py-16 px-8 text-center space-y-3`;
