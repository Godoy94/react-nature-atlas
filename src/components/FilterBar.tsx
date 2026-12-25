import { TAXON_OPTIONS } from "../constants/taxa";
import type { IconicTaxon, QualityGrade } from "../types/nature";

interface FilterBarProps {
  searchInput: string;
  selectedTaxon: IconicTaxon;
  qualityGrade: QualityGrade;
  onSearchChange: (value: string) => void;
  onSelectTaxon: (taxon: IconicTaxon) => void;
  onQualityChange: (grade: QualityGrade) => void;
  onReset: () => void;
}

export function FilterBar({
  searchInput,
  selectedTaxon,
  qualityGrade,
  onSearchChange,
  onSelectTaxon,
  onQualityChange,
  onReset,
}: FilterBarProps) {
  const hasFilters = Boolean(searchInput.trim() || selectedTaxon || qualityGrade);

  return (
    <section className="filter-panel" aria-label="Filtros de biodiversidade">
      <div className="filter-top-row">
        <div className="search-box">
          <label htmlFor="nature-search" className="field-label">
            Buscar espécie ou localização
          </label>
          <div className="input-group">
            <input
              id="nature-search"
              type="search"
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Ex.: Tucano, Orquídea, Amazônia, Cerrado, Borboleta..."
            />
            {searchInput && (
              <button
                type="button"
                className="btn-ghost"
                onClick={() => onSearchChange("")}
                aria-label="Limpar busca"
              >
                Limpar
              </button>
            )}
          </div>
        </div>

        <div className="quality-box">
          <label htmlFor="quality-select" className="field-label">
            Qualidade do registro
          </label>
          <select
            id="quality-select"
            value={qualityGrade}
            onChange={(event) => onQualityChange(event.target.value as QualityGrade)}
          >
            <option value="">Todas as classificações</option>
            <option value="research">Nível Pesquisa</option>
            <option value="needs_id">Aguardando identificação</option>
          </select>
        </div>

        {hasFilters && (
          <button type="button" className="btn-ghost reset-btn" onClick={onReset}>
            Limpar filtros
          </button>
        )}
      </div>

      <div className="taxon-row">
        <span className="taxon-label">Grupo taxonômico:</span>
        <div className="chips-list" role="group" aria-label="Filtrar por grupo taxonômico">
          {TAXON_OPTIONS.map((option) => {
            const active = selectedTaxon === option.value;
            return (
              <button
                key={option.label}
                type="button"
                className={active ? "taxon-chip active" : "taxon-chip"}
                aria-pressed={active}
                onClick={() => onSelectTaxon(option.value)}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
