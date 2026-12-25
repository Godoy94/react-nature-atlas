import type { TaxonOption } from "../types/nature";

export const TAXON_OPTIONS: TaxonOption[] = [
  { value: "", label: "Todos os grupos", accent: "#166534" },
  { value: "Aves", label: "Aves", accent: "#0369a1" },
  { value: "Mammalia", label: "Mamíferos", accent: "#9a3412" },
  { value: "Plantae", label: "Plantas", accent: "#15803d" },
  { value: "Insecta", label: "Insetos", accent: "#a16207" },
  { value: "Reptilia", label: "Répteis", accent: "#3f6212" },
  { value: "Amphibia", label: "Anfíbios", accent: "#0f766e" },
];

export const TAXON_LABELS: Record<string, string> = {
  Aves: "Aves",
  Mammalia: "Mamíferos",
  Plantae: "Plantas",
  Insecta: "Insetos",
  Reptilia: "Répteis",
  Amphibia: "Anfíbios",
  Fungi: "Fungos",
  Mollusca: "Moluscos",
  Arachnida: "Aracnídeos",
  Actinopterygii: "Peixes",
};

export function translateTaxon(iconicTaxon: string): string {
  return TAXON_LABELS[iconicTaxon] ?? (iconicTaxon || "Biodiversidade");
}

export function translateQualityGrade(grade: string): string {
  switch (grade) {
    case "research":
      return "Nível Pesquisa";
    case "needs_id":
      return "Aguardando ID";
    default:
      return "Registro Casual";
  }
}
