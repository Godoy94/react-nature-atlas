import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./App";
import { NOTEBOOK_STORAGE_KEY } from "./hooks/useFieldNotebook";

function makeInatPayload(
  items: Array<{ id: number; common: string; scientific: string; taxon?: string; place?: string }>,
  totalResults = 48,
) {
  return {
    total_results: totalResults,
    page: 1,
    per_page: 24,
    results: items.map((item) => ({
      id: item.id,
      observed_on: "2026-06-15",
      place_guess: item.place ?? "Mata Atlântica, SP, Brasil",
      quality_grade: "research",
      uri: `https://www.inaturalist.org/observations/${item.id}`,
      user: { login: "bio_user", name: "Ana Bióloga" },
      taxon: {
        name: item.scientific,
        preferred_common_name: item.common,
        iconic_taxon_name: item.taxon ?? "Aves",
        wikipedia_url: "https://pt.wikipedia.org/wiki/Ave",
      },
      photos: [
        {
          url: `https://img.example/photos/${item.id}/square.jpg`,
          attribution: "© Ana Bióloga",
        },
      ],
    })),
  };
}

describe("App — Atlas da Natureza", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("displays loading skeleton and then renders wildlife observations", async () => {
    let resolveFetch!: (value: Response) => void;
    vi.spyOn(globalThis, "fetch").mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        }),
    );

    render(<App />);
    expect(screen.getByLabelText("Carregando observações de biodiversidade")).toBeInTheDocument();

    resolveFetch({
      ok: true,
      json: async () =>
        makeInatPayload([
          { id: 1, common: "Arara-canindé", scientific: "Ara ararauna" },
          { id: 2, common: "Beija-flor-tesoura", scientific: "Eupetomena macroura" },
        ]),
    } as Response);

    expect(await screen.findByText("Arara-canindé")).toBeInTheDocument();
    expect(screen.getByText("Ara ararauna")).toBeInTheDocument();
    expect(screen.getByText("Beija-flor-tesoura")).toBeInTheDocument();
  });

  it("filters observations when clicking a taxon chip", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () =>
        makeInatPayload([
          { id: 3, common: "Capivara", scientific: "Hydrochoerus hydrochaeris", taxon: "Mammalia" },
        ]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Capivara");

    await user.click(screen.getByRole("button", { name: "Mamíferos" }));

    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("iconic_taxa=Mammalia");
    });
  });

  it("filters by species or location using debounced search", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () =>
        makeInatPayload([
          { id: 4, common: "Orquídea-borboleta", scientific: "Phalaenopsis", taxon: "Plantae" },
        ]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Orquídea-borboleta");

    await user.type(screen.getByLabelText("Buscar espécie ou localização"), "Amazônia");

    await waitFor(
      () => {
        const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
        expect(lastUrl).toContain("q=Amaz");
      },
      { timeout: 2000 },
    );
  });

  it("filters by quality grade select", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () =>
        makeInatPayload([{ id: 5, common: "Sapo-cururu", scientific: "Rhinella diptycha", taxon: "Amphibia" }]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Sapo-cururu");

    await user.selectOptions(screen.getByLabelText("Qualidade do registro"), "research");

    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("quality_grade=research");
    });
  });

  it("shows error banner on API failure and recovers on retry", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce({ ok: false, status: 502 } as Response)
      .mockResolvedValueOnce({
        ok: true,
        json: async () =>
          makeInatPayload([{ id: 6, common: "Gavião-carijó", scientific: "Rupornis magnirostris" }]),
      } as Response);

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 502");
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Gavião-carijó")).toBeInTheDocument();
  });

  it("shows empty state when zero observations are returned and resets filters", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => makeInatPayload([], 0),
    } as Response);

    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText("Nenhuma observação encontrada")).toBeInTheDocument();
    const resetButtons = screen.getAllByRole("button", { name: "Limpar filtros" });
    await user.click(resetButtons[resetButtons.length - 1]);
    expect(screen.getByRole("button", { name: "Todos os grupos" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("opens detail modal, saves a personal field note, and shows it in Caderno de Campo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () =>
        makeInatPayload([
          { id: 7, common: "Tucano-de-bico-verde", scientific: "Ramphastos dicolorus" },
        ]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Tucano-de-bico-verde");

    await user.click(screen.getByRole("button", { name: "Ficha completa" }));
    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent("Ramphastos dicolorus");
    expect(dialog).toHaveTextContent("Ana Bióloga");

    await user.type(
      screen.getByLabelText("Anotações no Caderno de Campo"),
      "Avistado na copa de uma embaúba.",
    );
    await user.click(screen.getByRole("button", { name: "Salvar nota no caderno" }));
    expect(screen.getByText("Anotação salva no Caderno de Campo.")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Caderno de Campo/ }));
    expect(screen.getByText("Avistado na copa de uma embaúba.")).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem(NOTEBOOK_STORAGE_KEY) || "[]")).toHaveLength(1);
  });

  it("favorites from card and clears notebook from Caderno de Campo tab", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () =>
        makeInatPayload([
          { id: 8, common: "Borboleta-azul", scientific: "Morpho helenor", taxon: "Insecta" },
        ]),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Borboleta-azul");

    await user.click(screen.getByRole("button", { name: "Favoritar" }));
    expect(screen.getByRole("button", { name: "No caderno" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Caderno de Campo/ }));
    await user.click(screen.getByRole("button", { name: "Limpar caderno" }));
    expect(screen.getByText("Seu Caderno de Campo está vazio")).toBeInTheDocument();
  });

  it("supports pagination controls", async () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () =>
        makeInatPayload([{ id: 9, common: "Quero-quero", scientific: "Vanellus chilensis" }], 96),
    } as Response);

    const user = userEvent.setup();
    render(<App />);
    await screen.findByText("Quero-quero");

    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Próxima página" }));

    await waitFor(() => {
      const lastUrl = String(fetchSpy.mock.calls.at(-1)?.[0] ?? "");
      expect(lastUrl).toContain("page=2");
    });
  });
});
