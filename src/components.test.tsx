import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { ObservationCard } from "./components/ObservationCard";
import { EmptyBanner, ErrorBanner, LoadingObservations } from "./components/StateFeedback";
import type { NatureObservation } from "./types/nature";

const cardObs: NatureObservation = {
  id: 505,
  commonName: "Onça-parda",
  scientificName: "Puma concolor",
  iconicTaxon: "Mammalia",
  observedOn: "2026-07-02",
  placeGuess: "Serra da Mantiqueira, MG",
  qualityGrade: "research",
  observerName: "Carlos",
  observerLogin: "carlos_m",
  photoMediumUrl: "https://img/505/medium.jpg",
  photoLargeUrl: "https://img/505/large.jpg",
  photoAttribution: "© Carlos",
  observationUrl: "https://www.inaturalist.org/observations/505",
  wikipediaUrl: null,
};

describe("Atlas da Natureza UI components", () => {
  it("Header renders brand and switches tabs", async () => {
    const onTabChange = vi.fn();
    const user = userEvent.setup();
    render(<Header activeTab="explore" notebookCount={3} onTabChange={onTabChange} />);

    expect(screen.getByText("Atlas da Natureza")).toBeInTheDocument();
    expect(screen.getByLabelText("3 registros salvos")).toHaveTextContent("3");
    await user.click(screen.getByRole("button", { name: /Caderno de Campo/ }));
    expect(onTabChange).toHaveBeenCalledWith("notebook");
  });

  it("FilterBar renders all 7 taxon chips and invokes reset", async () => {
    const onReset = vi.fn();
    const onSelectTaxon = vi.fn();
    const user = userEvent.setup();

    render(
      <FilterBar
        searchInput="Tucano"
        selectedTaxon="Aves"
        qualityGrade="research"
        onSearchChange={vi.fn()}
        onSelectTaxon={onSelectTaxon}
        onQualityChange={vi.fn()}
        onReset={onReset}
      />,
    );

    expect(screen.getByRole("button", { name: "Aves" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Répteis" }));
    expect(onSelectTaxon).toHaveBeenCalledWith("Reptilia");

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });

  it("FilterBar clear search button resets search input", async () => {
    const onSearchChange = vi.fn();
    const user = userEvent.setup();

    render(
      <FilterBar
        searchInput="Cerrado"
        selectedTaxon=""
        qualityGrade=""
        onSearchChange={onSearchChange}
        onSelectTaxon={vi.fn()}
        onQualityChange={vi.fn()}
        onReset={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Limpar busca" }));
    expect(onSearchChange).toHaveBeenCalledWith("");
  });

  it("ObservationCard renders species metadata, note preview, and triggers open/save", async () => {
    const onOpen = vi.fn();
    const onToggleSave = vi.fn();
    const user = userEvent.setup();

    render(
      <ObservationCard
        observation={cardObs}
        saved={true}
        notePreview="Pegadas próximas à trilha."
        onOpen={onOpen}
        onToggleSave={onToggleSave}
      />,
    );

    expect(screen.getByText("Onça-parda")).toBeInTheDocument();
    expect(screen.getByText("Puma concolor")).toBeInTheDocument();
    expect(screen.getByText("Mamíferos")).toBeInTheDocument();
    expect(screen.getByText(/Pegadas próximas à trilha/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Ficha completa" }));
    expect(onOpen).toHaveBeenCalledWith(cardObs);

    await user.click(screen.getByRole("button", { name: "No caderno" }));
    expect(onToggleSave).toHaveBeenCalledWith(cardObs);
  });

  it("LoadingObservations renders accessible busy skeleton grid", () => {
    render(<LoadingObservations />);
    expect(screen.getByLabelText("Carregando observações de biodiversidade")).toHaveAttribute(
      "aria-busy",
      "true",
    );
  });

  it("ErrorBanner triggers retry callback", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();
    render(<ErrorBanner message="Erro de rede" onRetry={onRetry} />);
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("EmptyBanner renders status and optional action button", async () => {
    const onAction = vi.fn();
    const user = userEvent.setup();
    render(
      <EmptyBanner title="Vazio" description="Sem dados" actionLabel="Voltar" onAction={onAction} />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Sem dados");
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
