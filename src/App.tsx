import { useCallback, useEffect, useState } from "react";
import { FilterBar } from "./components/FilterBar";
import { Header } from "./components/Header";
import { ObservationCard } from "./components/ObservationCard";
import { ObservationModal } from "./components/ObservationModal";
import { EmptyBanner, ErrorBanner, LoadingObservations } from "./components/StateFeedback";
import { useDebounce } from "./hooks/useDebounce";
import { useFieldNotebook } from "./hooks/useFieldNotebook";
import { fetchObservations } from "./services/inaturalistApi";
import type { IconicTaxon, NatureObservation, QualityGrade } from "./types/nature";

export function App() {
  const [activeTab, setActiveTab] = useState<"explore" | "notebook">("explore");
  const [searchInput, setSearchInput] = useState("");
  const [selectedTaxon, setSelectedTaxon] = useState<IconicTaxon>("Aves");
  const [qualityGrade, setQualityGrade] = useState<QualityGrade>("");
  const [page, setPage] = useState(1);
  const [reloadTick, setReloadTick] = useState(0);

  const [observations, setObservations] = useState<NatureObservation[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedObservation, setSelectedObservation] = useState<NatureObservation | null>(null);

  const debouncedSearch = useDebounce(searchInput, 350);
  const { entries, getEntry, isSaved, toggleFavorite, saveFieldNote, clearNotebook } =
    useFieldNotebook();

  useEffect(() => {
    if (activeTab !== "explore") return;

    const controller = new AbortController();
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await fetchObservations(
          {
            query: debouncedSearch,
            iconicTaxon: selectedTaxon,
            qualityGrade,
            page,
          },
          controller.signal,
        );
        if (!cancelled) {
          setObservations(result.observations);
          setTotalResults(result.totalResults);
          setHasNextPage(result.hasNextPage);
        }
      } catch (err) {
        if (!cancelled && !(err instanceof DOMException && err.name === "AbortError")) {
          setError(
            err instanceof Error
              ? err.message
              : "Erro inesperado ao carregar dados de biodiversidade.",
          );
          setObservations([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [activeTab, debouncedSearch, selectedTaxon, qualityGrade, page, reloadTick]);

  const handleSearchChange = useCallback((value: string) => {
    setSearchInput(value);
    setPage(1);
  }, []);

  const handleSelectTaxon = useCallback((taxon: IconicTaxon) => {
    setSelectedTaxon(taxon);
    setPage(1);
  }, []);

  const handleQualityChange = useCallback((grade: QualityGrade) => {
    setQualityGrade(grade);
    setPage(1);
  }, []);

  const handleReset = useCallback(() => {
    setSearchInput("");
    setSelectedTaxon("");
    setQualityGrade("");
    setPage(1);
  }, []);

  const handleRetry = useCallback(() => {
    setReloadTick((tick) => tick + 1);
  }, []);

  const formattedTotal = new Intl.NumberFormat("pt-BR").format(totalResults);

  return (
    <div className="atlas-shell">
      <Header
        activeTab={activeTab}
        notebookCount={entries.length}
        onTabChange={setActiveTab}
      />

      <main className="container main-area">
        {activeTab === "explore" ? (
          <>
            <FilterBar
              searchInput={searchInput}
              selectedTaxon={selectedTaxon}
              qualityGrade={qualityGrade}
              onSearchChange={handleSearchChange}
              onSelectTaxon={handleSelectTaxon}
              onQualityChange={handleQualityChange}
              onReset={handleReset}
            />

            <div className="summary-bar">
              <p className="summary-text">
                {loading
                  ? "Consultando observações recentes no iNaturalist..."
                  : `Exibindo ${observations.length} de ${formattedTotal} observações com fotografia`}
              </p>
              <span className="page-indicator">Página {page}</span>
            </div>

            {loading ? (
              <LoadingObservations />
            ) : error ? (
              <ErrorBanner message={error} onRetry={handleRetry} />
            ) : observations.length === 0 ? (
              <EmptyBanner
                title="Nenhuma observação encontrada"
                description="Tente outro nome popular, espécie ou remova os filtros de grupo taxonômico."
                actionLabel="Limpar filtros"
                onAction={handleReset}
              />
            ) : (
              <>
                <section className="obs-grid" aria-label="Observações de biodiversidade">
                  {observations.map((obs) => (
                    <ObservationCard
                      key={obs.id}
                      observation={obs}
                      saved={isSaved(obs.id)}
                      notePreview={getEntry(obs.id)?.note || undefined}
                      onOpen={setSelectedObservation}
                      onToggleSave={toggleFavorite}
                    />
                  ))}
                </section>

                <nav className="pagination" aria-label="Paginação das observações">
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Página anterior
                  </button>
                  <span className="pagination-label">Página {page}</span>
                  <button
                    type="button"
                    className="btn-secondary"
                    disabled={!hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                  >
                    Próxima página
                  </button>
                </nav>
              </>
            )}
          </>
        ) : (
          <section aria-label="Caderno de Campo pessoal">
            <div className="notebook-header">
              <div>
                <h2>Caderno de Campo</h2>
                <p className="summary-text">
                  {entries.length === 0
                    ? "Salve observações e registre suas próprias notas de campo."
                    : `${entries.length} observação(ões) registrada(s) no seu caderno local.`}
                </p>
              </div>
              {entries.length > 0 && (
                <button type="button" className="btn-danger" onClick={clearNotebook}>
                  Limpar caderno
                </button>
              )}
            </div>

            {entries.length === 0 ? (
              <EmptyBanner
                title="Seu Caderno de Campo está vazio"
                description="Favorite espécies ou adicione anotações na ficha completa para montar seu guia de campo."
                actionLabel="Explorar espécies"
                onAction={() => setActiveTab("explore")}
              />
            ) : (
              <div className="obs-grid">
                {entries.map((entry) => (
                  <ObservationCard
                    key={entry.observation.id}
                    observation={entry.observation}
                    saved={true}
                    notePreview={entry.note || undefined}
                    onOpen={setSelectedObservation}
                    onToggleSave={toggleFavorite}
                  />
                ))}
              </div>
            )}
          </section>
        )}
      </main>

      <footer className="atlas-footer">
        <div className="container footer-inner">
          <span>Dados públicos fornecidos pela iNaturalist API (localização pt-BR).</span>
          <span>Atlas da Natureza • React 19 + TypeScript</span>
        </div>
      </footer>

      {selectedObservation && (
        <ObservationModal
          observation={selectedObservation}
          saved={isSaved(selectedObservation.id)}
          initialNote={getEntry(selectedObservation.id)?.note ?? ""}
          onClose={() => setSelectedObservation(null)}
          onToggleSave={toggleFavorite}
          onSaveNote={saveFieldNote}
        />
      )}
    </div>
  );
}

export default App;
