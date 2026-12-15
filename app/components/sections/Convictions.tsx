"use client";

import Link from "next/link";
import { m } from "framer-motion";
import { convictions } from "../../data/convictions";
import { ArrowRightIcon, icons } from "../icons/GrisIcons";
import { fadeUp } from "../journey/motion";
import SectionShell from "./SectionShell";

/**
 * 03 — Convictions : des feuilles de lavis, suspendues à des hauteurs un peu différentes (grand écran), comme les
 * feuilles des lianes du décor. Pas de numéro (ces partis pris n'ont pas d'ordre) : un pictogramme dans un anneau,
 * le titre, une seule phrase, puis le projet où le parti pris s'est vérifié.
 * Rayons : le grand coin épouse l'anneau (rayon de l'anneau + marge), règle des rayons emboîtés.
 */
export default function Convictions() {
  return (
    <SectionShell index={2}>
      <ul className="grid gap-5 md:grid-cols-2 xl:grid-cols-5 xl:gap-5">
        {convictions.map((c, i) => {
          const Icon = icons[c.icon];
          return (
            <m.li
              key={c.title}
              variants={fadeUp}
              className={`veil panel flex flex-col rounded-[2.875rem_0.75rem_2.875rem_0.75rem] px-6 pb-6 pt-6 transition-[translate] duration-500 hover:-translate-y-1 ${
                i % 2 ? "xl:mt-8" : "xl:mb-8"
              } ${i === convictions.length - 1 ? "md:col-span-2 md:mx-auto md:w-[calc(50%-0.625rem)] xl:col-span-1 xl:w-auto" : ""}`}
            >
              <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/20 text-ink">
                <Icon size={20} />
              </span>
              <h3 className="mt-5 text-balance font-display text-lg leading-snug text-ink">{c.title}</h3>
              <p className="mb-5 mt-2 text-pretty text-sm leading-relaxed text-ink-soft">{c.text}</p>

              {/* Le projet où il s'est vérifié, sous un filet */}
              <Link
                href={`/projets/${c.proof.slug}`}
                className="group/link mt-auto flex items-center justify-between gap-3 border-t border-ink/15 pt-4 text-sm text-ink"
              >
                <span className="min-w-0">
                  <span className="label-spaced block text-ink-soft">Vu dans</span>
                  <span className="mt-1 block underline decoration-ink/30 underline-offset-4 transition group-hover/link:decoration-ink">{c.proof.title}</span>
                </span>
                <ArrowRightIcon size={15} className="shrink-0 transition-transform group-hover/link:translate-x-0.5" />
              </Link>
            </m.li>
          );
        })}
      </ul>
    </SectionShell>
  );
}
