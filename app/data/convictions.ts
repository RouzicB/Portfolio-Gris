import type { Conviction } from "../types";

/**
 * Convictions : pas une recette en étapes, mais quelques partis pris, sans ordre.
 * Chacun renvoie au projet où il s'est vérifié (titre recopié ici pour ne pas embarquer tous les projets côté client).
 */
export const convictions: Conviction[] = [
  {
    title: "La structure avant l'habillage",
    text: "Contenus, parcours et hiérarchie d'abord\u00a0; l'ambiance vient ensuite.",
    icon: "interface",
    proof: { slug: "pluies-de-juillet", title: "Pluies de Juillet" },
  },
  {
    title: "Penser à ceux qu'on oublie",
    text: "Une interface réussie marche pour tout le monde, quelle que soit la façon de lire ou de naviguer.",
    icon: "profil",
    proof: { slug: "chronicles-of-elyndor", title: "Elyndor" },
  },
  {
    title: "Dire l'essentiel",
    text: "Moins d'éléments, moins de mots\u00a0: ce qui reste doit compter.",
    icon: "langue",
    proof: { slug: "delta", title: "Delta" },
  },
  {
    title: "Casser les règles, en connaissance de cause",
    text: "Connaître les conventions pour savoir quand les enfreindre.",
    icon: "recherche",
    proof: { slug: "holograph", title: "Holograph'" },
  },
  {
    title: "Développer mes propres designs",
    text: "Mes maquettes arrivent en ligne telles que je les ai pensées.",
    icon: "outils",
    proof: { slug: "vibes", title: "Vibes" },
  },
];
