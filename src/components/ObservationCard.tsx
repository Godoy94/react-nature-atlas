import { translateQualityGrade, translateTaxon } from "../constants/taxa";
import { formatObservedDate } from "../services/inaturalistApi";
import type { NatureObservation } from "../types/nature";

interface ObservationCardProps {
  observation: NatureObservation;
  saved: boolean;
  notePreview?: string;
  onOpen: (observation: NatureObservation) => void;
  onToggleSave: (observation: NatureObservation) => void;
}

export function ObservationCard({
  observation,
  saved,
  notePreview,
  onOpen,
  onToggleSave,
}: ObservationCardProps) {
  return (
    <article className="obs-card">
      <button
        type="button"
        className="obs-photo-btn"
        onClick={() => onOpen(observation)}
        aria-label={`Ver detalhes de ${observation.commonName}`}
      >
        <img src={observation.photoMediumUrl} alt={observation.commonName} loading="lazy" />
        <span className="taxon-pill">{translateTaxon(observation.iconicTaxon)}</span>
      </button>

      <div className="obs-body">
        <div className="obs-meta">
          <span className={`grade-pill grade-${observation.qualityGrade}`}>
            {translateQualityGrade(observation.qualityGrade)}
          </span>
          <time dateTime={observation.observedOn}>{formatObservedDate(observation.observedOn)}</time>
        </div>

        <h2 className="obs-title">
          <button type="button" className="title-link" onClick={() => onOpen(observation)}>
            {observation.commonName}
          </button>
        </h2>

        <p className="obs-scientific">{observation.scientificName}</p>
        <p className="obs-place">{observation.placeGuess}</p>
        <p className="obs-observer">Observado por {observation.observerName}</p>

        {notePreview && (
          <p className="obs-note-preview">
            <strong>Nota de campo:</strong> {notePreview}
          </p>
        )}

        <div className="obs-actions">
          <button type="button" className="btn-secondary" onClick={() => onOpen(observation)}>
            Ficha completa
          </button>
          <button
            type="button"
            className={saved ? "btn-favorite saved" : "btn-favorite"}
            aria-pressed={saved}
            onClick={() => onToggleSave(observation)}
          >
            {saved ? "No caderno" : "Favoritar"}
          </button>
        </div>
      </div>
    </article>
  );
}
