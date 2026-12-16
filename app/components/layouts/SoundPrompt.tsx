"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ambient } from "../../lib/ambient";
import { AccueilIcon, ArrowRightIcon, ClockIcon } from "../icons/GrisIcons";

const CHOICE_KEY = "portfolio-sound-choice";
/** Passage par L'essentiel pendant cette visite (onglet) : survit à un rechargement d'une étude de cas */
const ESSENTIEL_KEY = "portfolio-essentiel";

/** Casque : l'invitation à écouter */
const HeadphonesIcon = ({ className = "size-7" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden focusable="false">
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3.5" y="14" width="4" height="6.5" rx="1.6" fill="currentColor" stroke="none" />
    <rect x="16.5" y="14" width="4" height="6.5" rx="1.6" fill="currentColor" stroke="none" />
  </svg>
);

/**
 * « choix » : à l'accueil, deux façons de visiter (le voyage, avec ou sans le son, ou L'essentiel en une page).
 * « son » : ailleurs (lien direct vers une étude de cas, le CV…), seule la question du son se pose.
 */
type Mode = "choix" | "son";

const BUTTON = "inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 font-medium transition";
const STONE = `stone ${BUTTON} [text-shadow:none] hover:-translate-y-0.5`;
const OUTLINE = `${BUTTON} border border-ink/25 text-ink hover:bg-ink/10`;

/**
 * Première visite : une fenêtre propose, avant d'entrer, de choisir sa façon de visiter et d'activer la bande originale.
 * On n'impose jamais le son : « sans le son » est un choix aussi visible que l'autre, et Échap revient à le choisir.
 * Le choix du son est retenu dans ce navigateur ; le lecteur de musique permet d'en changer à tout moment.
 * Choisir L'essentiel ne tranche pas la question du son : elle reviendra si le visiteur rejoint le voyage ensuite,
 * mais pas pendant qu'il lit une étude de cas ouverte depuis L'essentiel.
 * Fenêtre native (<dialog>) : le focus y reste enfermé et le reste de la page devient inerte tant qu'elle est ouverte.
 */
export default function SoundPrompt() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [mode, setMode] = useState<Mode>("choix");
  useEffect(() => {
    if (pathname === "/essentiel") {
      try {
        window.sessionStorage.setItem(ESSENTIEL_KEY, "1");
      } catch {}
      return;
    }
    if (dialog.current?.open) return;
    let seen = true;
    let fromEssentiel = false;
    try {
      seen = window.localStorage.getItem(CHOICE_KEY) !== null;
      fromEssentiel = window.sessionStorage.getItem(ESSENTIEL_KEY) !== null;
    } catch {}
    if (seen || (fromEssentiel && pathname !== "/")) return;
    const next: Mode = pathname === "/" && !fromEssentiel ? "choix" : "son";
    const id = window.setTimeout(() => {
      // Le bon contenu est en place avant l'ouverture : la fenêtre ne change pas de taille sous les yeux
      flushSync(() => setMode(next));
      dialog.current?.showModal();
    }, 700);
    return () => window.clearTimeout(id);
  }, [pathname]);

  const choose = (sound: boolean) => {
    try {
      window.localStorage.setItem(CHOICE_KEY, sound ? "on" : "off");
    } catch {}
    if (sound) void ambient().play();
    dialog.current?.close();
  };

  return (
    <dialog
      ref={dialog}
      data-palette-live
      aria-labelledby="son-titre"
      aria-describedby="son-texte"
      // Échap : on entre dans le voyage sans son, et on s'en souvient
      onCancel={() => choose(false)}
      className={`sound-prompt veil m-auto text-ink ${
        mode === "choix"
          ? "w-[min(46rem,calc(100vw-2rem))] rounded-[2rem] p-2"
          : "panel w-[min(26rem,calc(100vw-2rem))] rounded-3xl px-7 pb-7 pt-9 text-center"
      }`}
    >
      {mode === "choix" ? (
        <>
          <div className="px-4 pb-6 pt-7 text-center sm:px-10 sm:pb-7 sm:pt-10">
            <h2 id="son-titre" className="title-spaced text-xl leading-snug text-ink sm:text-2xl">
              Deux façons de visiter
            </h2>
            <p id="son-texte" className="mx-auto mt-3 max-w-[32rem] text-pretty leading-relaxed text-ink">
              Ce portfolio se parcourt comme un voyage, en sept zones, avec sa propre musique. Peu de temps ? L’essentiel tient sur une
              seule page.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            <Choice
              id="choix-voyage"
              icon={<AccueilIcon size={22} />}
              title="Le voyage"
              meta={["7 zones", "En musique"]}
              text="Chaque zone a son décor et son morceau, composé pour le voyage : calme et discret, plus immersif au casque."
            >
              <div className="grid grid-cols-2 gap-2">
                <button type="button" autoFocus onClick={() => choose(true)} className={STONE}>
                  <HeadphonesIcon className="size-[1.125rem]" />
                  Avec le son
                </button>
                <button type="button" onClick={() => choose(false)} className={OUTLINE}>
                  Sans le son
                </button>
              </div>
            </Choice>

            <Choice
              id="choix-essentiel"
              icon={<ClockIcon size={22} />}
              title="L’essentiel"
              meta={["1 page", "2 min"]}
              text="Profil, projets, parcours et contact réunis sur une page, avec le CV à télécharger : pour aller droit au but."
            >
              <Link href="/essentiel" onClick={() => dialog.current?.close()} className={`${STONE} group w-full`}>
                Lire l’essentiel
                <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </Choice>
          </div>

          <p className="px-4 pb-3 pt-4 text-center text-sm text-ink-soft">
            Le lecteur de musique et la pastille « L’essentiel » restent à portée de main.
          </p>
        </>
      ) : (
        <>
          <span className="mx-auto grid size-14 place-items-center rounded-full border border-ink/20 text-ink">
            <HeadphonesIcon />
          </span>
          <h2 id="son-titre" className="title-spaced mt-5 text-xl leading-snug text-ink">
            Avec le son ?
          </h2>
          <p id="son-texte" className="mt-3 text-pretty leading-relaxed text-ink">
            Ce portfolio a sa propre musique, composée pour le voyage : un morceau par zone, calme et discret. Elle rend l’expérience plus
            immersive, au casque surtout.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              autoFocus
              onClick={() => choose(true)}
              className="stone inline-flex h-12 items-center justify-center rounded-full px-6 font-medium transition [text-shadow:none] hover:-translate-y-0.5"
            >
              Activer le son
            </button>
            <button
              type="button"
              onClick={() => choose(false)}
              className="inline-flex h-12 items-center justify-center rounded-full border border-ink/25 px-6 font-medium text-ink transition hover:bg-ink/10"
            >
              Continuer sans son
            </button>
          </div>
          <p className="mt-4 text-sm text-ink-soft">Le lecteur de musique permet de changer d’avis à tout moment.</p>
        </>
      )}
    </dialog>
  );
}

/** Une façon de visiter : icône, nom, repères, ce qu'on y trouve, puis le geste pour y entrer (calé en bas) */
function Choice({ id, icon, title, meta, text, children }: { id: string; icon: ReactNode; title: string; meta: [string, string]; text: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col rounded-[1.5rem] border border-ink/10 bg-ink/[0.04] p-5 sm:p-6">
      <div className="flex items-center gap-3.5">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-full border border-ink/20 text-ink">
          {icon}
        </span>
        <div>
          <h3 id={id} className="font-display text-lg leading-tight text-ink">
            {title}
          </h3>
          <p className="label-spaced mt-1 flex items-center gap-2 text-ink-soft">
            {meta[0]}
            <span aria-hidden className="mark-caps size-[5px] rotate-45 bg-accent" />
            {meta[1]}
          </p>
        </div>
      </div>
      {/* Téléphone : le nom et les repères suffisent, la fenêtre tient alors sur un petit écran */}
      <p className="mt-3.5 text-pretty text-sm leading-relaxed text-ink-soft max-sm:hidden">{text}</p>
      <div className="mt-auto pt-4 sm:pt-5">{children}</div>
    </section>
  );
}
