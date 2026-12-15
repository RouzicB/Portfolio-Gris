// Mises en scène (mockups) des projets, pour les cartes de la galerie : public/projets/{slug}/mockup.webp
// Toutes suivent la même recette, pour rester cohérentes entre elles :
//   - un fond de papier pâle teinté des deux couleurs du projet (un halo de la seconde), le grain du site ;
//   - deux objets qui flottent sous le même angle (même perspective, même lumière, même ombre douce) :
//     le principal (navigateur, écran, feuille imprimée ou affiche) et un second, plus petit, devant
//     (téléphone, tablette, couverture du livret ou carte au logo).
// Le sujet reste centré et bas : la fenêtre des cartes est une arche (le haut est rogné en plein cintre).
// Couleurs : celles du projet (hues dans app/data/projects.ts), la plus soutenue d'abord.
// Usage : node scripts/mockups/build.mjs [slugs…]   (chemin de Chrome : variable CHROME, sinon les emplacements habituels)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, "../..");
const pub = (p) => pathToFileURL(resolve(root, "public", p)).href;

const chrome = [
  process.env.CHROME,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
]
  .filter(Boolean)
  .find((p) => existsSync(p));
if (!chrome) throw new Error("Chrome introuvable : indiquez son chemin dans la variable CHROME.");

/**
 * Objets d'une mise en scène :
 *   browser : fenêtre de navigateur (barre, trois points), l'image en haut de page
 *   screen  : écran à cadre sombre fin (présentation, interface)
 *   phone   : téléphone, coins très arrondis
 *   paper   : feuille imprimée (marge blanche fine), au format de l'image
 *   logo    : carte unie aux couleurs du projet, le logo au centre
 * `pos` : cadrage de l'image dans l'objet (object-position), `ratio` : largeur / hauteur de l'objet.
 */
const SCENES = {
  vibes: {
    hues: ["#121212", "#735AA2"],
    main: { kind: "browser", src: "projets/vibes/ecrans/01.webp", ratio: 16 / 10 },
    second: { kind: "phone", src: "projets/vibes/ecrans/03.webp", pos: "22% 0%" },
  },
  "pluies-de-juillet": {
    hues: ["#4B6E5B", "#F9D0DE"],
    main: { kind: "browser", src: "projets/pluies-de-juillet/ecrans/01.webp", ratio: 16 / 10 },
    second: { kind: "phone", src: "projets/pluies-de-juillet/ecrans/01.webp", pos: "80% 50%" },
  },
  holograph: {
    hues: ["#161616", "#FFA9FF"],
    main: { kind: "browser", src: "projets/holograph/maquette.webp", ratio: 16 / 10 },
    second: { kind: "logo", src: "projets/holograph/logo.webp", bg: "#161616", ratio: 1 },
  },
  "chronicles-of-elyndor": {
    hues: ["#16181D", "#D9A441"],
    main: { kind: "screen", src: "projets/elyndor/slides/01.webp", ratio: 16 / 9 },
    second: { kind: "screen", src: "projets/elyndor/maquette.webp", ratio: 930 / 581, small: 0.5 },
  },
  slift: {
    hues: ["#c14443", "#dfdfdf"],
    main: { kind: "paper", src: "projets/slift/charte/p01.webp", ratio: 16 / 9 },
    second: { kind: "logo", src: "projets/slift/logo-blanc.webp", bg: "#c14443", ratio: 1 },
  },
  bambou: {
    hues: ["#112D23", "#F5F6F5"],
    main: { kind: "paper", src: "projets/bambou/livret/02.webp", ratio: 1600 / 1135 },
    second: { kind: "paper", src: "projets/bambou/livret/01.webp", ratio: 1240 / 1759, small: 0.42 },
  },
  delta: {
    hues: ["#F3997B", "#F6EFE6"],
    main: { kind: "paper", src: "projets/delta/couverture.webp", ratio: 16 / 9 },
    second: { kind: "logo", src: "projets/delta/logo.svg", bg: "#F6EFE6", ratio: 1 },
  },
  "ia-robotique-industrielle": {
    hues: ["#2698D4", "#F7F8FA"],
    main: { kind: "paper", src: "projets/affiche-ia/details/01.webp", ratio: 1600 / 2262 },
    second: { kind: "paper", src: "projets/affiche-ia/details/02.webp", ratio: 1600 / 823, small: 0.5 },
  },
};

const W = 1600;
const H = 1280;

/** Taille d'un objet : le principal occupe ~62 % de la largeur (ou 70 % de la hauteur s'il est en hauteur) */
function sizeOf(o, main) {
  const r = o.kind === "phone" ? 9 / 19.5 : o.ratio;
  if (main) return r >= 1 ? { w: 1000, h: 1000 / r } : { w: 760 * r, h: 760 };
  const k = o.small ?? (o.kind === "phone" ? 0.62 : o.kind === "logo" ? 0.34 : 0.4);
  if (o.kind === "phone") return { w: 640 * k * (9 / 19.5) * 1.6, h: 640 * k * 1.6 };
  return r >= 1 ? { w: 1000 * k, h: (1000 * k) / r } : { w: 760 * k * r * 1.5, h: 760 * k * 1.5 };
}

function objectHtml(o, { w, h }) {
  const img = (fit = "cover") =>
    `<img src="${pub(o.src)}" style="width:100%;height:100%;object-fit:${fit};object-position:${o.pos ?? "50% 0%"};display:block">`;
  if (o.kind === "browser")
    return `<div class="obj browser" style="width:${w}px;height:${h}px"><div class="bar"><i></i><i></i><i></i><span></span></div><div class="view">${img()}</div></div>`;
  if (o.kind === "screen") return `<div class="obj screen" style="width:${w}px;height:${h}px">${img()}</div>`;
  if (o.kind === "phone") return `<div class="obj phone" style="width:${w}px;height:${h}px"><div class="view">${img()}</div></div>`;
  if (o.kind === "logo")
    return `<div class="obj logo" style="width:${w}px;height:${h}px;background:${o.bg}"><img src="${pub(o.src)}" style="width:62%;height:62%;object-fit:contain"></div>`;
  return `<div class="obj paper" style="width:${w}px;height:${h}px">${img("cover")}</div>`;
}

function page(scene) {
  const [h0, h1] = scene.hues;
  const main = sizeOf(scene.main, true);
  const second = sizeOf(scene.second, false);
  // Principal un peu à gauche et bas ; le second devant, à droite, plus bas encore
  const mx = W / 2 - main.w / 2 - 70;
  const my = H * 0.6 - main.h / 2;
  const sx = Math.min(W - second.w - 150, mx + main.w - second.w * 0.45);
  const sy = Math.min(H - second.h - 70, my + main.h - second.h * 0.62);
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${W}px; height: ${H}px; overflow: hidden; }
  body {
    position: relative;
    background:
      radial-gradient(48% 42% at 58% 52%, color-mix(in srgb, ${h1} 34%, transparent), transparent 72%),
      radial-gradient(70% 60% at 30% 110%, color-mix(in srgb, ${h0} 22%, transparent), transparent 70%),
      linear-gradient(170deg, color-mix(in srgb, ${h0} 10%, #f4f1ec), color-mix(in srgb, ${h0} 24%, #e9e4dd));
  }
  .stage { position: absolute; inset: 0; perspective: 2600px; perspective-origin: 50% 40%; }
  .tilt { position: absolute; transform-style: preserve-3d; transform: rotateX(9deg) rotateY(-17deg) rotateZ(1.5deg); }
  .obj { position: relative; overflow: hidden; background: #fff;
    box-shadow: 0 2px 0 rgba(255,255,255,.35) inset, 0 70px 90px -40px rgba(30,22,16,.55), 0 24px 34px -14px rgba(30,22,16,.35); }
  .browser { border-radius: 16px; background: #f7f6f4; }
  .browser .bar { height: 38px; display: flex; align-items: center; gap: 8px; padding: 0 16px; background: #efedea; }
  .browser .bar i { width: 11px; height: 11px; border-radius: 50%; background: #d6d1cb; }
  .browser .bar span { margin-left: 18px; height: 18px; width: 36%; border-radius: 9px; background: #e2ded9; }
  .browser .view { position: absolute; inset: 38px 0 0; }
  /* Rayons emboîtés : cadre 18px, marge 10px, image 8px */
  .screen { border-radius: 18px; background: #121212; padding: 10px; }
  .screen img { border-radius: 8px; }
  .phone { border-radius: 44px; background: #121212; padding: 11px; }
  .phone .view { width: 100%; height: 100%; border-radius: 33px; overflow: hidden; }
  .paper { border-radius: 4px; padding: 0; }
  .logo { border-radius: 22px; display: grid; place-items: center; }
  /* Ombre portée au sol, très douce */
  .ground { position: absolute; border-radius: 50%; filter: blur(38px); background: rgba(40,28,20,.28); }
  .grain { position: absolute; inset: 0; opacity: .5; mix-blend-mode: multiply; pointer-events: none;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.3 0 0 0 0 0.28 0 0 0 0 0.26 0 0 0 0.35 -0.12'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23g)'/%3E%3C/svg%3E"); }
  /* Petit losange de pigment, comme les pierres de clé du site */
  .gem { position: absolute; width: 18px; height: 18px; rotate: 45deg; background: ${h1}; box-shadow: 0 0 24px ${h1}; opacity: .85; }
  </style></head><body>
  <div class="ground" style="left:${mx + 40}px;top:${my + main.h + 40}px;width:${main.w}px;height:70px"></div>
  <div class="stage">
    <div class="tilt" style="left:${mx}px;top:${my}px">${objectHtml(scene.main, main)}</div>
    <div class="tilt" style="left:${sx}px;top:${sy}px;transform:rotateX(9deg) rotateY(-17deg) rotateZ(1.5deg) translateZ(120px)">${objectHtml(scene.second, second)}</div>
  </div>
  <span class="gem" style="left:${mx - 30}px;top:${my - 70}px"></span>
  <div class="grain"></div>
  </body></html>`;
}

const wanted = process.argv.slice(2);
const slugs = wanted.length ? wanted : Object.keys(SCENES);
const work = mkdtempSync(join(tmpdir(), "mockups-"));
sharp.cache(false);
for (const slug of slugs) {
  const scene = SCENES[slug];
  if (!scene) throw new Error(`Pas de mise en scène pour « ${slug} »`);
  const html = join(work, `${slug}.html`);
  const png = join(work, `${slug}.png`);
  writeFileSync(html, page(scene));
  execFileSync(
    chrome,
    [
      "--headless=new",
      "--disable-gpu",
      "--allow-file-access-from-files",
      "--virtual-time-budget=4000",
      "--hide-scrollbars",
      `--window-size=${W},${H}`,
      `--screenshot=${png}`,
      pathToFileURL(html).href,
    ],
    { stdio: ["ignore", "ignore", "ignore"] },
  );
  const dir = slug === "chronicles-of-elyndor" ? "elyndor" : slug === "ia-robotique-industrielle" ? "affiche-ia" : slug;
  await sharp(png).resize({ width: 1200 }).webp({ quality: 82 }).toFile(resolve(root, "public/projets", dir, "mockup.webp"));
  console.log(`${slug} : public/projets/${dir}/mockup.webp`);
}
rmSync(work, { recursive: true, force: true });
