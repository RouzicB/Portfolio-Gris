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
 * « choix » : à l'accueil, deux façons de visiter (le voyage, ou L'essentiel en une page).
 * « son » : la question du son, une fois le voyage choisi ; ou seule, ailleurs (lien direct vers une étude de cas, le CV…).
 */
type Mode = "choix" | "son";

const BUTTON = "inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 font-medium transition";
const STONE = `stone ${BUTTON} [text-shadow:none] hover:-translate-y-0.5`;

/**
 * Première visite : une fenêtre propose, avant d'entrer, de choisir sa façon de visiter, puis, pour le voyage seulement,
 * d'activer la bande originale (une question à la fois). On peut revenir du son au choix de la visite.
 * On n'impose jamais le son : « sans son » est un choix aussi visible que l'autre, et Échap revient à le choisir.
 * Le choix du son est retenu dans ce navigateur ; le lecteur de musique permet d'en changer à tout moment.
 * Choisir L'essentiel ne tranche pas la question du son : elle reviendra si le visiteur rejoint le voyage ensuite,
 * mais pas pendant qu'il lit une étude de cas ouverte depuis L'essentiel.
 * Fenêtre native (<dialog>) : le focus y reste enfermé et le reste de la page devient inerte tant qu'elle est ouverte.
 */
export default function SoundPrompt() {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();
  const [mode, setMode] = useState<Mode>("choix");
  /** On est passé d'une étape à l'autre : la nouvelle apparaît en fondu, et la question du son offre un retour au choix */
  const [stepped, setStepped] = useState(false);
  const step = (next: Mode) => {
    setStepped(true);
    setMode(next);
  };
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
      flushSync(() => {
        setMode(next);
        setStepped(false);
      });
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
          ? // Une vraie marge autour des cartes ; rayon des cartes = rayon de la fenêtre − marge (2,5 rem − 1 ou 1,5 rem)
            "w-[min(48rem,calc(100vw-2rem))] rounded-[2.5rem] px-4 pb-4 sm:px-6 sm:pb-6"
          : "panel w-[min(26rem,calc(100vw-2rem))] rounded-3xl px-7 pb-7 pt-9 text-center"
      }`}
    >
      <div key={mode} className={stepped ? "sound-step" : undefined}>
        {mode === "choix" ? (
          <>
            <div className="px-2 pb-6 pt-8 text-center sm:px-6 sm:pb-8 sm:pt-11">
              <h2 id="son-titre" className="title-spaced text-xl leading-snug text-ink sm:text-2xl">
                Deux façons de visiter
              </h2>
              <p id="son-texte" className="mx-auto mt-3 max-w-[32rem] leading-relaxed text-ink">
                Ce portfolio se parcourt comme un voyage, en sept zones, avec sa propre musique. Peu de temps&nbsp;? L’essentiel tient sur une
                seule page.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
              <Choice
                id="choix-voyage"
                icon={<AccueilIcon size={22} />}
                title="Le voyage"
                meta={["7 zones", "En musique"]}
                text="Sept zones peintes à traverser, de l’accueil au contact, chacune avec son décor et son morceau. Le son se choisit juste après."
              >
                <button type="button" autoFocus onClick={() => step("son")} className={`${STONE} group w-full`}>
                  Faire le voyage
                  <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </button>
              </Choice>

              <Choice
                id="choix-essentiel"
                icon={<ClockIcon size={22} />}
                title="L’essentiel"
                meta={["1 page", "2 min"]}
                text="Profil, projets, parcours et contact réunis sur une page, avec le CV à télécharger&nbsp;: pour aller droit au but."
              >
                <Link href="/essentiel" onClick={() => dialog.current?.close()} className={`${STONE} group w-full`}>
                  Lire l’essentiel
                  <ArrowRightIcon size={16} className="transition-transform duration-300 group-hover:translate-x-1" />
                </Link>
              </Choice>
            </div>

            <p className="px-2 pt-4 text-center text-sm text-ink-soft sm:pt-5">
              Pendant le voyage, la pastille « L’essentiel » reste à portée de main.
            </p>
          </>
        ) : (
          <>
            {stepped && (
              <button
                type="button"
                onClick={() => step("choix")}
                aria-label="Revenir au choix de la visite"
                className="group absolute left-5 top-5 grid size-10 place-items-center rounded-full border border-ink/20 text-ink transition hover:bg-ink/10"
              >
                <ArrowRightIcon size={16} className="rotate-180 transition-transform duration-300 group-hover:-translate-x-0.5" />
              </button>
            )}
            <span className="mx-auto grid size-14 place-items-center rounded-full border border-ink/20 text-ink">
              <HeadphonesIcon />
            </span>
            <h2 id="son-titre" className="title-spaced mt-5 text-xl leading-snug text-ink">
              Avec le son&nbsp;?
            </h2>
            <p id="son-texte" className="mt-3 leading-relaxed text-ink">
              Ce portfolio a sa propre musique, composée pour le voyage&nbsp;: un morceau par zone, calme et discret. Elle rend l’expérience plus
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
      </div>
    </dialog>
  );
}

/** Une façon de visiter : icône, nom, repères, ce qu'on y trouve, puis le geste pour y entrer (calé en bas) */
function Choice({ id, icon, title, meta, text, children }: { id: string; icon: ReactNode; title: string; meta: [string, string]; text: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col rounded-[1.5rem] border border-ink/10 bg-ink/[0.04] p-5 sm:rounded-2xl sm:p-6">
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
      <p className="mt-3.5 text-sm leading-relaxed text-ink-soft max-sm:hidden">{text}</p>
      <div className="mt-auto pt-4 sm:pt-5">{children}</div>
    </section>
  );
}
