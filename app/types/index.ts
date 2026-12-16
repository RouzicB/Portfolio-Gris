import type { BrandName } from "../components/icons/BrandIcons";
/**
 * Ambiance du décor : chaque section en emprunte une, le scroll les mélange.
 * « lilas » (Projets) sert aussi de décor à la page L'essentiel, « gris » (Accueil) à la page Crédits.
 */
export type StageId = "gris" | "rouge" | "vert" | "bleu" | "jaune" | "lilas" | "encre";

/** Soleil (ou lune) : position en % de l'écran, taille en px */
export interface Sun {
  x: number;
  y: number;
  size: number;
}

/** Identifiant de section (ancre #section-…) */
export type SectionId = "accueil" | "profil" | "convictions" | "aptitudes" | "parcours" | "projets" | "contact";

/** Nom d'icône du jeu d'icônes maison (voir components/icons/GrisIcons.tsx) */
export type IconName =
  | "accueil"
  | "profil"
  | "methode"
  | "aptitudes"
  | "parcours"
  | "projets"
  | "contact"
  | "credits"
  | "lieu"
  | "langue"
  | "formation"
  | "statut"
  | "recherche"
  | "conception"
  | "interface"
  | "outils";

/** Palette appliquée à toute la page */
export interface Palette {
  skyTop: string;
  skyBottom: string;
  accent: string;
  ink: string;
  inkSoft: string;
  veil: string;
  washNear: string;
  washFar: string;
  sun: string;
}

export interface Section {
  id: SectionId;
  /** Libellé court (navigation) */
  label: string;
  /** Titre affiché */
  title: string;
  /** Phrase d'introduction */
  intro: string;
  icon: IconName;
  /** Ambiance du décor */
  stage: StageId;
  /** Soleil de la section */
  sun: Sun;
}

/**
 * Arborescence du parcours (même logique que le portfolio principal, posée à l'horizontale) :
 * start = point de départ, step = étape, choice = décision qui ouvre des branches,
 * current = étape en cours, locked = chemin non emprunté, future = prochain chapitre.
 */
export type FlowKind = "start" | "step" | "choice" | "current" | "locked" | "future";

export interface FlowNode {
  id: string;
  kind: FlowKind;
  title: string;
  /** Libellé court affiché sur la carte (le titre complet est dans le détail) */
  short?: string;
  /** Lieu / établissement / entreprise */
  place?: string;
  period?: string;
  text: string;
  /** Formation ou expérience professionnelle (icône, couloir) */
  domain?: "formation" | "work";
  tags?: string[];
  /** Colonne (le temps, de gauche à droite) et couloir (0 = formation, 1 = expériences, 2 = chemins non empruntés) */
  col: number;
  row: number;
}

export interface FlowEdge {
  from: string;
  to: string;
}

export interface FlowChapter {
  id: string;
  title: string;
  /** Colonnes couvertes [première, dernière] */
  cols: readonly [number, number];
}

export interface Conviction {
  title: string;
  /** Une phrase, courte : la carte se lit d'un coup d'œil */
  text: string;
  /** Pictogramme de la carte (à la place d'un numéro : ces partis pris n'ont pas d'ordre) */
  icon: IconName;
  /** Le projet où ce parti pris s'est vérifié */
  proof: { slug: string; title: string };
}

/** Galerie d'un projet : design d'interfaces et UX/UI, ou application développée */
export type ProjectCategory = "design" | "dev";

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  context: string;
  year: number;
  role: string;
  duration: string;
  summary: string;
  problem: string;
  solution: string;
  learnings: string[];
  outcomes: { value: string; label: string }[];
  tags: string[];
  tools: string[];
  /** Étapes de la démarche */
  process: { title: string; text: string }[];
  /** Deux teintes pour la vignette peinte */
  hues: [string, string];
  /** Ambiance du décor de la page projet */
  stage: StageId;
  link?: string;
  /** Image réelle du projet : remplace la vignette peinte (cartes, en-tête de l'étude de cas) */
  cover?: string;
  /** Vignette des cartes (logo détouré, pictogramme…) : centrée en entier sur la première teinte du projet */
  thumb?: string;
  /** Mockup photo du projet pour les cartes de la galerie (scripts/mockups/photo.mjs) : prime sur la vignette */
  mockup?: string;
  /** Document du projet (charte, rapport…) feuilletable page par page dans l'étude de cas */
  book?: Book;
  /** Courtes vidéos de démonstration (applications internes : données fictives) */
  videos?: ProjectVideo[];
  /** Univers graphique (projets de marque) : logotype, couleurs, typographies, motif, photographie */
  universe?: Universe;
  /** Libellé du lien externe (par défaut « Voir le projet ») */
  linkLabel?: string;
  /** Ambiance de la page aux couleurs du projet : remplace les couleurs du décor `stage` */
  theme?: SceneTheme;
}

/**
 * Couleurs d'une page à part : `palette` remplace tout ou partie de l'ambiance (ciel, encre, voile, accent…) ;
 * `tint` reteinte les dessins du décor (mode de fusion « color » : la teinte change, les valeurs restent).
 */
/** Ce qu'une carte de projet affiche (galerie, études voisines) : le reste de l'étude de cas ne quitte pas le serveur */
export type ProjectCard = Pick<Project, "slug" | "title" | "category" | "context" | "year" | "summary" | "hues" | "thumb" | "cover" | "mockup">;

export interface SceneTheme {
  palette?: Partial<Palette>;
  tint?: string;
  /** Force de la reteinte, de 0 à 1 (0,5 par défaut) */
  tintOpacity?: number;
}

/** Un des deux profils (designer, développeur web) : savoir-faire décrits par ce qu’on livre, sans niveau chiffré */
export interface SkillProfile {
  id: "design" | "dev";
  /** Petit libellé au-dessus du nom (« Côté design ») */
  side: string;
  name: string;
  icon: IconName;
  pitch: string;
  skills: { name: string; detail: string }[];
  tools: { name: string; brand: BrandName }[];
}

/** Document feuilletable : une image par page, chapitres pour s'y rendre, texte de chaque page pour les lecteurs d'écran */
export interface Book {
  title: string;
  /** Ce qu'on feuillette : les pages d'un document (par défaut) ou les écrans d'une interface */
  unit?: "page" | "double-page" | "écran" | "slide" | "détail";
  /** Le document d'origine, à ouvrir en entier */
  pdf?: string;
  /** Chapitres : titre et numéro de leur première page (à partir de 1) ; peut être vide */
  chapters: { title: string; page: number }[];
  pages: { src: string; mini: string; title: string; text?: string }[];
}

/** Vidéo de démonstration d'une étude de cas */
export interface ProjectVideo {
  /** Fichier MP4 dans public/projets/{slug}/ */
  src: string;
  /** Image affichée avant la lecture */
  poster: string;
  title: string;
  /** Ce que montre la vidéo (lu aussi par les lecteurs d'écran) */
  text: string;
  /** Durée affichée, ex. « 0:22 » */
  duration: string;
}

/** Univers graphique d'une marque, présenté dans son étude de cas */
export interface Universe {
  intro: string;
  logo?: {
    src: string;
    alt: string;
    /** Fond sur lequel le logo est posé (celui de la marque) */
    background: string;
    /** Les éléments du logotype et leur sens (une lettre, un mot…), écrits dans `glyphFont` */
    glyphs?: { letter: string; meaning: string }[];
    glyphFont?: string;
    note?: string;
    /** Logotype tout en largeur (titre sur plusieurs mots) : affiché plus grand */
    wide?: boolean;
    /** Couleur des repères posés sur `background` (blanc par défaut ; à foncer sur un fond clair) */
    foreground?: string;
  };
  palette: { name: string; hex: string; role: string }[];
  /** `family` : la famille CSS chargée pour le spécimen */
  fonts: { name: string; family: string; role: string; use: string }[];
  motif?: UniverseImage;
  photo?: UniverseImage;
}

/** Image de l'univers (motif, photographie…) ; `label` remplace le libellé par défaut,
 *  `background` affiche l'image en entier (sans recadrage) sur ce fond */
export interface UniverseImage {
  src: string;
  alt: string;
  text: string;
  label?: string;
  background?: string;
}
