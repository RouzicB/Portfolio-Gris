"use client";

import { m } from "framer-motion";
import { site, specs } from "../../data/site";
import { icons } from "../icons/GrisIcons";
import { fadeUp, group } from "../journey/motion";
import SectionShell from "./SectionShell";

/**
 * 02 — Profil : un portrait dans une fenêtre en arche, la présentation, et la fiche
 * posée sur un fil de constellation (le même que la navigation).
 */
export default function Profil() {
  return (
    <SectionShell index={1}>
      <div className="grid items-center gap-8 md:grid-cols-[auto_1fr] lg:grid-cols-[auto_1.2fr_1fr] lg:gap-12">
        <m.div variants={fadeUp} className="mx-auto md:mx-0">
          <Portrait />
        </m.div>

        <div className="legible max-md:mist">
          <m.p
            variants={fadeUp}
            className="text-pretty text-lg leading-relaxed text-ink sm:text-xl"
          >
            {site.bio}
          </m.p>
          <m.span
            variants={fadeUp}
            aria-hidden
            className="my-6 flex items-center gap-3 text-ink-soft"
          >
            <span className="h-px w-10 bg-current opacity-50" />
            <span className="size-1.5 rotate-45 bg-accent" />
            <span className="h-px w-10 bg-current opacity-50" />
          </m.span>
          {/* Signature */}
          <m.p variants={fadeUp} className="text-ink">
            <span className="title-spaced block text-lg">{site.name}</span>
            <span className="label-spaced mt-1 block text-ink">
              {site.role}
            </span>
          </m.p>
        </div>

        {/* Fiche : chaque information est une étoile du fil */}
        <m.div
          variants={fadeUp}
          className="veil panel rounded-3xl px-6 py-5 md:col-span-2 lg:col-span-1"
        >
          <m.dl variants={group} className="relative">
            <span
              aria-hidden
              className="absolute bottom-6 left-[17px] top-6 w-px bg-ink/20"
            />
            {specs.map((s) => {
              const Icon = icons[s.icon];
              return (
                <m.div
                  key={s.label}
                  variants={fadeUp}
                  className="relative flex items-center gap-4 py-2.5"
                >
                  <span className="grid size-[35px] shrink-0 place-items-center rounded-full border border-ink/15 bg-[var(--sky-top)] text-ink">
                    <Icon size={17} />
                  </span>
                  <div className="min-w-0">
                    <dt className="label-spaced text-ink-soft">{s.label}</dt>
                    <dd className="mt-0.5 text-sm text-ink">{s.value}</dd>
                  </div>
                </m.div>
              );
            })}
          </m.dl>
        </m.div>
      </div>
    </SectionShell>
  );
}

/**
 * Portrait dans une fenêtre en arche, comme les ruines des décors : pierre de clé, moulure,
 * un astre cerclé au sommet et un petit relief hachuré à la teinte du décor. Sans photo, un monogramme.
 */
function Portrait() {
  const initials = site.name
    .split(" ")
    .map((w) => w[0])
    .join("");
  return (
    <div className="veil relative w-40 rounded-b-3xl arch p-2 sm:w-48 lg:w-56">
      <span
        aria-hidden
        className="absolute left-1/2 top-0 z-10 size-3 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-accent shadow-[0_0_12px_var(--accent)]"
      />
      <div className="relative aspect-[3/4] overflow-hidden rounded-b-2xl arch">
        <>
          {/* Décor peint aux couleurs de la section : derrière la photo détourée, ou seul avec le monogramme */}
          <svg
            viewBox="0 0 120 160"
            preserveAspectRatio="xMidYMax slice"
            className="absolute inset-0 size-full"
            aria-hidden
            focusable="false"
          >
            <defs>
              <linearGradient id="portrait-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--sky-top)" />
                <stop offset="1" stopColor="var(--sky-bottom)" />
              </linearGradient>
              {/* Bord d'aquarelle à peine irrégulier, et hachures dans l'ombre du monticule */}
              <filter id="portrait-paint" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="9" result="warp" />
                <feDisplacementMap in="SourceGraphic" in2="warp" scale="4" xChannelSelector="R" yChannelSelector="G" />
              </filter>
              <pattern id="portrait-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
                <path d="M0 3.5h7" stroke="#000" strokeOpacity="0.22" strokeWidth="1.1" />
              </pattern>
            </defs>
            <rect width="120" height="160" fill="url(#portrait-sky)" />
            {/* Astre et ses anneaux : avec la photo, un halo plus grand derrière la tête */}
            <circle
              cx="60"
              cy={site.portrait ? 60 : 46}
              r={site.portrait ? 26 : 15}
              fill="var(--sun)"
              opacity="0.9"
            />
            <circle
              cx="60"
              cy={site.portrait ? 60 : 46}
              r={site.portrait ? 34 : 22}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity="0.25"
              strokeWidth="0.6"
            />
            <circle
              cx="60"
              cy={site.portrait ? 60 : 46}
              r={site.portrait ? 42 : 29}
              fill="none"
              stroke="var(--ink)"
              strokeOpacity="0.15"
              strokeWidth="0.5"
            />
            {/* Relief à deux faces et monticule hachuré */}
            <g filter="url(#portrait-paint)">
              <path
                d="M18 138 L42 112 L66 138Z"
                fill="var(--wash-near)"
                opacity="0.45"
              />
              <path
                d="M42 112 L66 138 H50Z"
                fill="var(--wash-near)"
                opacity="0.3"
              />
              <path
                d="M-10 160 C10 138 40 132 64 134 S108 140 130 160Z"
                fill="var(--accent)"
                opacity="0.75"
              />
            </g>
            <path
              d="M-10 160 C10 138 40 132 64 134 S108 140 130 160Z"
              fill="url(#portrait-hatch)"
            />
            <rect
              x="90"
              y="116"
              width="6"
              height="6"
              fill="var(--accent)"
              transform="rotate(20 93 119)"
            />
          </svg>
          {site.portrait ? (
            // Photo détourée (fond transparent) : la silhouette posée dans le décor
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={site.portrait}
              // Petite version (360 px, scripts/decor-variants.mjs) pour les téléphones, où la photo s'affiche en ~150 px
              srcSet={`${site.portrait.replace(/\.webp$/, "-360.webp")} 360w, ${site.portrait} 720w`}
              sizes="(max-width: 767px) 160px, 320px"
              alt={site.name}
              className="absolute inset-0 size-full object-cover object-bottom"
            />
          ) : (
            <span
              className="title-spaced absolute inset-x-0 top-[52%] pl-[0.32em] text-center text-2xl text-ink sm:text-3xl"
              aria-hidden
            >
              {initials}
            </span>
          )}
        </>
        {/* Moulure intérieure */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-1.5 rounded-b-[0.625rem] arch border border-white/40"
        />
      </div>
    </div>
  );
}
