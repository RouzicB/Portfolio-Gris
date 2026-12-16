import type { Metadata } from "next";
import EssentielPage from "../components/essentiel/EssentielPage";
import { projects, toCard } from "../data/projects";
import { site } from "../data/site";

export const metadata: Metadata = {
  title: "L'essentiel",
  description: `Le portfolio de ${site.name} en une page : profil, projets, parcours, aptitudes et contact, à lire en deux minutes.`,
  alternates: { canonical: "/essentiel" },
};

/** Le portfolio en une page, pour qui n'a pas le temps du voyage */
export default function Page() {
  // Seulement les champs des cartes, et le rôle tenu : le contenu des études de cas reste sur leurs pages
  return <EssentielPage projects={projects.map((p) => ({ ...toCard(p), role: p.role }))} />;
}
