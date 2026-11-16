/*
 * Analyse automatique (backend : /ai).
 *
 * 1. Vérifications similaires : claims déjà vérifiés, fact-checks publiés, signaux de la veille.
 * 2. Type de manipulation et thématique probables.
 * 3. Verdict suggéré : proposé seulement si le modèle est fiable ET activé par l'administration.
 */

import { api } from "./api";
import { refreshTeamData } from "./team";
import { useApiQuery } from "./useApiQuery";

export type SimilarItem = {
  type: "reference" | "fact_check" | "claim";
  id: string;
  similarity: number;
  /** strong : très probablement la même rumeur ; related : sujet proche. */
  level: "strong" | "related";
  reference: string | null;
  title: string;
  verdict: string | null;
  verdict_label: string | null;
  source: string | null;
  country: string | null;
  date: string | null;
  /** Article d'origine (site externe). */
  url: string | null;
  /** Page de SaoCheck (portail ou tableau de bord). */
  link: string | null;
  status?: string | null;
};

export type CategoryPrediction = {
  key: string;
  label: string;
  probability: number;
  /** Faux si le classifieur n'a pas atteint son seuil de fiabilité à l'entraînement. */
  reliable: boolean;
  alternatives: { key: string; label: string; probability: number }[];
};

export type VerdictStatus = "enabled" | "disabled" | "unreliable" | "untrained";

export type Analysis = {
  id: string;
  claim_id: string;
  created_at: string;
  encoder: string;
  /** Modèle de phrases indisponible : comparaison lexicale seulement. */
  degraded: boolean;
  matches: SimilarItem[];
  manipulation: CategoryPrediction | null;
  thematique: CategoryPrediction | null;
  verdict: CategoryPrediction | null;
  verdict_status: VerdictStatus;
};

export type AIStatus = {
  encoder: string;
  degraded: boolean;
  detail: string;
  thresholds: { related: number; strong: number };
  indexed: { reference: number; fact_check: number; claim: number };
  classifiers: {
    encoder: string;
    trained_at: string | null;
    compatible: boolean;
    heads: Record<string, { labels: string[]; reliable: boolean; macro_f1: number; samples: number }>;
  } | null;
  analysed_claims: number;
  pending_claims: number;
  ai_enabled: boolean;
  ai_verdict_enabled: boolean;
  /** Base de connaissances de la Sandbox CfA configurée sur le serveur. */
  knowledge_base?: boolean;
};

/** Passage trouvé dans la base de connaissances SaoCheck de la Sandbox CfA. */
export type KnowledgeHit = {
  title: string;
  excerpt: string;
  score: number;
  verdict: string | null;
  url: string | null;
  kind: "fact_check" | "reference" | "document";
};

export type KnowledgeResponse = { enabled: boolean; available: boolean; results: KnowledgeHit[] };

/** Longueur minimale d'un texte pour chercher des vérifications similaires pendant la saisie. */
export const SIMILAR_MIN_LENGTH = 25;

/**
 * Moteur de comparaison utilisé par le serveur, pour les badges des écrans :
 * « lexical » (AI_EMBEDDING_MODEL=hashing ou modèle absent) ou « camembert ». null tant que le statut n'est pas chargé.
 */
export const encoderKind = (status: AIStatus | null | undefined): "lexical" | "camembert" | null =>
  !status ? null : status.encoder === "hashing" ? "lexical" : "camembert";

export const useAIStatus = () => useApiQuery<AIStatus>("team:/ai/status", (signal) => api.get<AIStatus>("/ai/status", { signal }));

/** Vérifications proches d'un texte en cours de saisie (null : pas de recherche). */
export const useSimilar = (text: string | null, excludeClaimId?: string | null) =>
  useApiQuery<SimilarItem[]>(
    text === null ? null : `ai:similar:${excludeClaimId ?? ""}:${text}`,
    (signal) => api.post<SimilarItem[]>("/ai/similar", { text, limit: 5, exclude_claim_id: excludeClaimId ?? null }, { signal }),
    { keepPrevious: true },
  );

/** Recherche dans la base de connaissances CfA (null : pas de recherche). */
export const useKnowledge = (text: string | null) =>
  useApiQuery<KnowledgeResponse>(
    text === null ? null : `ai:knowledge:${text}`,
    (signal) => api.post<KnowledgeResponse>("/ai/knowledge", { text, limit: 5 }, { signal }),
    { keepPrevious: true },
  );

export const aiApi = {
  analyze: async (claimId: string) => {
    const analysis = await api.post<Analysis>(`/ai/claims/${encodeURIComponent(claimId)}/analysis`);
    refreshTeamData();
    return analysis;
  },
  reindex: async () => {
    const status = await api.post<AIStatus>("/ai/reindex");
    refreshTeamData();
    return status;
  },
  analyzePending: async () => {
    const result = await api.post<{ analysed: number; remaining: number }>("/ai/analyze-pending");
    refreshTeamData();
    return result;
  },
};

/** Pourcentage arrondi pour l'affichage (0,873 → 87). */
export const percent = (value: number) => Math.round(value * 100);
