"use client";

import { useState } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import { sections } from "../../data/sections";
import { site } from "../../data/site";
import { ArrowRightIcon, ArrowUpRightIcon, CheckIcon, CopyIcon, MailIcon, ReseauIcon } from "../icons/GrisIcons";
import { useJourneyControls } from "../journey/JourneyContext";
import { fadeIn, fadeUp } from "../journey/motion";
import Emblem from "../ui/Emblem";
import SectionShell from "./SectionShell";

const SECTION = sections[6];

/** Feuille de papier, coin plié */
const CvIcon = () => (
  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden focusable="false">
    <path d="M6 3.5h8.5L19 8v12.5H6Z" />
    <path d="M14.5 3.5V8H19" />
    <path d="M9 12.5h6.5M9 16h4.5" />
  </svg>
);

/**
 * 07 — Contact : le voyage se referme comme il a commencé.
 * L'emblème aux anneaux de l'accueil revient, « Écrivons la suite » en son centre, à côté de la grande lune ;
 * dessous, une lettre : la question en titre, un timbre, la disponibilité, le bouton « Écrire un e-mail »,
 * l'adresse en petit (copiable) ; à droite, une seconde carte pour LinkedIn et le CV. Le retour au début ferme la section.
 */
export default function Contact() {
  const { goTo } = useJourneyControls();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(site.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${site.email}`;
    }
  };

  return (
    <SectionShell index={6} heading={false}>
      <div className="legible flex flex-col items-center text-center">
        {/* L'emblème de l'accueil, refermé sur la suite */}
        <div
          className="@container relative grid size-[min(16rem,60vw,28svh)] place-items-center sm:size-[min(18rem,30svh)]"
          style={{ ["--emblem-bg" as string]: "var(--sky-top)" }}
          aria-hidden
        >
          <m.div variants={fadeIn} className="absolute inset-0 text-ink">
            <Emblem className="size-full" />
          </m.div>
          <m.div variants={fadeUp} className="relative flex flex-col items-center">
            <span className="label-spaced text-[max(0.5625rem,3.6cqw)] text-ink-soft">07 · {SECTION.label}</span>
            <span className="title-spaced mt-[3.5cqw] pl-[0.32em] text-[5.2cqw] leading-snug text-ink">
              Écrivons
              <br />
              la suite
            </span>
          </m.div>
        </div>

        {/* Deux cartes côte à côte (téléphone : l'une sous l'autre). Chaque carte s'anime elle-même : un conteneur
            animé couperait le flou de leur verre. Rayons emboîtés : carte 1.75rem, marge 0.5rem → moulure 1.25rem */}
        <div className="mt-6 flex w-full max-w-[28rem] flex-col gap-3 sm:max-w-[42rem] sm:flex-row sm:items-stretch short:mt-3">
          {/* La lettre */}
          <m.article
            variants={fadeUp}
            className="veil w-full rounded-[1.75rem] p-2 sm:flex-1"
            aria-labelledby="contact-lettre-titre"
          >
            {/* Tout est centré sur l'axe de la lettre, et le bloc au milieu de sa hauteur */}
            <div className="flex h-full flex-col items-center justify-center rounded-[1.25rem] border border-ink/10 px-6 py-6 text-center max-sm:px-5 short:py-4">
              {/* Le timbre, posé au-dessus de la question */}
              <span
                aria-hidden
                className="grid size-10 rotate-6 place-items-center rounded-md border border-dashed border-ink/30 text-accent max-sm:hidden"
              >
                <MailIcon size={18} />
              </span>
              <h3 id="contact-lettre-titre" className="mt-3 text-balance max-sm:mt-0 font-display text-[1.6rem] font-light leading-tight text-ink max-sm:text-[1.35rem]">
                {SECTION.intro}
              </h3>

              {/* La disponibilité */}
              <p className="mt-2 flex items-start justify-center gap-2 text-sm text-ink-soft max-sm:text-xs">
                <span aria-hidden className="relative mt-[0.45em] flex size-2 shrink-0">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-2 rounded-full bg-accent" />
                </span>
                {site.status}
              </p>

              {/* Le geste principal */}
              <a
                href={`mailto:${site.email}`}
                className="stone mt-6 flex h-12 w-full items-center justify-center gap-2.5 rounded-full transition [text-shadow:none] hover:-translate-y-0.5 short:mt-4"
              >
                <MailIcon size={18} />
                Écrire un e-mail
              </a>

              {/* L'adresse, en petit, à copier */}
              <div className="mt-3 flex items-center justify-center gap-1.5 text-sm text-ink-soft">
                <span className="break-all">{site.email}</span>
                <button
                  type="button"
                  onClick={copy}
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink transition hover:bg-ink/[0.08]"
                  aria-label={copied ? "Adresse copiée" : "Copier l'adresse"}
                  title={copied ? "Adresse copiée" : "Copier l'adresse"}
                >
                  {copied ? <CheckIcon size={15} /> : <CopyIcon size={15} />}
                </button>
                <span className="sr-only" aria-live="polite">
                  {copied ? "Adresse copiée" : ""}
                </span>
              </div>
            </div>
          </m.article>

          {/* À droite : les autres chemins, LinkedIn et le CV, en deux tuiles */}
          <m.nav variants={fadeUp} aria-label="Ailleurs" className="veil rounded-[1.75rem] p-2 text-left sm:w-52">
            <ul className="grid h-full grid-cols-2 gap-2 sm:grid-cols-1 sm:grid-rows-2">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex h-full flex-col justify-between gap-4 rounded-[1.25rem] border border-ink/10 p-4 text-ink transition hover:bg-ink/[0.06] max-sm:flex-row max-sm:items-center max-sm:justify-start max-sm:gap-2.5 max-sm:p-2.5"
                  >
                    <span className="flex items-start justify-between max-sm:contents">
                      {/* L'icône « réseau » du site (« in » au pinceau dans un cadre) plutôt que le logo officiel */}
                      <span className="grid size-10 shrink-0 place-items-center max-sm:size-9">
                        <ReseauIcon size={28} className="max-sm:size-6" />
                      </span>
                      <ArrowUpRightIcon size={14} className="opacity-50 transition max-sm:order-last max-sm:ml-auto group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                    </span>
                    <span>
                      <span className="block">{s.label}</span>
                      <span className="block text-xs text-ink-soft max-sm:hidden">Mon parcours</span>
                    </span>
                    <span className="sr-only">(nouvel onglet)</span>
                  </a>
                </li>
              ))}
              <li>
                {/* Le CV s'ouvre d'abord dans le site (page /cv), où on choisit ensuite la version à télécharger.
                    Mis en avant : la tuile est une pierre claire, comme le bouton principal */}
                <Link
                  href="/cv"
                  className="stone group flex h-full flex-col justify-between gap-4 rounded-[1.25rem] p-4 transition hover:-translate-y-0.5 max-sm:flex-row max-sm:items-center max-sm:justify-start max-sm:gap-2.5 max-sm:p-2.5"
                >
                  <span className="flex items-start justify-between max-sm:contents">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[color-mix(in_srgb,currentColor_12%,transparent)] max-sm:size-9">
                      <CvIcon />
                    </span>
                    <ArrowRightIcon size={14} className="opacity-50 transition max-sm:order-last max-sm:ml-auto group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </span>
                  <span>
                    <span className="block">Voir le CV</span>
                    <span className="block text-xs opacity-70 max-sm:hidden">En ligne ou en PDF</span>
                  </span>
                </Link>
              </li>
            </ul>
          </m.nav>
        </div>

        {/* Le retour au début : une petite pastille de verre, la fin du voyage */}
        <m.button
          variants={fadeUp}
          type="button"
          onClick={() => goTo(0)}
          className="veil group mt-6 inline-flex h-11 items-center gap-2 rounded-full pl-4 pr-5 text-sm text-ink transition hover:-translate-y-0.5 short:mt-3"
        >
          <ArrowRightIcon size={14} className="-rotate-90 transition-transform group-hover:-translate-y-0.5" />
          Revenir au début du voyage
        </m.button>
      </div>
    </SectionShell>
  );
}
