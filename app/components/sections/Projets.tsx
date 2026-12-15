"use client";

import { Fragment, useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { AnimatePresence, m, type Variants } from "framer-motion";
import { pad } from "../../lib/journey";
import { projectCategories } from "../../data/projects";
import type { ProjectCard, ProjectCategory } from "../../types";
import { ArrowRightIcon, ChevronIcon, ConceptionIcon, InterfaceIcon, type Icon } from "../icons/GrisIcons";
import { WASH, fadeIn, fadeUp, group } from "../journey/motion";
import ProjectThumb from "../ui/ProjectThumb";
import SectionShell from "./SectionShell";

const MotionLink = m.create(Link);

/** Cartes visibles à la fois selon la largeur disponible */
const perPageFor = (width: number) => (width < 600 ? 1 : width < 940 ? 2 : 3);
/** Écart entre deux cartes, et marge intérieure du cadre de section (px) */
const GAP = 20;
const FRAME_PAD = { phone: 12, wide: 18 };

/**
 * Cartes de la galerie : un seul maillon de la cascade de la section, qui les fait entrer au même pas qu'elle (0,06 s).
 * Les pages suivantes, masquées, ne retardent ainsi pas le reste de la section.
 */
const cascade: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };

/** Icône de chaque famille : les mêmes que les profils designer et développeur de la section Aptitudes */
const CATEGORY_ICON: Record<ProjectCategory, Icon> = { design: ConceptionIcon, dev: InterfaceIcon };

/**
 * Signature discrète de chaque famille, comme dans la section Aptitudes : une fleur de pigment dans le coin du cadre
 * pour le design, un quadrillage fin qui s'efface depuis le sien pour le développement.
 */
const SIGNATURE: Record<ProjectCategory, CSSProperties> = {
  design: {
    backgroundImage:
      "radial-gradient(45% 55% at 0% 0%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 72%), radial-gradient(30% 40% at 100% 100%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 70%)",
  },
  dev: {
    backgroundImage:
      "linear-gradient(to right, color-mix(in srgb, var(--ink) 9%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--ink) 9%, transparent) 1px, transparent 1px)",
    backgroundSize: "22px 22px",
    maskImage: "radial-gradient(80% 70% at 100% 0%, #000, transparent 80%)",
  },
};

type Page = { cat: ProjectCategory; label: string; total: number; cards: { project: ProjectCard; number: number; thumb: number }[] };

/**
 * 06 — Projets : une galerie d'arches, page par page, dans le cadre de leur famille.
 * Le cadre entoure les cartes d'une même famille (design & UX/UI, puis développement) : un filet fin, un onglet au nom
 * de la famille posé sur le filet, et une signature discrète dans son fond. Il reste en place tant qu'on parcourt la
 * même famille (seules les cartes défilent) et ne change qu'en passant de l'une à l'autre. Une page ne mélange jamais
 * les deux familles.
 * Chaque projet est une arche de verre dépoli, sa mise en scène dans la fenêtre et une pierre de clé au sommet.
 * Grandes flèches de part et d'autre de la galerie ; dessous, une frise de losanges regroupés par famille (le nom d'une
 * famille y mène directement). Glissement au doigt ou geste horizontal du trackpad pour parcourir le reste.
 */
export default function Projets({ cards }: { cards: ProjectCard[] }) {
  const viewRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(1200);
  // La largeur mesurée est celle de l'intérieur du cadre (marges de défilement comprises : 2 × 8 px)
  const perPage = perPageFor(width - 16);
  const [page, setPage] = useState(0);

  // Pages : chaque famille découpée en pages de `perPage` cartes (la dernière peut être incomplète, centrée)
  let thumb = 0;
  const pages: Page[] = projectCategories.flatMap(({ id, label }) => {
    const list = cards.filter((p) => p.category === id).map((project, i) => ({ project, number: i + 1, thumb: thumb++ }));
    return Array.from({ length: Math.ceil(list.length / perPage) }, (_, k) => ({
      cat: id,
      label,
      total: list.length,
      cards: list.slice(k * perPage, (k + 1) * perPage),
    }));
  });
  const current = Math.max(0, Math.min(page, pages.length - 1));
  const here = pages[current];

  // Gardé à jour pour les gestes (écouteurs posés une seule fois)
  const nav = useRef({ current, count: pages.length });
  useEffect(() => {
    nav.current = { current, count: pages.length };
  });
  const go = (p: number) => setPage(Math.max(0, Math.min(pages.length - 1, p)));
  const step = (d: number) => setPage(Math.max(0, Math.min(nav.current.count - 1, nav.current.current + d)));

  // Largeur du cadre → nombre et largeur des arches
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      if (el.clientWidth > 0) setWidth(el.clientWidth);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const framePad = width < 560 ? FRAME_PAD.phone : FRAME_PAD.wide;
  const cardWidth = (width - 16 - (perPage - 1) * GAP) / perPage;

  // Glissement au doigt et geste horizontal du trackpad (le voyage vertical les ignore)
  useEffect(() => {
    const el = viewRef.current;
    if (!el) return;
    let x0 = 0;
    let y0 = 0;
    let sum = 0;
    let last = 0;
    let used = false;
    const start = (e: TouchEvent) => {
      x0 = e.touches[0].clientX;
      y0 = e.touches[0].clientY;
    };
    const end = (e: TouchEvent) => {
      const dx = x0 - e.changedTouches[0].clientX;
      const dy = y0 - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? 1 : -1);
    };
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now - last > 200) {
        sum = 0;
        used = false;
      }
      last = now;
      sum += e.deltaX;
      if (used || Math.abs(sum) < 30) return;
      used = true;
      step(sum > 0 ? 1 : -1);
    };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchend", end, { passive: true });
    el.addEventListener("wheel", wheel, { passive: false });
    return () => {
      el.removeEventListener("touchstart", start);
      el.removeEventListener("touchend", end);
      el.removeEventListener("wheel", wheel);
    };
  }, []);

  // Frise : les pages regroupées par famille
  const families = projectCategories
    .map((c) => ({ ...c, pages: pages.map((p, k) => (p.cat === c.id ? k : -1)).filter((k) => k >= 0) }))
    .filter((c) => c.pages.length);

  return (
    <SectionShell index={5}>
      <div
        role="region"
        aria-roledescription="carrousel"
        aria-label="Galerie des études de cas"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(current + 1);
          else if (e.key === "ArrowLeft") go(current - 1);
        }}
      >
        {/* Les flèches de part et d'autre de la galerie (téléphone : posées sur les bords, par-dessus) */}
        <div className="relative sm:grid sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center sm:gap-4">
          <SideArrow dir="prev" disabled={current === 0} onClick={() => go(current - 1)} />

          {/* Le cadre de la famille : il reste en place tant qu'on parcourt la même famille, seules les cartes défilent ;
              en passant du design au développement, son onglet et sa signature changent en fondu.
              À l'arrivée sur la section, son filet et sa signature apparaissent en fondu sur un calque à part : le cadre
              lui-même ne s'efface jamais, il couperait le flou des arches en verre qu'il contient (voir fadeUp).
              Rayons emboîtés : coins du cadre = bas des arches (1,5 rem) + marge du cadre */}
          <section
            aria-label={here ? `${here.label}, ${here.total} ${here.total > 1 ? "projets" : "projet"}` : undefined}
            className="relative isolate rounded-[calc(1.5rem+var(--pad))]"
            style={{ ["--pad" as string]: `${framePad}px`, padding: `${framePad + 14}px ${framePad}px ${framePad}px` }}
          >
            <m.span variants={fadeIn} aria-hidden className="pointer-events-none absolute inset-0 -z-10 rounded-[inherit] border border-ink/15">
              {projectCategories.map((c) => (
                <span
                  key={c.id}
                  className="absolute -inset-px rounded-[inherit] transition-opacity duration-700"
                  style={{ ...SIGNATURE[c.id], opacity: here?.cat === c.id ? 1 : 0 }}
                />
              ))}
            </m.span>
            {/* Onglet posé sur le filet : la famille, son icône, son nombre de projets */}
            <m.div variants={fadeIn} className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
              <AnimatePresence mode="wait" initial={false}>
                {here && (
                  <m.span
                    key={here.cat}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.3, ease: WASH }}
                    className="veil label-spaced flex items-center gap-2 whitespace-nowrap rounded-full py-1.5 pl-3 pr-3.5 text-ink"
                  >
                    <FamilyGlyph cat={here.cat} />
                    {here.label}
                    <span className="tabular-nums text-ink-soft">· {pad(here.total)}</span>
                  </m.span>
                )}
              </AnimatePresence>
            </m.div>

            {/* Marge haute pour la pierre de clé et le soulèvement au survol, reprise par une marge négative */}
            <div ref={viewRef} className="-mx-2 -mt-5 overflow-hidden px-2 pb-1 pt-5">
              {/* `translate` et non `transform` : seule la première est animée (globals.css réserve `transform` à Framer) */}
              <m.ul
                variants={cascade}
                className="flex transition-[translate] duration-700 motion-reduce:transition-none"
                style={{ translate: `${-current * 100}% 0`, transitionTimingFunction: `cubic-bezier(${WASH.join(",")})` }}
              >
                {pages.map((p, k) => {
                  const visible = k === current;
                  return (
                    <li
                      key={`${p.cat}-${k}`}
                      className="flex w-full shrink-0 justify-center transition-opacity duration-500 motion-reduce:transition-none"
                      style={{ opacity: visible ? 1 : 0, gap: GAP }}
                      inert={!visible}
                      aria-hidden={!visible}
                    >
                      {p.cards.map((c) => (
                        <div key={c.project.slug} className="shrink-0" style={{ width: cardWidth }}>
                          <ArchCard project={c.project} number={c.number} thumb={c.thumb} />
                        </div>
                      ))}
                    </li>
                  );
                })}
              </m.ul>
            </div>
          </section>

          <SideArrow dir="next" disabled={current === pages.length - 1} onClick={() => go(current + 1)} />
        </div>

        {/* Frise : la famille en cours et les losanges des pages, regroupés par famille */}
        <m.div variants={group} className="mt-3 flex items-center justify-center short:mt-1">
          <m.p variants={fadeUp} className="label-spaced legible inline-flex items-center gap-2 text-ink md:hidden" aria-live="polite">
            {here && <FamilyGlyph cat={here.cat} />}
            {here?.label}
            <span className="tabular-nums text-ink-soft">
              · {pad(current + 1)} / {pad(pages.length)}
            </span>
          </m.p>
          <m.ol variants={fadeUp} className="flex items-center gap-3 max-md:hidden" aria-label="Familles et pages">
            {families.map((c, n) => (
              <Fragment key={c.id}>
                {/* Entre deux familles : une petite arche et sa pierre de clé, comme celles de la galerie */}
                {n > 0 && (
                  <li aria-hidden className="flex items-center gap-1.5 px-1">
                    <span className="h-px w-3 bg-gradient-to-r from-transparent to-ink/40" />
                    <svg viewBox="0 0 16 20" className="h-5 w-4 overflow-visible text-ink/55">
                      <path d="M2 19.5V9a6 6 0 0 1 12 0v10.5" fill="none" stroke="currentColor" strokeWidth="1" />
                      <path d="M5 19.5V9.5a3 3 0 0 1 6 0v10" fill="none" stroke="currentColor" strokeWidth="0.75" opacity="0.6" />
                      <path d="M8 0.6 10 2.6 8 4.6 6 2.6Z" className="fill-accent" />
                    </svg>
                    <span className="h-px w-3 bg-gradient-to-l from-transparent to-ink/40" />
                  </li>
                )}
                <li className="flex items-center gap-1">
                  {/* Icône et nom de la famille : y mènent directement */}
                  <button
                    type="button"
                    onClick={() => go(c.pages[0])}
                    aria-current={here?.cat === c.id ? "true" : undefined}
                    className={`label-spaced mr-1 inline-flex cursor-pointer items-center gap-2 whitespace-nowrap transition hover:text-ink ${here?.cat === c.id ? "text-ink" : "text-ink-soft"}`}
                  >
                    <FamilyGlyph cat={c.id} />
                    {c.label}
                  </button>
                  {c.pages.map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => go(k)}
                      aria-label={`Page ${k + 1} sur ${pages.length}`}
                      aria-current={k === current ? "page" : undefined}
                      className="grid size-6 cursor-pointer place-items-center"
                    >
                      <span
                        className={`block size-2.5 rotate-45 border border-ink transition duration-500 ${k === current ? "scale-110 bg-ink" : "bg-transparent"}`}
                      />
                    </button>
                  ))}
                </li>
              </Fragment>
            ))}
          </m.ol>
        </m.div>
      </div>
    </SectionShell>
  );
}

/** Grande flèche de côté : à côté de la galerie (sur téléphone, posée sur son bord, à mi-hauteur des cartes) */
function SideArrow({ dir, disabled, onClick }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void }) {
  const prev = dir === "prev";
  return (
    <m.button
      variants={fadeUp}
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={prev ? "Projets précédents" : "Projets suivants"}
      className={`veil z-10 grid size-12 shrink-0 cursor-pointer place-items-center rounded-full text-ink transition disabled:pointer-events-none disabled:opacity-35 max-sm:absolute max-sm:top-[42%] max-sm:size-10 ${
        prev ? "hover:-translate-x-0.5 max-sm:-left-2" : "hover:translate-x-0.5 max-sm:-right-2"
      }`}
    >
      <ChevronIcon size={20} className={prev ? "rotate-180" : ""} />
    </m.button>
  );
}

/** Icône d'une famille, à la taille d'un libellé */
function FamilyGlyph({ cat }: { cat: ProjectCategory }) {
  const I = CATEGORY_ICON[cat];
  return <I size={15} aria-hidden className="shrink-0" />;
}

/**
 * Une arche de verre : la mise en scène du projet dans la fenêtre (à défaut, sa vignette peinte), une pierre de clé
 * au sommet. Rayons emboîtés : arche 1,5 rem − marge 0,625 rem = fenêtre 0,875 rem − 0,5 rem = moulure 0,375 rem
 * (le haut en plein cintre suit la même règle : chaque arche mesure sa propre demi-largeur).
 */
function ArchCard({ project: p, number, thumb }: { project: ProjectCard; number: number; thumb: number }) {
  return (
    <MotionLink
      href={`/projets/${p.slug}`}
      variants={fadeUp}
      className="veil group relative flex h-full flex-col rounded-b-3xl arch p-2.5 text-left transition-[translate,box-shadow] duration-500 hover:-translate-y-1 hover:shadow-xl hover:shadow-ink/10"
    >
      {/* Fenêtre de l'arche */}
      <span className="relative block aspect-[5/4] overflow-hidden rounded-b-[0.875rem] arch short:aspect-[2/1]">
        <span className="absolute inset-0 transition-transform duration-1000 group-hover:scale-105">
          {p.mockup ? (
            // eslint-disable-next-line @next/next/no-img-element -- fichiers statiques déjà optimisés (WebP)
            <img src={p.mockup} alt="" loading="lazy" className="size-full object-cover object-[50%_62%]" />
          ) : (
            <ProjectThumb project={p} index={thumb} frame="arch" />
          )}
        </span>
        {/* Moulure intérieure */}
        <span aria-hidden className="absolute inset-2 rounded-b-[0.375rem] arch border border-white/50" />
      </span>
      {/* Pierre de clé */}
      <span
        aria-hidden
        className="absolute left-1/2 top-0 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-accent shadow-[0_0_12px_var(--accent)]"
      />

      <span className="flex flex-1 flex-col px-3 pb-3 pt-4 text-center short:pb-2 short:pt-3">
        {/* Espacement des lettres compensé à gauche : le numéro et l'année restent au centre de l'arche */}
        <span className="label-spaced pl-[0.28em] tabular-nums text-ink-soft">
          <span className="text-ink">{pad(number)}</span> · {p.year}
        </span>
        <span className="title-spaced mt-2 pl-[0.32em] text-xl text-ink">{p.title}</span>
        <span className="mt-1 text-xs text-ink-soft">{p.context}</span>
        <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink short:line-clamp-1">{p.summary}</span>
        <span className="mt-auto flex items-center justify-center gap-3 pt-4 short:pt-2">
          <span className="h-px w-6 bg-ink/30" aria-hidden />
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
            Étude de cas
            <ArrowRightIcon size={14} className="transition-transform group-hover:translate-x-1" />
          </span>
          <span className="h-px w-6 bg-ink/30" aria-hidden />
        </span>
      </span>
    </MotionLink>
  );
}
