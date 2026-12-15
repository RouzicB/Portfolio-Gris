"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { m, useAnimationControls, useTransform } from "framer-motion";
import { sections } from "../../data/sections";
import { palettes } from "../../data/palettes";
import { anchorId, contentOpacity, pad, paletteToVars, zoomScale } from "../../lib/journey";
import { icons } from "../icons/GrisIcons";
import { useJourney, useJourneyControls } from "../journey/JourneyContext";
import { fadeUp, stagger } from "../journey/motion";

/**
 * Palette propre à chaque section, posée sur la section elle-même : pendant un voyage, seul le ciel
 * (et la navigation) se mélange image par image. Le contenu garde ses couleurs : celui qu'on quitte s'efface
 * dans les siennes, celui qui arrive apparaît directement dans les siennes, et le navigateur n'a plus
 * à recalculer le style de chaque texte et de chaque carte à chaque image.
 */
const SECTION_VARS = sections.map((s) => paletteToVars(palettes[s.stage]) as CSSProperties);

/**
 * Gabarit d'une section : un écran plein, empilé avec les autres.
 * Son zoom et son opacité suivent la position du voyage : quand on avance, elle grossit et s'efface
 * (on entre dans la scène) pendant que la suivante arrive du fond. Seule la section active est interactive.
 * Si le contenu dépasse l'écran (mobile), la section défile à l'intérieur (à la molette, avant de passer à la suivante ;
 * au doigt, on change de section uniquement avec la barre du bas).
 */
export default function SectionShell({
  index,
  children,
  heading = true,
  className = "",
}: {
  index: number;
  children: ReactNode;
  /** Affiche l'en-tête standard (numéro, titre, introduction) */
  heading?: boolean;
  className?: string;
}) {
  const { progress, active } = useJourney();
  const section = sections[index];
  const titleId = `${anchorId(section.id)}-titre`;
  const Icon = icons[section.icon];
  const isActive = active === index;
  const { getActive, onActivate } = useJourneyControls();

  // Apparition pilotée au geste (pas au rendu React, qui est différé) : le contenu de la section visée
  // commence à apparaître dès le clic ou le glissé, celui qu'on quitte s'efface aussitôt.
  const reveal = useAnimationControls();
  // Lancées une image (apparition) et deux images (effacement) après le geste : la première image du voyage ne porte
  // plus que le départ du mouvement, et le travail est étalé (sur un PC lent, tout faire d'un coup marquait un à-coup).
  // Le contenu n'apparaît de toute façon qu'après 0,15 s (delayChildren).
  useEffect(() => {
    let shown = getActive() === index;
    let frame = 0;
    const later = (fn: () => void, frames: number) => {
      cancelAnimationFrame(frame);
      const step = (n: number) => (frame = requestAnimationFrame(() => (n <= 1 ? fn() : step(n - 1))));
      step(frames);
    };
    if (shown) reveal.start("show");
    const off = onActivate((target) => {
      if (target === index) {
        shown = true;
        later(() => reveal.start("show"), 1);
      } else if (shown) {
        shown = false;
        later(() => reveal.start("hidden"), 2);
      }
    });
    return () => {
      off();
      cancelAnimationFrame(frame);
    };
  }, [index, getActive, onActivate, reveal]);

  // La section visée (dès le geste, avant même le rendu React) reste à opacité 1 : un parent en fondu couperait le verre
  // dépoli (backdrop-filter) de ses cartes pendant tout le trajet ; son contenu apparaît carte par carte (fadeUp).
  // Seule la section qu'on quitte s'efface en bloc.
  const opacity = useTransform(progress, (f) => (getActive() === index ? 1 : contentOpacity(f - index)));
  // Sans animation demandée, le zoom est neutralisé en CSS (globals.css) : rendu identique côté serveur et client
  const scale = useTransform(progress, (f) => zoomScale(f - index, 0.35, 0.1));
  // Effacée : masquée, sauf si elle est préparée comme voisine de la section active (data-ready, Journey.tsx)
  const ref = useRef<HTMLElement>(null);
  const visibility = useTransform(opacity, (o) => (o < 0.01 && !ref.current?.hasAttribute("data-ready") ? "hidden" : "visible"));
  // Section effacée : ses styles ne sont plus recalculés pendant les transitions de palette
  const contentVisibility = visibility;

  return (
    <m.section
      ref={ref}
      id={anchorId(section.id)}
      data-section-index={index}
      aria-labelledby={titleId}
      aria-hidden={!isActive}
      inert={!isActive}
      // Opacité et visibilité suivent le voyage (voir `opacity`) ; aria-hidden et inert, eux, changent à la fin du trajet
      style={{ ...SECTION_VARS[index], opacity, scale, visibility, contentVisibility }}
      className={`absolute inset-0 overflow-y-auto overscroll-contain will-change-transform ${className}`}
    >
      <div className="flex min-h-full items-center px-4 pb-28 pt-24 sm:px-8 md:pb-24 md:pr-24 md:pt-16 short:pt-20 short:md:pb-24 short:md:pt-10">
        <m.div
          className="mx-auto w-full max-w-[1200px] max-md:legible"
          variants={stagger}
          initial="hidden"
          animate={reveal}
        >
          {heading ? (
            // Le titre dans un cartouche : un lavis avec son filet et sa pierre de clé, l'icône de la section dans un anneau.
            // Il se détache ainsi du décor quoi qu'il passe derrière (pétales, troncs), sans halo autour des lettres.
            // Rayons : le grand coin épouse l'anneau (rayon de l'anneau + marge), règle des rayons emboîtés.
            <m.header variants={fadeUp} className="relative z-10 mb-7 md:mb-10 short:mb-5 short:md:mb-6">
              <div className="veil panel inline-flex max-w-full items-center gap-5 rounded-[1.75rem_0.6rem_1.75rem_0.6rem] px-6 py-5 sm:gap-6 sm:rounded-[3.25rem_0.75rem_3.25rem_0.75rem] sm:py-5 sm:pl-5 sm:pr-10 short:sm:py-4">
                <span aria-hidden className="hidden size-16 shrink-0 place-items-center rounded-full border border-ink/20 text-ink sm:grid">
                  <Icon size={26} />
                </span>
                <div className="min-w-0">
                  <p className="label-spaced flex items-center gap-2 text-ink-soft">
                    <Icon size={16} className="text-ink sm:hidden" />
                    <span className="tabular-nums text-ink">{pad(index + 1)}</span>
                    <span aria-hidden className="h-px w-6 bg-current opacity-50" />
                    {section.label}
                  </p>
                  <h2 id={titleId} className="title-spaced mt-2.5 text-[1.6rem] leading-tight text-ink sm:text-4xl lg:text-5xl short:mt-2 short:lg:text-4xl">
                    {section.title}
                  </h2>
                </div>
              </div>
            </m.header>
          ) : (
            <h2 id={titleId} className="sr-only">
              {section.title}
            </h2>
          )}
          {children}
        </m.div>
      </div>
    </m.section>
  );
}
