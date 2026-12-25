export type IconicTaxon =
  | ""
  | "Aves"
  | "Mammalia"
  | "Plantae"
  | "Insecta"
  | "Reptilia"
  | "Amphibia";

export type QualityGrade = "" | "research" | "needs_id";

export interface NatureObservation {
  id: number;
  commonName: string;
  scientificName: string;
  iconicTaxon: string;
  observedOn: string;
  placeGuess: string;
  qualityGrade: string;
  observerName: string;
  observerLogin: string;
  photoMediumUrl: string;
  photoLargeUrl: string;
  photoAttribution: string;
  observationUrl: string;
  wikipediaUrl: string | null;
}

export interface NatureSearchParams {
  query?: string;
  iconicTaxon?: IconicTaxon;
  qualityGrade?: QualityGrade;
  page?: number;
}

export interface NatureSearchResult {
  observations: NatureObservation[];
  totalResults: number;
  page: number;
  hasNextPage: boolean;
}

export interface FieldNoteEntry {
  observation: NatureObservation;
  note: string;
  savedAt: string;
}

export interface TaxonOption {
  value: IconicTaxon;
  label: string;
  accent: string;
}
