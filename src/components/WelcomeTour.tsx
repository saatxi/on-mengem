import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookmarkPlus, CalendarCheck, Check, Dices, Lightbulb, Plus, Star, Users, Utensils, X } from 'lucide-react';
import { Modal, ModalCloseButton } from './Modal';
import { Button } from './Button';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';

interface Props {
  onClose: () => void;
}

interface Slide {
  title: string;
  body: React.ReactNode;
  /** Il·lustració de dalt: una mini escena feta amb les peces de l'app. */
  art: React.ReactNode;
}

// Text diferent segons la mida de pantalla (al mòbil els botons són en llocs diferents)
const Mobile: React.FC<{ children: React.ReactNode }> = ({ children }) => <span className="sm:hidden">{children}</span>;
const Desktop: React.FC<{ children: React.ReactNode }> = ({ children }) => <span className="hidden sm:inline">{children}</span>;

// Arrossegament mínim (px) perquè un lliscament canviï de diapositiva
const SWIPE_THRESHOLD = 50;

const ART_FRAME = 'relative h-44 sm:h-48 rounded-card bg-stone-100 overflow-hidden flex items-center justify-center';
const ART_CARD = 'rounded-card bg-surface ring-thin ring-line shadow-float';
const ART_ICON = 'size-14 rounded-card bg-surface ring-thin ring-line flex items-center justify-center text-stone-700';
const ART_CHIP =
  'absolute flex items-center gap-1.5 px-2.5 py-1.5 rounded-control bg-surface ring-thin ring-line text-xs font-medium text-stone-800';

const buildSlides = (nickname?: string): Slide[] => [
  {
    title: nickname ? `Hola, ${nickname}!` : 'Et donem la benvinguda!',
    body: (
      <>
        Aquesta és la teva llibreta de restaurants: els llocs on has anat, els que vols provar i els que comparteixes amb la colla. Et
        mostrem com funciona en un minut.
      </>
    ),
    art: (
      <div className={ART_FRAME}>
        <div className="size-16 rounded-card bg-accent text-on-accent flex items-center justify-center shadow-float">
          <Utensils className="size-8" />
        </div>
      </div>
    ),
  },
  {
    title: 'Guarda els teus restaurants',
    body: (
      <>
        Afegeix-los amb <Mobile>el botó + de baix a la dreta</Mobile>
        <Desktop>el botó «Afegir restaurant»</Desktop>: cuina, preu, adreça, notes i enllaços. Marca els preferits amb l'estrella i troba'ls
        amb la cerca, els filtres o la vista de mapa.
      </>
    ),
    art: (
      <div className={ART_FRAME}>
        <div className={cn(ART_CARD, 'w-60 p-4 space-y-2.5')}>
          <div className="flex items-start gap-3">
            <div className="min-w-0 flex-1">
              <p className="heading text-stone-900">Can Pere</p>
              <p className="text-xs text-stone-600">Catalana · 20-30 €</p>
            </div>
            <Star className="size-4.5 fill-amber-400 text-amber-500" />
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="flex items-center gap-1 font-semibold text-stone-900">
              <Star className="size-3.5 fill-amber-400 text-amber-500" />
              4,5
            </span>
            <span className="px-2 py-0.5 rounded-soft bg-accent-soft font-medium text-accent-ink">Per anar</span>
          </div>
        </div>
        <span className="absolute bottom-5 right-[12%] size-11 rounded-inner bg-accent text-on-accent flex items-center justify-center shadow-float">
          <Plus className="size-5" />
        </span>
      </div>
    ),
  },
  {
    title: 'Apunta cada visita',
    body: (
      <>
        Prem «Visita» a la targeta per registrar quan hi has anat, quina nota li poses i qui t'acompanyava. Les visites poden ser privades o
        del grup, i la nota del restaurant és la mitjana de totes.
      </>
    ),
    art: (
      <div className={ART_FRAME}>
        <div className={ART_ICON}>
          <CalendarCheck className="size-7" />
        </div>
        <span className={cn(ART_CHIP, 'top-7 left-[12%] text-emerald-700')}>
          <Check className="size-3.5" /> 3 visites
        </span>
        <span className={cn(ART_CHIP, 'bottom-7 right-[10%]')}>
          <Star className="size-3.5 fill-amber-400 text-amber-500" /> 4,7 de mitjana
        </span>
        <span className={cn(ART_CHIP, 'top-9 right-[14%]')}>
          <Plus className="size-3.5" /> Visita
        </span>
      </div>
    ),
  },
  {
    title: 'La llista de desitjats',
    body: (
      <>
        Quan algú et recomani un lloc, afegeix-lo a <Mobile>la pestanya Desitjats</Mobile>
        <Desktop>Desitjats</Desktop>. Marca'l com a planificat quan tingueu data i, quan hi aneu, prem «Hi he anat»: passa a la llista de
        restaurants amb la primera visita. Si no sabeu quin triar, «Sorprèn-me» en destaca un a l'atzar.
      </>
    ),
    art: (
      <div className={ART_FRAME}>
        <div className={cn(ART_ICON, 'text-violet-700')}>
          <BookmarkPlus className="size-7" />
        </div>
        <span className={cn(ART_CHIP, 'top-7 left-[10%]')}>
          <Lightbulb className="size-3.5 text-violet-700" /> Recomanat per la Laia
        </span>
        <span className={cn(ART_CHIP, 'bottom-8 left-[16%] text-sky-800')}>Planificat</span>
        <span className={cn(ART_CHIP, 'top-14 right-[10%] text-emerald-700')}>
          <Check className="size-3.5" /> Hi he anat
        </span>
      </div>
    ),
  },
  {
    title: 'Comparteix-ho amb el teu grup',
    body: (
      <>
        Tens un espai personal i pots crear grups o unir-te'n amb un codi de 6 caràcters. Canvia d'espai amb el selector de dalt a
        l'esquerra. Tot el que afegeix el grup surt al moment, i pots copiar-hi els teus restaurants.
      </>
    ),
    art: (
      <div className={ART_FRAME}>
        <div className={ART_ICON}>
          <Users className="size-7" />
        </div>
        <span className={cn(ART_CHIP, 'top-7 left-[10%]')}>
          <span className="size-2 rounded-full bg-emerald-600" /> Sopars de divendres
        </span>
        <span className="absolute bottom-7 right-[12%] px-3 py-1.5 rounded-inner bg-surface ring-thin ring-line font-mono text-base font-semibold tracking-[0.3em] text-stone-900">
          TAPES2
        </span>
      </div>
    ),
  },
  {
    title: 'No sabeu on anar?',
    body: (
      <>
        Prem «Sorprèn-me» i l'app en tria un a l'atzar d'entre els que tens filtrats. A <Mobile>la pestanya Resum</Mobile>
        <Desktop>Resum</Desktop> hi trobaràs les teves xifres i les cuines que més repeteixes.
      </>
    ),
    art: (
      <div className={ART_FRAME}>
        <div className={cn(ART_ICON, 'text-accent')}>
          <Dices className="size-7" />
        </div>
        <span className={cn(ART_CHIP, 'top-7 left-[10%] bg-accent-soft ring-accent-edge text-accent-ink font-semibold')}>
          Avui toca anar aquí!
        </span>
        <span className={cn(ART_CHIP, 'bottom-7 right-[10%]')}>
          <strong className="text-sm font-semibold tabular-nums">47</strong> restaurants
        </span>
      </div>
    ),
  },
  {
    title: 'Ja ho tens!',
    body: (
      <>
        Si vols, instal·la l'app des del botó de dalt per obrir-la com una més des de la pantalla d'inici. Pots tornar a veure aquesta guia
        des del teu perfil.
      </>
    ),
    art: (
      <div className={ART_FRAME}>
        <div className="size-16 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-float">
          <Check className="size-8" strokeWidth={2.5} />
        </div>
      </div>
    ),
  },
];

// Guia de benvinguda en diapositives. Al mòbil ocupa tota la pantalla i es pot lliscar; a l'escriptori és un diàleg.
export const WelcomeTour: React.FC<Props> = ({ onClose }) => {
  const { userProfile } = useAuth();
  const slides = buildSlides(userProfile?.nickname);
  const [index, setIndex] = useState(0);
  const isLast = index === slides.length - 1;
  const swipeStartX = useRef<number | null>(null);

  const goTo = (i: number) => setIndex(Math.max(0, Math.min(slides.length - 1, i)));
  const next = () => (isLast ? onClose() : goTo(index + 1));

  // Fletxes del teclat
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIndex((i) => Math.min(slides.length - 1, i + 1));
      if (e.key === 'ArrowLeft') setIndex((i) => Math.max(0, i - 1));
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [slides.length]);

  const handlePointerUp = (e: React.PointerEvent) => {
    if (swipeStartX.current === null) return;
    const dx = e.clientX - swipeStartX.current;
    swipeStartX.current = null;
    if (dx <= -SWIPE_THRESHOLD) goTo(index + 1);
    if (dx >= SWIPE_THRESHOLD) goTo(index - 1);
  };

  return (
    <Modal label="Guia de benvinguda" onClose={onClose} fullScreenOnMobile>
      <div className="flex-1 flex flex-col min-h-0">
        {/* Capçalera: progrés i sortir */}
        <div className="flex items-center justify-between px-5 sm:px-6 pt-4">
          <span className="text-xs font-medium text-stone-500 tabular-nums">
            {index + 1} de {slides.length}
          </span>
          {isLast ? (
            <ModalCloseButton
              aria-label="Tanca"
              className="p-2 -mr-2 rounded-soft text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors"
            >
              <X className="size-5" />
            </ModalCloseButton>
          ) : (
            <ModalCloseButton className="px-3 py-1.5 -mr-2 rounded-control text-sm font-medium text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors">
              Saltar
            </ModalCloseButton>
          )}
        </div>

        {/* Diapositives: una pista horitzontal que es desplaça; totes fan l'alçada de la més alta */}
        <div
          className="flex-1 overflow-hidden touch-pan-y select-none"
          onPointerDown={(e) => {
            swipeStartX.current = e.clientX;
          }}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            swipeStartX.current = null;
          }}
          aria-roledescription="carrusel"
        >
          <div
            className="flex h-full transition-transform duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((slide, i) => (
              <section
                key={i}
                aria-roledescription="diapositiva"
                aria-label={`${i + 1} de ${slides.length}`}
                aria-hidden={i !== index}
                inert={i !== index}
                className="w-full shrink-0 flex flex-col justify-center gap-6 px-5 sm:px-6 py-6"
              >
                {slide.art}
                <div className="space-y-2">
                  <h2 className="text-2xl heading text-stone-900 text-balance">{slide.title}</h2>
                  <p className="text-[15px] leading-relaxed text-stone-600 text-pretty">{slide.body}</p>
                </div>
              </section>
            ))}
          </div>
        </div>

        {/* Peu: punts i botons */}
        <div className="flex items-center justify-between gap-3 px-5 sm:px-6 pb-5 sm:pb-6 pt-2">
          <div className="flex items-center gap-1.5">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Diapositiva ${i + 1}`}
                aria-current={i === index ? 'step' : undefined}
                className="p-1 -m-1 rounded-full"
              >
                <span
                  className={cn(
                    'block h-1.5 rounded-full transition-[width,background-color] duration-300',
                    i === index ? 'w-5 bg-stone-900' : 'w-1.5 bg-stone-300 hover:bg-stone-400',
                  )}
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {index > 0 && (
              <Button variant="ghost" onClick={() => goTo(index - 1)} aria-label="Enrere" className="px-3">
                <ArrowLeft className="size-4" />
              </Button>
            )}
            <Button variant="primary" onClick={next}>
              {isLast ? 'Comença' : 'Següent'}
              {!isLast && <ArrowRight className="size-4" />}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
