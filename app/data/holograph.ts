import type { Book, Universe } from "../types";

/**
 * HOLOGRAPH' — site d'une marque de vêtements holographiques et métalliques, pensé en anti-design
 * (projet de début de M1). Repris de la présentation du projet (PDF) : note d'intention, moodboard, maquette.
 */
export const holographUniverse: Universe = {
  intro:
    "Briller, sortir des normes\u00a0: l'univers d'Holograph' emprunte au cyberpunk, à l'espace et au chrome. Les matières des vêtements deviennent des formes liquides et irisées, posées sur un noir profond où flottent des étoiles, et les typographies se heurtent au lieu de s'aligner.",
  logo: {
    src: "/projets/holograph/logo.webp",
    alt: "Logotype Holograph' en lettres gothiques blanches, terminé par une apostrophe",
    background: "#161616",
    wide: true,
    note: "Une lettre gothique pour une marque futuriste\u00a0: le décalage fait partie du choc.",
  },
  palette: [
    { name: "Noir", hex: "#161616", role: "Le fond\u00a0: le vide spatial" },
    { name: "Rose holographique", hex: "#FFA9FF", role: "Reflets, étoiles, formes" },
    { name: "Violet", hex: "#703383", role: "Profondeur, nébuleuses" },
    { name: "Rose", hex: "#EA7EBE", role: "Accents et titres" },
    { name: "Ambre", hex: "#DE900A", role: "Titres chauds" },
    { name: "Pêche", hex: "#F2C3AA", role: "Étoiles et lumière" },
  ],
  // Typographies (une gothique et une condensée) : à ajouter quand leurs fichiers seront dans le site
  fonts: [],
  motif: {
    label: "Moodboard",
    src: "/projets/holograph/moodboard.webp",
    alt: "Moodboard\u00a0: cinq pastilles de couleur, des tenues holographiques en ville et au coucher du soleil, un astronaute dans un nuage rose, une nébuleuse violette, des étoiles et des lunes, et les mots «\u00a0future/holographics\u00a0» et «\u00a0Clothing edition\u00a0»",
    text: "Mode holographique, néons de ville, nébuleuses, un astronaute\u00a0: les inspirations qui ont guidé le site, et les cinq teintes de la palette.",
  },
  photo: {
    label: "Maquette",
    src: "/projets/holograph/maquette.webp",
    alt: "Haut de la maquette\u00a0: le logo Holograph' en gothique, une navigation Shop, Brand, Contact, compte et panier, «\u00a0Now\u00a0» en gothique blanche, «\u00a0Future\u00a0» et «\u00a0clothes\u00a0» en grand, une forme chromée irisée et des étoiles",
    text: "Des titres qui se chevauchent, des mots posés à la verticale, du chrome liquide et des photos cadrées en biais. Seule la navigation reste sage\u00a0: on doit pouvoir acheter.",
  },
};

const slide = (n: number, title: string, text: string) => {
  const id = String(n).padStart(2, "0");
  return { src: `/projets/holograph/slides/${id}.webp`, mini: `/projets/holograph/slides/mini/${id}.webp`, title, text };
};

/** La présentation du projet, slide par slide (texte repris des slides pour les lecteurs d'écran) */
export const holographSlides: Book = {
  title: "La présentation, slide par slide",
  unit: "slide",
  chapters: [
    { title: "Moodboard", page: 3 },
    { title: "Maquette", page: 4 },
  ],
  pages: [
    slide(1, "Holograph'", "Couverture\u00a0: le nom Holograph' en lettres gothiques, une forme chromée et irisée, une lune violette et des étoiles pêche."),
    slide(
      2,
      "Présentation",
      "Holograph' est une marque de vêtements à l'esthétique futuriste et spatiale\u00a0: vestes, pantalons et autres pièces en matières holographiques et métalliques, pour se sentir unique, briller et affirmer son identité. Son site est pensé selon les principes de l'anti-\u2060design, qui privilégie la créativité, l'impact visuel et l'originalité, quitte à sacrifier certaines règles de lisibilité ou de structure\u00a0: provoquer chez l'utilisateur le choc visuel qu'on ressent en croisant quelqu'un habillé en Holograph'. Devise\u00a0: «\u00a0Ose briller. Sors des normes. Sois Holograph'.\u00a0»",
    ),
    slide(3, "Moodboard", "Cinq teintes (rose, violet, rose vif, ambre, pêche), des tenues holographiques en ville, un astronaute, une nébuleuse, des étoiles et des lunes, les mots «\u00a0future/holographics\u00a0» et «\u00a0Clothing edition\u00a0»."),
    slide(
      4,
      "Maquette",
      "La page d'accueil en deux colonnes\u00a0: «\u00a0Now\u00a0/ Future clothes\u00a0» sur une forme chromée, «\u00a0Our brand\u00a0» et «\u00a0anti-\u2060normalization\u00a0», puis «\u00a0Product\u00a0» et quatre collections (Quantum, Cybernetics, Hologram, Virtuality), et le pied de page.",
    ),
  ],
};
