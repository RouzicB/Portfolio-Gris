"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { m } from "framer-motion";
import type { FlowNode, ProjectCard, SectionId } from "../../types";
import { careerNodes } from "../../data/career";
import { convictions } from "../../data/convictions";
import { cvUrl } from "../../data/cv-files";
import { highlights } from "../../data/essentiel";
import { sections } from "../../data/sections";
import { site, specs } from "../../data/site";
import { bridge, profiles } from "../../data/skills";
import BrandIcon from "../icons/BrandIcons";
import {
  ArrowRightIcon,
  ClockIcon,
  DownloadIcon,
  FormationIcon,
  MailIcon,
  ReseauIcon,
  TravailIcon,
  icons,
  type Icon as IconComponent,
} from "../icons/GrisIcons";
import { fadeUp, stagger } from "../journey/motion";
import PageScene from "../layouts/PageScene";
import CopyEmail from "../ui/CopyEmail";
import Portrait from "../ui/Portrait";
import ProjectThumb from "../ui/ProjectThumb";

/** Carte d'un projet, avec le rôle tenu (« Développeur full-stack (solo) ») */
export type EssentielProject = ProjectCard & { role: string };

const MotionLink = m.create(Link);

const section = (id: SectionId) => sections.find((s) => s.id === id)!;

/** Étapes du parcours, de la plus récente à la plus ancienne (comme sur le CV) */
const steps = careerNodes
  .filter((n) => n.kind === "start" || n.kind === "step" || n.kind === "current")
  .sort((a, b) => b.col - a.col);
const work = steps.filter((n) => n.domain === "work");
const school = steps.filter((n) => n.domain === "formation");

const availability = specs.find((s) => s.icon === "statut")?.value;
/** La fiche, sans la spécialité (déjà dite par le rôle et les trois points) : elle tient sur une ligne en grand écran */
const facts = specs.filter((s) => s.icon !== "conception");
const linkedin = site.socials.find((s) => s.label === "LinkedIn");
const cvFile = site.cv.split("/").pop();

/**
 * Page « L'essentiel » : tout le portfolio sur une page, pour qui n'a pas le temps du voyage (recruteurs).
 * En tête, un grand panneau : portrait, nom, rôle, accroche, recherche en cours, et les trois gestes utiles
 * (CV, e-mail, LinkedIn), puis la fiche. Dessous, trois points à retenir, puis un bloc par section du voyage :
 * projets (chaque carte mène à son étude de cas), parcours et aptitudes côte à côte, convictions, contact.
 * Chaque bloc est un lavis dont les tuiles intérieures suivent son arrondi (carte 1.75rem, marge 0.5rem → tuile 1.25rem).
 * Tout le texte repose sur un panneau, jamais directement sur le décor.
 */
export default function EssentielPage({ projects }: { projects: EssentielProject[] }) {
  return (
    <PageScene stage="encre" back={{ href: "/", label: "Accueil" }}>
      <m.main
        className="relative mx-auto flex max-w-[1100px] flex-col gap-4 px-4 pb-24 pt-20 sm:px-8 sm:pt-24"
        variants={stagger}
        initial="hidden"
        animate="show"
      >
        {/* Ouverture : qui, quoi, ce que je cherche, et les gestes utiles */}
        <m.header variants={fadeUp} className="veil panel rounded-[2rem] px-5 pb-5 pt-9 max-sm:after:hidden sm:px-10 sm:pb-9 sm:pt-12">
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:gap-10 sm:text-left">
            <Portrait className="w-28 shrink-0 sm:w-36" sizes="160px" />
            <div className="min-w-0">
              <p className="label-spaced flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-ink-soft sm:justify-start">
                <ClockIcon size={16} className="text-ink" />
                L&apos;essentiel<span className="max-sm:hidden"> du portfolio</span>
                <span aria-hidden className="mark-caps size-[5px] shrink-0 rotate-45 bg-accent" />
                2 min
              </p>
              <h1 className="title-spaced mt-3 text-[clamp(1.6rem,5vw,2.75rem)] leading-tight text-ink">{site.name}</h1>
              <p className="mt-2 font-medium text-ink">{site.role}</p>
              <Status className="mt-3 sm:text-left">{site.status}</Status>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                <a
                  href={cvUrl(site.cv)}
                  download={cvFile}
                  className="stone inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm transition hover:-translate-y-0.5"
                >
                  <DownloadIcon size={16} />
                  Télécharger le CV
                  <span className="sr-only">(PDF)</span>
                </a>
                <a
                  href={`mailto:${site.email}`}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 px-5 text-sm text-ink transition hover:bg-ink/10"
                >
                  <MailIcon size={16} />
                  Écrire un e-mail
                </a>
                {linkedin && <LinkedInLink />}
              </div>
            </div>
          </div>

          {/* La fiche du profil */}
          <dl className="mt-8 grid gap-x-6 gap-y-4 rounded-[1.25rem] bg-ink/[0.05] p-5 text-left sm:grid-cols-2 lg:flex lg:justify-between lg:px-6">
            {facts.map((s) => {
              const SpecIcon = icons[s.icon];
              return (
                <div key={s.label} className="flex min-w-0 items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-ink/15 text-ink">
                    <SpecIcon size={16} />
                  </span>
                  <div className="min-w-0">
                    <dt className="label-spaced text-ink-soft">{s.label}</dt>
                    <dd className="mt-0.5 text-sm text-ink lg:whitespace-nowrap">{s.value}</dd>
                  </div>
                </div>
              );
            })}
          </dl>
        </m.header>

        {/* Trois points à retenir */}
        <h2 className="sr-only">En bref</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {highlights.map((h) => {
            const HighlightIcon = icons[h.icon];
            return (
              <m.article key={h.title} variants={fadeUp} className="veil rounded-[1.75rem] p-6 max-md:px-5 max-md:py-5">
                <h3 className="flex items-center gap-3 font-display text-lg leading-snug text-ink md:flex-col md:items-start md:gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-full border border-ink/15 text-ink">
                    <HighlightIcon size={20} />
                  </span>
                  {h.title}
                </h3>
                <p className="mt-1.5 text-pretty text-sm leading-relaxed text-ink-soft">{h.text}</p>
              </m.article>
            );
          })}
        </div>

        {/* Projets : chaque tuile mène à son étude de cas */}
        <Block id="projets" label={section("projets").label} meta={`${projects.length} études de cas, de la plus récente à la plus ancienne`}>
          <ul className="grid gap-2 md:grid-cols-2">
            {projects.map((p, i) => (
              <li key={p.slug}>
                <Link
                  href={`/projets/${p.slug}`}
                  className="group flex h-full items-center gap-3.5 rounded-[1.25rem] border border-ink/10 p-2 pr-4 text-ink transition hover:bg-ink/[0.06] sm:gap-4"
                >
                  <span className="relative aspect-[5/4] w-20 shrink-0 overflow-hidden rounded-[0.75rem] bg-wash-far sm:w-32">
                    {p.mockup ? (
                      // eslint-disable-next-line @next/next/no-img-element -- fichiers statiques déjà optimisés (WebP)
                      <img src={p.mockup} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                    ) : (
                      <ProjectThumb project={p} index={i} />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 py-1">
                    <span className="block text-xs text-ink-soft">
                      {p.year} · {p.role}
                    </span>
                    <span className="mt-1 block font-display text-lg leading-tight text-ink">{p.title}</span>
                    <span className="mt-1 block text-pretty text-sm leading-snug text-ink-soft">{p.summary}</span>
                  </span>
                  <ArrowRightIcon size={16} className="shrink-0 opacity-50 transition group-hover:translate-x-0.5 group-hover:opacity-100 max-sm:hidden" />
                </Link>
              </li>
            ))}
          </ul>
        </Block>

        {/* Parcours et aptitudes, côte à côte sur grand écran */}
        <div className="grid gap-4 lg:grid-cols-2">
          <Block id="parcours" label={section("parcours").label} meta="2022 – 2027">
            <div className="grid flex-1 gap-2">
              <Timeline title="Expériences" Icon={TravailIcon} nodes={work} detailed />
              <Timeline title="Formation" Icon={FormationIcon} nodes={school} />
            </div>
          </Block>

          <Block id="aptitudes" label={section("aptitudes").label} meta={section("aptitudes").title}>
            <div className="grid flex-1 gap-2">
              {profiles.map((p) => {
                const ProfileIcon = icons[p.icon];
                return (
                  <div key={p.id} className="rounded-[1.25rem] border border-ink/10 p-5">
                    <p className="label-spaced text-ink-soft">{p.side}</p>
                    <h3 className="mt-1.5 flex items-center gap-2.5 font-display text-lg text-ink">
                      <ProfileIcon size={18} />
                      {p.name}
                    </h3>
                    <p className="mt-1.5 text-pretty text-sm leading-relaxed text-ink-soft">{p.pitch}</p>
                    <ul className="mt-3 space-y-1 text-sm">
                      {p.skills.map((s) => (
                        <li key={s.name} className="text-ink">
                          <span className="font-semibold">{s.name}</span> <span className="text-ink-soft">· {s.detail}</span>
                        </li>
                      ))}
                    </ul>
                    <ul aria-label={`Outils, ${p.side.toLowerCase()}`} className="mt-4 flex flex-wrap gap-1.5">
                      {p.tools.map((t) => (
                        <li key={t.brand} className="inline-flex items-center gap-1.5 rounded-full border border-ink/15 py-1 pl-2 pr-2.5 text-xs text-ink">
                          <BrandIcon name={t.brand} size={13} />
                          {t.name}
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
            <p className="px-4 pb-3 pt-3.5 text-sm text-ink-soft">
              <span className="font-semibold text-ink">Entre les deux :</span> {bridge.join(" · ")}
            </p>
          </Block>
        </div>

        {/* Convictions : chacune renvoie au projet où elle s'est vérifiée */}
        <Block id="convictions" label={section("convictions").label} meta={section("convictions").title}>
          <ul className="rounded-[1.25rem] border border-ink/10 px-5 py-2">
            {convictions.map((c) => {
              const ConvictionIcon = icons[c.icon];
              return (
                <li key={c.title} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:gap-4">
                  <span className="flex min-w-0 flex-1 items-start gap-3.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full border border-ink/15 text-ink">
                      <ConvictionIcon size={17} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-semibold text-ink">{c.title}</span>
                      <span className="block text-pretty text-sm text-ink-soft">{c.text}</span>
                    </span>
                  </span>
                  <Link
                    href={`/projets/${c.proof.slug}`}
                    className="ml-[3.125rem] inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-ink/15 px-3 py-1.5 text-xs text-ink transition hover:bg-ink/10 sm:ml-0 sm:self-center"
                  >
                    Vu sur {c.proof.title}
                    <ArrowRightIcon size={13} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </Block>

        {/* Contact : la question de la section Contact, les mêmes gestes, l'adresse à copier */}
        <m.section
          variants={fadeUp}
          aria-labelledby="essentiel-contact"
          className="veil panel rounded-[2rem] px-5 pb-7 pt-11 text-center sm:px-10 sm:pb-9 sm:pt-12"
        >
          <p className="label-spaced text-ink-soft">{section("contact").label}</p>
          <h2 id="essentiel-contact" className="mt-3 text-balance font-display text-[1.6rem] font-light leading-tight text-ink sm:text-[2rem]">
            {section("contact").intro}
          </h2>
          <Status className="mt-3">
            {site.status}
            {availability ? ` · ${availability}` : ""}
          </Status>
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            <a
              href={`mailto:${site.email}`}
              className="stone inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm transition hover:-translate-y-0.5"
            >
              <MailIcon size={16} />
              Écrire un e-mail
            </a>
            <Link
              href="/cv"
              className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 px-5 text-sm text-ink transition hover:bg-ink/10"
            >
              Voir le CV en ligne
            </Link>
            {linkedin && <LinkedInLink />}
          </div>
          <CopyEmail className="mt-3 justify-center" />
        </m.section>

        {/* Et pour qui a le temps : le voyage */}
        <MotionLink
          variants={fadeUp}
          href="/"
          className="veil group mx-auto mt-6 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-ink transition-[translate] hover:-translate-y-0.5"
        >
          Prendre le temps du voyage
          <ArrowRightIcon size={16} className="transition-transform group-hover:translate-x-0.5" />
        </MotionLink>
      </m.main>
    </PageScene>
  );
}

/** Un bloc de la page : un lavis, son titre espacé derrière un losange de pigment, une précision à droite */
function Block({ id, label, meta, children }: { id: string; label: string; meta?: string; children: ReactNode }) {
  return (
    <m.section id={id} variants={fadeUp} aria-labelledby={`${id}-titre`} className="veil flex scroll-mt-24 flex-col rounded-[1.75rem] p-2">
      <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 pb-3.5 pt-4">
        <h2 id={`${id}-titre`} className="label-spaced flex items-center gap-2.5 text-ink">
          <span aria-hidden className="mark-caps size-[5px] shrink-0 rotate-45 bg-accent" />
          {label}
        </h2>
        {meta && <p className="text-sm text-ink-soft">{meta}</p>}
      </header>
      {children}
    </m.section>
  );
}

/** Une colonne du parcours (expériences ou formation), de la plus récente à la plus ancienne */
function Timeline({ title, Icon, nodes, detailed = false }: { title: string; Icon: IconComponent; nodes: FlowNode[]; detailed?: boolean }) {
  return (
    <div className="rounded-[1.25rem] border border-ink/10 p-5">
      <h3 className="flex items-center gap-2.5 font-display text-lg text-ink">
        <Icon size={18} />
        {title}
      </h3>
      <ol className="mt-4 space-y-4">
        {nodes.map((n) => (
          <li key={n.id}>
            <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs tabular-nums text-ink-soft">
              {n.period}
              {n.kind === "current" && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/15 px-2 py-0.5 font-semibold text-ink">
                  <Ping />
                  En cours
                </span>
              )}
            </p>
            <p className="mt-1 font-semibold text-ink">{n.title}</p>
            {n.place && <p className="text-sm text-ink-soft">{n.place}</p>}
            {detailed && <p className="mt-1 text-pretty text-sm leading-relaxed text-ink">{n.text}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Une ligne de disponibilité, précédée du point qui pulse */
function Status({ className = "", children }: { className?: string; children: ReactNode }) {
  return (
    <p className={`text-pretty text-sm text-ink-soft ${className}`}>
      <span className="mr-2 inline-flex align-middle">
        <Ping />
      </span>
      {children}
    </p>
  );
}

/** Point de pigment qui pulse doucement (immobile si le système demande moins d'animations) */
function Ping() {
  return (
    <span aria-hidden className="relative flex size-2 shrink-0">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
      <span className="relative inline-flex size-2 rounded-full bg-accent" />
    </span>
  );
}

/** LinkedIn, avec l'icône « réseau » du site (le « in » au pinceau dans un cadre) */
function LinkedInLink() {
  if (!linkedin) return null;
  return (
    <a
      href={linkedin.href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 pl-3.5 pr-5 text-sm text-ink transition hover:bg-ink/10"
    >
      <ReseauIcon size={20} />
      {linkedin.label}
      <span className="sr-only">(nouvel onglet)</span>
    </a>
  );
}
