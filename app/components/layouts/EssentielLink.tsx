"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClockIcon } from "../icons/GrisIcons";

/**
 * Accès permanent à la page « L'essentiel » : le portfolio en une page, pour qui n'a pas le temps du voyage.
 * Une pastille de verre sur toutes les pages sauf celle-ci, posée là où rien d'autre ne flotte :
 * - accueil : en haut à droite sur grand écran (la navigation est à droite au milieu, la musique en bas), en haut au
 *   centre sur téléphone (crédits à gauche, musique à droite) ;
 * - autres pages : en haut au centre sur grand écran (retour à gauche, repère de l'étude à droite), en bas au centre
 *   sur téléphone, où le haut porte déjà le retour et la musique.
 */
export default function EssentielLink() {
  const pathname = usePathname();
  if (pathname === "/essentiel") return null;
  const home = pathname === "/";
  return (
    <Link
      data-palette-live
      href="/essentiel"
      title="Le portfolio en une page"
      className={`veil group fixed left-1/2 z-40 inline-flex h-10 -translate-x-1/2 items-center gap-2 rounded-full pl-3.5 pr-4 text-ink transition-[translate] duration-300 hover:-translate-y-0.5 ${
        home ? "top-4 md:left-auto md:right-4 md:translate-x-0" : "bottom-4 md:bottom-auto md:top-6"
      }`}
    >
      <ClockIcon size={16} className="shrink-0" />
      <span className="label-spaced">L&apos;essentiel</span>
      <span aria-hidden className="mark-caps hidden size-[5px] shrink-0 rotate-45 bg-accent sm:block" />
      <span className="label-spaced hidden text-ink-soft sm:inline">2 min</span>
      <span className="sr-only">: le portfolio en une page, à lire en 2 minutes</span>
    </Link>
  );
}
