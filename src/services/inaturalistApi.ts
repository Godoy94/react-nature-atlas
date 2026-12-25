import type {
  NatureObservation,
  NatureSearchParams,
  NatureSearchResult,
} from "../types/nature";

const INAT_API_BASE = "https://api.inaturalist.org/v1/observations";
const PER_PAGE = 24;

interface RawInatPhoto {
  url?: string;
  attribution?: string;
}

interface RawInatObservation {
  id?: number;
  observed_on?: string;
  place_guess?: string;
  quality_grade?: string;
  uri?: string;
  user?: {
    login?: string;
    name?: string;
  };
  taxon?: {
    name?: string;
    preferred_common_name?: string;
    iconic_taxon_name?: string;
    wikipedia_url?: string;
  };
  photos?: RawInatPhoto[];
}

interface RawInatResponse {
  total_results?: number;
  page?: number;
  per_page?: number;
  results?: RawInatObservation[];
}

export function upgradePhotoUrl(url: string, size: "medium" | "large"): string {
  if (!url) return "";
  return url.replace(/square\.([a-zA-Z0-9]+)(\?.*)?$/, `${size}.$1$2`);
}

export function normalizeObservation(raw: RawInatObservation): NatureObservation | null {
  if (typeof raw.id !== "number") return null;
  const firstPhoto = raw.photos?.find((photo) => typeof photo.url === "string" && photo.url.length > 0);
  if (!firstPhoto?.url) return null;

  const scientificName = raw.taxon?.name?.trim() || "Espécie em identificação";
  const commonName = raw.taxon?.preferred_common_name?.trim() || scientificName;
  const observerLogin = raw.user?.login?.trim() || "observador";
  const observerName = raw.user?.name?.trim() || observerLogin;

  return {
    id: raw.id,
    commonName,
    scientificName,
    iconicTaxon: raw.taxon?.iconic_taxon_name?.trim() || "",
    observedOn: raw.observed_on?.trim() || "",
    placeGuess: raw.place_guess?.trim() || "Localização não informada",
    qualityGrade: raw.quality_grade?.trim() || "casual",
    observerName,
    observerLogin,
    photoMediumUrl: upgradePhotoUrl(firstPhoto.url, "medium"),
    photoLargeUrl: upgradePhotoUrl(firstPhoto.url, "large"),
    photoAttribution: firstPhoto.attribution?.trim() || `© ${observerName}`,
    observationUrl: raw.uri?.trim() || `https://www.inaturalist.org/observations/${raw.id}`,
    wikipediaUrl: raw.taxon?.wikipedia_url?.trim() || null,
  };
}

export function formatObservedDate(dateStr: string): string {
  if (!dateStr) return "Data não informada";
  const parts = dateStr.split("-");
  if (parts.length === 3) {
    const [year, month, day] = parts.map(Number);
    const dt = new Date(Date.UTC(year, month - 1, day));
    if (!Number.isNaN(dt.getTime())) {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      }).format(dt);
    }
  }
  return dateStr;
}

export function buildInatUrl(params: NatureSearchParams): string {
  const url = new URL(INAT_API_BASE);
  url.searchParams.set("per_page", String(PER_PAGE));
  url.searchParams.set("photos", "true");
  url.searchParams.set("locale", "pt-BR");
  url.searchParams.set("page", String(Math.max(1, params.page ?? 1)));

  const q = params.query?.trim();
  if (q) {
    url.searchParams.set("q", q);
  }
  if (params.iconicTaxon) {
    url.searchParams.set("iconic_taxa", params.iconicTaxon);
  }
  if (params.qualityGrade) {
    url.searchParams.set("quality_grade", params.qualityGrade);
  }

  return url.toString();
}

export async function fetchObservations(
  params: NatureSearchParams,
  signal?: AbortSignal,
): Promise<NatureSearchResult> {
  const page = Math.max(1, params.page ?? 1);
  const url = buildInatUrl({ ...params, page });
  const response = await fetch(url, { signal });

  if (!response.ok) {
    throw new Error(`Não foi possível consultar a iNaturalist API (HTTP ${response.status}).`);
  }

  const payload = (await response.json()) as RawInatResponse;
  const observations = (payload.results ?? [])
    .map(normalizeObservation)
    .filter((obs): obs is NatureObservation => obs !== null);

  const totalResults = payload.total_results ?? observations.length;

  return {
    observations,
    totalResults,
    page,
    hasNextPage: page * PER_PAGE < totalResults && observations.length > 0,
  };
}
