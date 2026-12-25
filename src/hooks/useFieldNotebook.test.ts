import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import type { NatureObservation } from "../types/nature";
import { NOTEBOOK_STORAGE_KEY, useFieldNotebook } from "./useFieldNotebook";

const sampleObs: NatureObservation = {
  id: 101,
  commonName: "Bem-te-vi",
  scientificName: "Pitangus sulphuratus",
  iconicTaxon: "Aves",
  observedOn: "2026-04-10",
  placeGuess: "Cotia, SP, Brasil",
  qualityGrade: "research",
  observerName: "Gustavo",
  observerLogin: "godoy94",
  photoMediumUrl: "https://img/101/medium.jpg",
  photoLargeUrl: "https://img/101/large.jpg",
  photoAttribution: "© Gustavo",
  observationUrl: "https://www.inaturalist.org/observations/101",
  wikipediaUrl: null,
};

describe("useFieldNotebook", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("starts empty when localStorage has no saved notebook", () => {
    const { result } = renderHook(() => useFieldNotebook());
    expect(result.current.entries).toEqual([]);
    expect(result.current.isSaved(101)).toBe(false);
  });

  it("recovers safely from corrupted JSON in localStorage", () => {
    window.localStorage.setItem(NOTEBOOK_STORAGE_KEY, "not-valid-json");
    const { result } = renderHook(() => useFieldNotebook());
    expect(result.current.entries).toEqual([]);
  });

  it("toggles favorites on and off and persists to localStorage", () => {
    const { result } = renderHook(() => useFieldNotebook());

    act(() => {
      result.current.toggleFavorite(sampleObs);
    });
    expect(result.current.isSaved(101)).toBe(true);
    expect(JSON.parse(window.localStorage.getItem(NOTEBOOK_STORAGE_KEY) || "[]")).toHaveLength(1);

    act(() => {
      result.current.toggleFavorite(sampleObs);
    });
    expect(result.current.isSaved(101)).toBe(false);
  });

  it("saves and updates personal field notes for an observation", () => {
    const { result } = renderHook(() => useFieldNotebook());

    act(() => {
      result.current.saveFieldNote(sampleObs, "  Cantando perto do lago ao amanhecer.  ");
    });
    expect(result.current.getEntry(101)?.note).toBe("Cantando perto do lago ao amanhecer.");

    act(() => {
      result.current.saveFieldNote(sampleObs, "Nota atualizada no fim da tarde.");
    });
    expect(result.current.entries).toHaveLength(1);
    expect(result.current.getEntry(101)?.note).toBe("Nota atualizada no fim da tarde.");
  });

  it("removes a single entry or clears the entire notebook", () => {
    const { result } = renderHook(() => useFieldNotebook());
    act(() => {
      result.current.toggleFavorite(sampleObs);
      result.current.toggleFavorite({ ...sampleObs, id: 202, commonName: "Sabiá-laranjeira" });
    });
    act(() => {
      result.current.removeEntry(101);
    });
    expect(result.current.entries.map((e) => e.observation.id)).toEqual([202]);

    act(() => {
      result.current.clearNotebook();
    });
    expect(result.current.entries).toEqual([]);
  });
});
