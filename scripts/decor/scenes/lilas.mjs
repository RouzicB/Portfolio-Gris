// Projets — le lac miroir, au crépuscule. Des chaînes de montagnes lilas très pâles, en grands aplats lavés, se
// reflètent dans une eau immobile ; une brume rose entre les chaînes. Une îlette et son arbre en fleurs à droite.
// Peu d'éléments, beaucoup d'air : les cartes des projets passent au milieu.
// Inspiration : les lacs de Neva (même studio que GRIS), sans en reprendre aucune scène ni aucun personnage.
import { blob, brush, canvas, rng } from "../paint.mjs";

export const SEED = 29;

/** Ligne d'eau : l'axe du miroir */
const WL = 600;

const f1 = (n) => n.toFixed(1);

/**
 * Crête d'une chaîne. Une silhouette d'ensemble d'abord : chaque sommet (x, y, demi-largeur à gauche, à droite,
 * creusement) descend en pentes creusées (`peak` : plus le creusement est fort, plus la pointe est raide et le pied
 * long) ou arrondies (`hill`). Puis un relief léger, par déplacement du point milieu : chaque segment est coupé
 * en deux et son milieu monte ou descend d'une part de sa longueur. Le relief est plus marqué en altitude.
 */
function ridge(peaks, { base, rough = 0.3, profile = "peak", seed }) {
  const r = rng(seed);
  const env = (x) => {
    let h = 0;
    for (const [px, py, wl, wr, e = 1.35] of peaks) {
      const t = Math.abs(x - px) / (x < px ? wl : wr);
      if (t < 1) h = Math.max(h, (base - py) * (profile === "hill" ? (1 - t * t) ** 1.6 : (1 - t) ** e));
    }
    return h;
  };
  const xs = new Set();
  for (let x = -80; x <= 1680; x += 96) xs.add(x);
  peaks.forEach(([px]) => xs.add(px));
  let pts = [...xs].sort((a, b) => a - b).map((x) => [x, env(x)]);
  for (let pass = 0; pass < 6; pass++) {
    const next = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [x0, h0] = pts[i - 1];
      const [x1, h1] = pts[i];
      const len = x1 - x0;
      if (len > 6) {
        const hm = (h0 + h1) / 2;
        const k = 0.25 + 0.75 * Math.min(1, hm / 150);
        next.push([(x0 + x1) / 2, Math.max(0, hm + (r() - 0.5) * len * rough * k)]);
      }
      next.push(pts[i]);
    }
    pts = next;
  }
  return pts.map(([x, h]) => [x, base - h]);
}

const shape = (pts, bottom) => `M${pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join("L")}L1680 ${bottom}L-80 ${bottom}Z`;

export default function scene({ portrait = false } = {}) {
  const c = canvas(SEED);
  const { rand } = c;
  const out = [];
  const add = (s) => out.push(s);

  // ── Ciel : trois nuages roses dilués, à côté du soleil, jamais dessus ──
  add(`<path d="${blob(860, 96, 400, 48, { seed: 11, lumps: 11 })}" fill="#f7c6e6" opacity="0.5" filter="url(#bloom)"/>`);
  add(`<path d="${blob(300, 150, 360, 42, { seed: 13, lumps: 10 })}" fill="#ffffff" opacity="0.4" filter="url(#bloom)"/>`);
  add(`<path d="${blob(1240, 330, 300, 30, { seed: 14 })}" fill="#f9d6ee" opacity="0.45" filter="url(#bloom)"/>`);

  // ── Les chaînes de montagnes (peintes une fois, puis reprises à l'envers dans le lac) ──
  const range = [];
  const put = (s) => range.push(s);
  // Une chaîne : sous-couche opaque, puis un lavis plus soutenu sur les crêtes, qui pâlit dans la brume du pied
  const layer = (pts, { under, top, bottom, mid = 0.55 }) => {
    const d = shape(pts, WL + 6);
    put(`<path d="${d}" fill="${under}" filter="url(#solid)"/>`);
    put(`<path d="${d}" fill="${c.linear([[0, top], [mid, top, 0.75], [1, bottom]])}" filter="url(#wash)"/>`);
  };

  // 1. Les plus hautes, presque la couleur du ciel : un grand massif au centre droit, un à gauche, un au bord droit
  const far = ridge(
    [
      [250, 232, 380, 260, 1.3],
      [800, 318, 170, 140, 1.6],
      [1010, 172, 320, 360, 1.3],
      [1490, 252, 220, 300, 1.45],
    ],
    { base: WL, rough: 0.3, seed: 21 },
  );
  layer(far, { under: "#e6dcf6", top: "#dacdf3", bottom: "#f4e4f5" });
  // Brume rose au pied des hauts sommets : la lueur du crépuscule
  put(`<path d="${blob(800, 424, 920, 66, { seed: 31, lumps: 13 })}" fill="#f8cdea" opacity="0.75" filter="url(#bloom)"/>`);

  // 2. Seconde chaîne, un ton plus soutenu, plus basse
  const mid = ridge(
    [
      [60, 388, 320, 220, 1.5],
      [470, 364, 240, 320, 1.25],
      [1230, 356, 220, 320, 1.3],
      [1620, 392, 260, 260, 1.5],
    ],
    { base: WL, rough: 0.26, seed: 22 },
  );
  layer(mid, { under: "#d4c8f2", top: "#cbbcef", bottom: "#e6d7f5" });
  put(`<path d="${blob(760, 506, 960, 42, { seed: 32, lumps: 13 })}" fill="#f6d4ee" opacity="0.6" filter="url(#bloom)"/>`);

  // 3. Collines proches, basses et rondes
  const near = ridge(
    [
      [-20, 486, 240, 280],
      [420, 512, 300, 240],
      [1100, 500, 300, 280],
      [1500, 478, 260, 280],
    ],
    { base: WL, rough: 0.14, profile: "hill", seed: 24 },
  );
  layer(near, { under: "#c1afec", top: "#b7a3e8", bottom: "#c8b8ee", mid: 0.7 });

  // 4. La rive : une bande basse, la plus soutenue, où l'eau commence
  const shore = ridge([[-200, 578, 900, 900], [900, 584, 700, 700], [1700, 574, 600, 600]], { base: WL, rough: 0.08, profile: "hill", seed: 28 });
  put(`<path d="${shape(shore, WL + 2)}" fill="#a28dde" filter="url(#wash-solid)"/>`);

  const rangeSvg = range.join("\n");
  add(rangeSvg);

  // ── Le lac : un dégradé d'eau (rose à la rive, lavande au loin), le reflet des chaînes, quelques rides de lumière ──
  add(`<rect x="-80" y="${WL}" width="1760" height="${940 - WL}" fill="${c.linear([[0, "#efd2ee"], [0.45, "#ddd2f5"], [1, "#c9c6f1"]])}"/>`);
  add(`<g transform="matrix(1 0 0 -1 0 ${2 * WL})" opacity="0.85">${rangeSvg}</g>`);
  // L'eau voile un peu le reflet en s'éloignant de la rive
  add(`<rect x="-80" y="${WL}" width="1760" height="${940 - WL}" fill="${c.linear([[0, "#cdc6f2", 0.08], [0.6, "#c9c6f1", 0.3], [1, "#c6c3f0", 0.55]])}"/>`);
  // Brume posée sur l'eau, contre la rive
  add(`<path d="${blob(800, WL + 6, 980, 16, { seed: 41, lumps: 14 })}" fill="#fbe6f4" opacity="0.55" filter="url(#bloom)"/>`);
  // Rides : quelques longs reflets clairs, plus serrés près de la rive
  const ripples = Array.from({ length: 9 }, (_, i) => {
    const t = i / 9;
    return { t, y: WL + 14 + t ** 1.6 * 280 + rand() * 6, w: 90 + rand() * 200 * (0.5 + t), x: -40 + rand() * 1600 };
  });
  add(`<g fill="#ffffff" filter="url(#ink-wet)">${ripples
    .map(({ x, y, w, t }, i) => `<path d="${brush([[x, y], [x + w / 2, y - 0.6], [x + w, y]], { w: 1.2 + t * 1.6, seed: 50 + i, peak: 0.5, start: 0.1, end: 0.1 })}" opacity="${(0.5 - t * 0.2).toFixed(2)}"/>`)
    .join("")}</g>`);

  // ── L'îlette et son arbre en fleurs (à droite ; au centre droit sur téléphone), reflétés dans l'eau ──
  const IX = portrait ? 962 : 1398;
  const IY = WL + 92;
  const isle = `M${IX - 100} ${IY}C${IX - 74} ${IY - 12} ${IX - 36} ${IY - 22} ${IX - 4} ${IY - 22}C${IX + 30} ${IY - 22} ${IX + 64} ${IY - 12} ${IX + 96} ${IY}Z`;
  // L'arbre se construit du pied vers les fleurs : le tronc se partage en deux charpentières, qui portent des rameaux.
  // Chaque branche part de l'intérieur de celle qui la porte (pas de jour à la jointure), à la largeur qu'elle a là
  const trunk = [[IX + 5, IY - 14], [IX + 3, IY - 44], [IX - 1, IY - 68], [IX - 4, IY - 82]];
  const boughs = [
    // Charpentière de gauche, et la charpentière centrale qui monte jusqu'au sommet de la couronne
    { pts: [[IX - 3, IY - 74], [IX - 18, IY - 96], [IX - 40, IY - 112], [IX - 64, IY - 124]], w: 6.6 },
    { pts: [[IX - 4, IY - 74], [IX + 3, IY - 102], [IX + 7, IY - 130], [IX + 4, IY - 160]], w: 6.4 },
    // Rameaux
    { pts: [[IX - 22, IY - 99], [IX - 28, IY - 120], [IX - 36, IY - 142]], w: 3.8 },
    { pts: [[IX + 4, IY - 106], [IX + 22, IY - 118], [IX + 46, IY - 128]], w: 3.8 },
    { pts: [[IX + 7, IY - 128], [IX + 20, IY - 144], [IX + 30, IY - 156]], w: 2.6 },
  ];
  // Bouquets de fleurs (centre, demi-largeur, demi-hauteur) : chacun est posé au bout d'une branche, qui y entre
  const clusters = [
    [IX - 66, IY - 130, 28, 19],
    [IX - 36, IY - 150, 30, 20],
    [IX + 2, IY - 166, 34, 22],
    [IX + 48, IY - 134, 28, 19],
    [IX + 32, IY - 158, 20, 14],
  ];
  // Derrière les branches, la masse de la couronne dans l'ombre : elle relie les bouquets, et le bois passe devant
  const back = [...clusters, [IX - 18, IY - 146, 26, 16], [IX + 22, IY - 142, 22, 14], [IX - 52, IY - 138, 20, 13]];
  const lumps = (list, { dx = 0, dy = 0, k = 1, seed }) =>
    list.map(([x, y, rx, ry], i) => `<path d="${blob(x + rx * dx, y + ry * dy, rx * k, ry * k, { seed: seed + i, lumps: 9 })}"/>`).join("");
  const tree = () =>
    `<path d="${isle}" fill="#9d88d8" filter="url(#wash-solid)"/>
    <g fill="#d99bd1" filter="url(#wash-solid)">${lumps(back, { dx: 0.06, dy: 0.14, k: 1.02, seed: 150 })}</g>
    <g fill="#65559c" filter="url(#ink-wet)">
      <path d="${brush(trunk, { w: 11, start: 1, end: 0.6, peak: 0.05, seed: 93, jitter: 0.03 })}"/>
      ${boughs.map(({ pts, w }, i) => `<path d="${brush(pts, { w, start: 1, end: 0.3, peak: 0.05, seed: 94 + i, jitter: 0.03 })}"/>`).join("")}
    </g>
    <g fill="#ebb3dd" filter="url(#wash-solid)">${lumps(clusters, { k: 0.92, seed: 120 })}</g>
    <g fill="#f8d6ec" opacity="0.9" filter="url(#wash-wet)">${lumps(clusters, { dx: -0.22, dy: -0.3, k: 0.55, seed: 130 })}</g>`;
  // Le reflet d'abord, plus pâle, coupé par deux rides
  add(`<g transform="matrix(1 0 0 -1 0 ${2 * IY})" opacity="0.38">${tree()}</g>`);
  add(`<g fill="#e2dbf7" opacity="0.8" filter="url(#ink-wet)">${[30, 96].map((dy, i) => `<path d="${brush([[IX - 120 + i * 10, IY + dy], [IX - 10, IY + dy + 0.5], [IX + 110 - i * 14, IY + dy]], { w: 2.2, seed: 100 + i, peak: 0.5, start: 0.1, end: 0.1 })}"/>`).join("")}</g>`);
  add(tree());
  // Quelques pétales tombés sur l'eau, près de l'îlette
  const fallen = [[IX - 150, IY + 18], [IX - 112, IY + 34], [IX - 60, IY + 22], [IX + 70, IY + 28], [IX - 186, IY + 46]];
  add(`<g fill="#eeb2da" opacity="0.8" filter="url(#wash)">${fallen.map(([x, y], i) => `<path d="${blob(x, y, 4.2, 1.6, { seed: 200 + i, lumps: 5 })}"/>`).join("")}</g>`);

  return { body: out.join("\n"), defs: c.defs.join("") };
}
