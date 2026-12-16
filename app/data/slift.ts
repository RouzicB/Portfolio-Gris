import type { Universe } from "../types";

/** SLIFT — univers graphique, repris de la charte : la précision, un contraste marqué, un seul signal de couleur */
export const sliftUniverse: Universe = {
  intro:
    "Une salle tournée vers la performance demande une identité sans excès\u00a0: des lignes nettes, un contraste marqué et un seul signal de couleur, le rouge. Du logo à la signalétique, tout part d'une même intention\u00a0: la précision.",
  logo: {
    src: "/projets/slift/logo-blanc.webp",
    alt: "Logotype SLIFT\u00a0: trois sommets stylisés au-\u2060dessus du mot SLIFT en lettres compactes et anguleuses",
    background: "#C14443",
    glyphFont: "'Righteous', sans-\u2060serif",
    glyphs: [
      { letter: "Sommets", meaning: "Un pictogramme montagneux\u00a0: l'ascension, le dépassement." },
      { letter: "Lettres", meaning: "Une typographie compacte et anguleuse, comme une prise." },
      { letter: "Triangle", meaning: "Asymétrique, il rappelle les volumes d'un mur de bloc." },
    ],
    note: "Quatre traitements (plein rouge, rouge clair, noir, contour)\u00a0; le favicon garde les seuls sommets.",
  },
  palette: [
    { name: "Blanc", hex: "#FDFDFD", role: "Fonds clairs, respiration" },
    { name: "Gris", hex: "#DFDFDF", role: "Structure et fonds secondaires" },
    { name: "Noir", hex: "#1E1E1E", role: "Textes et structure" },
    { name: "Rouge", hex: "#C14443", role: "Le signal\u00a0: logo, titres, boutons (10 à 15 %)" },
    { name: "Rouge clair", hex: "#DE5856", role: "En soutien\u00a0: survol, dégradés" },
  ],
  fonts: [
    { name: "Righteous", family: "'Righteous', sans-\u2060serif", role: "Titres et temps forts", use: "Condensée, aux angles marqués\u00a0: elle fait écho à la verticalité du mur. Jamais plus d'une ligne." },
    { name: "Kumbh Sans", family: "'Kumbh Sans', sans-\u2060serif", role: "Texte courant", use: "Géométrique et confortable pour les contenus longs, jamais sous 14 px à l'écran ni 9 pt à l'impression." },
  ],
  motif: {
    src: "/projets/slift/motif.webp",
    alt: "Motif\u00a0: de grands triangles blancs aux angles arrondis qui découpent une photo en noir et blanc d'un mur d'escalade",
    text: "Des triangles asymétriques dérivés du logo, posés en rupture sur la photo comme sur la couverture de la charte. Leur opacité peut baisser, jamais leur géométrie\u00a0: le motif ne recompose rien librement.",
  },
  photo: {
    src: "/projets/slift/photo.webp",
    alt: "Photographie\u00a0: un mur d'escalade aux prises rouges et à la texture marquée, cadré serré dans un triangle",
    text: "Noir et blanc contrasté ou teintes désaturées, relevés par le rouge\u00a0; cadrages serrés sur les prises, les mains, la texture du mur\u00a0: le geste plutôt que la mise en scène.",
  },
};
