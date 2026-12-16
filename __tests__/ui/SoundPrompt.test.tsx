import { act, fireEvent, render, screen } from "@testing-library/react";
import SoundPrompt from "@/app/components/layouts/SoundPrompt";

const mockPath = { value: "/" };
jest.mock("next/navigation", () => ({ usePathname: () => mockPath.value }));

const play = jest.fn();
jest.mock("@/app/lib/ambient", () => ({ ambient: () => ({ play }) }));

// jsdom ne connaît pas encore les fenêtres modales natives
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

beforeEach(() => {
  jest.useFakeTimers();
  window.localStorage.clear();
  window.sessionStorage.clear();
  play.mockClear();
});

afterEach(() => jest.useRealTimers());

/** Monte la fenêtre sur une page et laisse passer son délai d'ouverture */
function open(path: string) {
  mockPath.value = path;
  const view = render(<SoundPrompt />);
  act(() => {
    jest.advanceTimersByTime(800);
  });
  return { ...view, dialog: view.container.querySelector("dialog")! };
}

describe("Fenêtre d'entrée", () => {
  it("propose d'abord à l'accueil le voyage ou L'essentiel, sans parler du son", () => {
    const { dialog } = open("/");
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByRole("heading", { name: "Deux façons de visiter" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Faire le voyage/ })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Lire l.essentiel/ })).toHaveAttribute("href", "/essentiel");
    expect(screen.queryByRole("button", { name: "Activer le son" })).not.toBeInTheDocument();
  });

  it("demande le son une fois le voyage choisi, retient le choix et lance la musique", () => {
    const { dialog } = open("/");
    fireEvent.click(screen.getByRole("button", { name: /Faire le voyage/ }));
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByRole("heading", { name: "Avec le son\u00a0?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Activer le son" }));
    expect(play).toHaveBeenCalled();
    expect(window.localStorage.getItem("portfolio-sound-choice")).toBe("on");
    expect(dialog).not.toHaveAttribute("open");
  });

  it("retient aussi le voyage sans son", () => {
    const { dialog } = open("/");
    fireEvent.click(screen.getByRole("button", { name: /Faire le voyage/ }));
    fireEvent.click(screen.getByRole("button", { name: "Continuer sans son" }));
    expect(play).not.toHaveBeenCalled();
    expect(window.localStorage.getItem("portfolio-sound-choice")).toBe("off");
    expect(dialog).not.toHaveAttribute("open");
  });

  it("permet de revenir de la question du son au choix de la visite", () => {
    open("/");
    fireEvent.click(screen.getByRole("button", { name: /Faire le voyage/ }));
    fireEvent.click(screen.getByRole("button", { name: "Revenir au choix de la visite" }));
    expect(screen.getByRole("heading", { name: "Deux façons de visiter" })).toBeInTheDocument();
    expect(window.localStorage.getItem("portfolio-sound-choice")).toBeNull();
  });

  it("ne tranche pas le son quand on choisit L'essentiel", () => {
    const { dialog } = open("/");
    fireEvent.click(screen.getByRole("link", { name: /Lire l.essentiel/ }));
    expect(dialog).not.toHaveAttribute("open");
    expect(window.localStorage.getItem("portfolio-sound-choice")).toBeNull();
    expect(play).not.toHaveBeenCalled();
  });

  it("ne pose que la question du son hors de l'accueil", () => {
    open("/projets/lokali");
    expect(screen.getByRole("heading", { name: "Avec le son\u00a0?" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /Lire l.essentiel/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Revenir au choix de la visite" })).not.toBeInTheDocument();
  });

  it("n'interrompt pas la lecture de L'essentiel, ni les études de cas ouvertes depuis elle", () => {
    const { dialog, unmount } = open("/essentiel");
    expect(dialog).not.toHaveAttribute("open");
    unmount();
    // Même après un rechargement de la page
    expect(open("/projets/lokali").dialog).not.toHaveAttribute("open");
  });

  it("demande le son à qui rejoint le voyage depuis L'essentiel", () => {
    window.sessionStorage.setItem("portfolio-essentiel", "1");
    const { dialog } = open("/");
    expect(dialog).toHaveAttribute("open");
    expect(screen.getByRole("heading", { name: "Avec le son\u00a0?" })).toBeInTheDocument();
  });

  it("ne revient pas une fois le choix fait", () => {
    window.localStorage.setItem("portfolio-sound-choice", "off");
    const { dialog } = open("/");
    expect(dialog).not.toHaveAttribute("open");
  });
});
