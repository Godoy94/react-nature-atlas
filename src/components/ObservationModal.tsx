import { useEffect, useState } from "react";
import { translateQualityGrade, translateTaxon } from "../constants/taxa";
import { formatObservedDate } from "../services/inaturalistApi";
import type { NatureObservation } from "../types/nature";

interface ObservationModalProps {
  observation: NatureObservation;
  saved: boolean;
  initialNote: string;
  onClose: () => void;
  onToggleSave: (observation: NatureObservation) => void;
  onSaveNote: (observation: NatureObservation, note: string) => void;
}

export function ObservationModal({
  observation,
  saved,
  initialNote,
  onClose,
  onToggleSave,
  onSaveNote,
}: ObservationModalProps) {
  const [noteDraft, setNoteDraft] = useState(initialNote);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState(false);

  useEffect(() => {
    setNoteDraft(initialNote);
    setNoteSavedFeedback(false);
    // Only reset draft when switching to a different observation
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [observation.id]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const handleSubmitNote = (event: React.FormEvent) => {
    event.preventDefault();
    onSaveNote(observation, noteDraft);
    setNoteSavedFeedback(true);
  };

  return (
    <div
      className="modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="detail-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="obs-modal-title"
      >
        <div className="detail-header">
          <div>
            <span className="detail-taxon">{translateTaxon(observation.iconicTaxon)}</span>
            <h2 id="obs-modal-title">{observation.commonName}</h2>
            <p className="detail-scientific">{observation.scientificName}</p>
          </div>
          <button
            type="button"
            className="btn-ghost"
            onClick={onClose}
            aria-label="Fechar ficha da observação"
          >
            Fechar
          </button>
        </div>

        <div className="detail-grid">
          <div className="detail-media">
            <img src={observation.photoLargeUrl} alt={observation.commonName} />
            <p className="photo-credit">{observation.photoAttribution}</p>
          </div>

          <div className="detail-info">
            <dl className="facts-grid">
              <div>
                <dt>Observador</dt>
                <dd>
                  {observation.observerName} (@{observation.observerLogin})
                </dd>
              </div>
              <div>
                <dt>Data da observação</dt>
                <dd>{formatObservedDate(observation.observedOn)}</dd>
              </div>
              <div>
                <dt>Localização</dt>
                <dd>{observation.placeGuess}</dd>
              </div>
              <div>
                <dt>Classificação</dt>
                <dd>{translateQualityGrade(observation.qualityGrade)}</dd>
              </div>
            </dl>

            <form className="note-form" onSubmit={handleSubmitNote}>
              <label htmlFor="field-note-textarea" className="field-label">
                Anotações no Caderno de Campo
              </label>
              <textarea
                id="field-note-textarea"
                rows={4}
                value={noteDraft}
                onChange={(event) => {
                  setNoteDraft(event.target.value);
                  setNoteSavedFeedback(false);
                }}
                placeholder="Registre habitat, comportamento, horário ou curiosidades sobre esta espécie..."
              />
              <div className="note-form-footer">
                <button type="submit" className="btn-primary">
                  Salvar nota no caderno
                </button>
                <button
                  type="button"
                  className={saved ? "btn-favorite saved" : "btn-secondary"}
                  aria-pressed={saved}
                  onClick={() => onToggleSave(observation)}
                >
                  {saved ? "Remover do caderno" : "Adicionar aos favoritos"}
                </button>
              </div>
              {noteSavedFeedback && (
                <p className="note-feedback" role="status">
                  Anotação salva no Caderno de Campo.
                </p>
              )}
            </form>

            <div className="external-links">
              <a
                href={observation.observationUrl}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
              >
                Abrir no iNaturalist
              </a>
              {observation.wikipediaUrl && (
                <a
                  href={observation.wikipediaUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-ghost"
                >
                  Ver na Wikipédia
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
