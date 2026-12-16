import { site } from "../../data/site";

/**
 * Portrait dans une fenêtre en arche (Profil, page L'essentiel), comme les ruines des décors : pierre de clé, moulure,
 * un astre cerclé au sommet et un petit relief hachuré à la teinte du décor. Sans photo, un monogramme.
 */
export default function Portrait({ className = "w-40 sm:w-48 lg:w-56", sizes = "(max-width: 767px) 160px, 320px" }: { className?: string; sizes?: string }) {
  const initials = site.name
    .split(" ")
    .map((w) => w[0])
    .join("");
  return (
    <div className={`veil relative rounded-b-3xl arch p-2 ${className}`}>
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
              sizes={sizes}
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
