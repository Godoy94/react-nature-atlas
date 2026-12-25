import { afterEach, describe, expect, it, vi } from "vitest";
import { translateQualityGrade, translateTaxon } from "../constants/taxa";
import {
  buildInatUrl,
  fetchObservations,
  formatObservedDate,
  normalizeObservation,
  upgradePhotoUrl,
} from "./inaturalistApi";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("inaturalistApi & taxa helpers", () => {
  it("upgrades square photo URLs to medium and large variants", () => {
    expect(upgradePhotoUrl("https://s3.example/photos/123/square.jpg", "medium")).toBe(
      "https://s3.example/photos/123/medium.jpg",
    );
    expect(upgradePhotoUrl("https://s3.example/photos/123/square.jpeg?v=1", "large")).toBe(
      "https://s3.example/photos/123/large.jpeg?v=1",
    );
    expect(upgradePhotoUrl("", "medium")).toBe("");
  });

  it("normalizes a complete observation with pt-BR common name and upgraded photos", () => {
    const obs = normalizeObservation({
      id: 9001,
      observed_on: "2026-06-15",
      place_guess: "Parque Ibirapuera, São Paulo, BR",
      quality_grade: "research",
      uri: "https://www.inaturalist.org/observations/9001",
      user: { login: "maria_bio", name: "Maria Silva" },
      taxon: {
        name: "Ramphastos toco",
        preferred_common_name: "Tucano-toco",
        iconic_taxon_name: "Aves",
        wikipedia_url: "https://pt.wikipedia.org/wiki/Tucano-toco",
      },
      photos: [{ url: "https://img/1/square.jpg", attribution: "(c) Maria Silva" }],
    });

    expect(obs).toEqual({
      id: 9001,
      commonName: "Tucano-toco",
      scientificName: "Ramphastos toco",
      iconicTaxon: "Aves",
      observedOn: "2026-06-15",
      placeGuess: "Parque Ibirapuera, São Paulo, BR",
      qualityGrade: "research",
      observerName: "Maria Silva",
      observerLogin: "maria_bio",
      photoMediumUrl: "https://img/1/medium.jpg",
      photoLargeUrl: "https://img/1/large.jpg",
      photoAttribution: "(c) Maria Silva",
      observationUrl: "https://www.inaturalist.org/observations/9001",
      wikipediaUrl: "https://pt.wikipedia.org/wiki/Tucano-toco",
    });
  });

  it("falls back to scientific name and defaults when optional fields are missing", () => {
    const obs = normalizeObservation({
      id: 42,
      taxon: { name: "Morpho menelaus" },
      photos: [{ url: "https://img/2/square.jpg" }],
    });

    expect(obs?.commonName).toBe("Morpho menelaus");
    expect(obs?.placeGuess).toBe("Localização não informada");
    expect(obs?.observerName).toBe("observador");
  });

  it("returns null when id or photo url is missing", () => {
    expect(normalizeObservation({ photos: [{ url: "https://img/1/square.jpg" }] })).toBeNull();
    expect(normalizeObservation({ id: 10, photos: [] })).toBeNull();
  });

  it("formats YYYY-MM-DD dates in pt-BR and handles empty values", () => {
    expect(formatObservedDate("2026-06-15")).toContain("2026");
    expect(formatObservedDate("")).toBe("Data não informada");
    expect(formatObservedDate("desconhecida")).toBe("desconhecida");
  });

  it("builds iNaturalist query URL with locale pt-BR and optional filters", () => {
    const url = buildInatUrl({
      query: "Tucano",
      iconicTaxon: "Aves",
      qualityGrade: "research",
      page: 3,
    });
    const parsed = new URL(url);
    expect(parsed.searchParams.get("locale")).toBe("pt-BR");
    expect(parsed.searchParams.get("photos")).toBe("true");
    expect(parsed.searchParams.get("per_page")).toBe("24");
    expect(parsed.searchParams.get("q")).toBe("Tucano");
    expect(parsed.searchParams.get("iconic_taxa")).toBe("Aves");
    expect(parsed.searchParams.get("quality_grade")).toBe("research");
    expect(parsed.searchParams.get("page")).toBe("3");
  });

  it("translates taxon and quality grade labels to Portuguese", () => {
    expect(translateTaxon("Mammalia")).toBe("Mamíferos");
    expect(translateTaxon("Plantae")).toBe("Plantas");
    expect(translateTaxon("Unknown")).toBe("Unknown");
    expect(translateQualityGrade("research")).toBe("Nível Pesquisa");
    expect(translateQualityGrade("needs_id")).toBe("Aguardando ID");
    expect(translateQualityGrade("casual")).toBe("Registro Casual");
  });

  it("fetches and filters observations with pagination metadata", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: true,
      json: async () => ({
        total_results: 60,
        results: [
          {
            id: 1,
            observed_on: "2026-05-01",
            taxon: { name: "Panthera onca", preferred_common_name: "Onça-pintada", iconic_taxon_name: "Mammalia" },
            photos: [{ url: "https://img/onca/square.jpg" }],
          },
          { id: 2, photos: [] },
        ],
      }),
    } as Response);

    const res = await fetchObservations({ iconicTaxon: "Mammalia", page: 1 });
    expect(res.observations).toHaveLength(1);
    expect(res.observations[0].commonName).toBe("Onça-pintada");
    expect(res.totalResults).toBe(60);
    expect(res.hasNextPage).toBe(true);
  });

  it("throws descriptive error when API responds with HTTP error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue({
      ok: false,
      status: 429,
    } as Response);

    await expect(fetchObservations({ query: "Arara" })).rejects.toThrow("HTTP 429");
  });
});
