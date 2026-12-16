"use client";

import { m } from "framer-motion";
import { site, specs } from "../../data/site";
import { icons } from "../icons/GrisIcons";
import { fadeUp, group } from "../journey/motion";
import Portrait from "../ui/Portrait";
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
