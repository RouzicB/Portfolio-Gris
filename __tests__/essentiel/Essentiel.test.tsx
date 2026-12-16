import { render, screen, within } from "@testing-library/react";
import EssentielLink from "@/app/components/layouts/EssentielLink";
import EssentielPage from "@/app/components/essentiel/EssentielPage";
import { highlights } from "@/app/data/essentiel";
import { icons } from "@/app/components/icons/GrisIcons";
import { projects, toCard } from "@/app/data/projects";
import { site } from "@/app/data/site";

const mockPath = { value: "/" };
jest.mock("next/navigation", () => ({ usePathname: () => mockPath.value }));

const cards = projects.map((p) => ({ ...toCard(p), role: p.role }));

describe("L'essentiel", () => {
  it("donne accès à la page depuis l'accueil et les autres pages", () => {
    for (const path of ["/", "/cv", "/projets/lokali"]) {
      mockPath.value = path;
      const { unmount } = render(<EssentielLink />);
      expect(screen.getByRole("link", { name: /L'essentiel/ })).toHaveAttribute("href", "/essentiel");
      unmount();
    }
  });

  it("masque le lien sur la page elle-même", () => {
    mockPath.value = "/essentiel";
    const { container } = render(<EssentielLink />);
    expect(container).toBeEmptyDOMElement();
  });

  it("résume le profil avec les gestes utiles : CV, e-mail, LinkedIn", () => {
    mockPath.value = "/essentiel";
    render(<EssentielPage projects={cards} />);
    expect(screen.getByRole("heading", { level: 1, name: site.name })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Télécharger le CV/ })).toHaveAttribute("href", expect.stringContaining(site.cv));
    screen.getAllByRole("link", { name: /Écrire un e-mail/ }).forEach((a) => expect(a).toHaveAttribute("href", `mailto:${site.email}`));
    expect(screen.getAllByRole("link", { name: /LinkedIn/ })[0]).toHaveAttribute("href", site.socials[0].href);
    expect(screen.getByRole("button", { name: "Copier l'adresse" })).toBeInTheDocument();
  });

  it("mène à chaque étude de cas", () => {
    render(<EssentielPage projects={cards} />);
    const list = screen.getByRole("region", { name: /Projets/ });
    projects.forEach((p) => {
      expect(within(list).getByRole("link", { name: new RegExp(p.title) })).toHaveAttribute("href", `/projets/${p.slug}`);
    });
  });

  it("référence uniquement des icônes existantes", () => {
    highlights.forEach((h) => expect(icons[h.icon]).toBeDefined());
  });
});
