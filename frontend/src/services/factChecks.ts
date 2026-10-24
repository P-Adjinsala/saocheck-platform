import type { CorrectionEntry, FactCheck, FactCheckCard } from "../types/factCheck";
import { api, isApiError, toSearch, type QueryParams } from "./api";
import { useApiQuery } from "./useApiQuery";

/*
 * Fact-checks publiés, lus depuis l'API publique (/public/...).
 * L'API renvoie exactement la forme des types du portail (types/factCheck.ts).
 */

export type FactCheckFilters = {
  q?: string;
  verdict?: string;
  thematique?: string;
  lang?: FactCheck["lang"];
  /** Dates de publication incluses, au format AAAA-MM-JJ. */
  from?: string;
  to?: string;
  year?: number;
  month?: number;
  limit?: number;
  offset?: number;
};

export type FactCheckPage = { items: FactCheckCard[]; total: number };

/**
 * L'API écrit `null` pour un champ vide ; les types du portail utilisent des champs facultatifs.
 * On retire donc les `null` pour que `item.image ?? …` et les champs facultatifs se comportent pareil.
 */
function withoutNulls<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withoutNulls) as T;
  if (value && typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value)) {
      if (entry !== null) result[key] = withoutNulls(entry);
    }
    return result as T;
  }
  return value;
}

export const factCheckApi = {
  list: (filters: FactCheckFilters = {}, signal?: AbortSignal) =>
    api.get<FactCheckPage>("/public/fact-checks", { query: filters, signal }).then(withoutNulls),

  get: (slug: string, signal?: AbortSignal) =>
    api.get<FactCheck>(`/public/fact-checks/${encodeURIComponent(slug)}`, { signal }).then(withoutNulls),

  verdictCounts: (signal?: AbortSignal) => api.get<Record<string, number>>("/public/fact-checks/verdict-counts", { signal }),

  corrections: (query: QueryParams = {}, signal?: AbortSignal) =>
    api.get<CorrectionEntry[]>("/public/corrections", { query, signal }),
};

// ---------------------------------------------------------------------------
// Hooks
// ---------------------------------------------------------------------------

/** Liste filtrée et paginée. `enabled: false` suspend la lecture ; `keepPrevious` évite le clignotement des filtres. */
export function useFactChecks(filters: FactCheckFilters, { enabled = true, keepPrevious = false } = {}) {
  const key = enabled ? `fact-checks${toSearch(filters)}` : null;
  return useApiQuery(key, (signal) => factCheckApi.list(filters, signal), { keepPrevious });
}

/** Dernières vérifications publiées (accueil, panneau de recherche). */
export function useLatestFactChecks(limit: number, enabled = true) {
  const query = useFactChecks({ limit }, { enabled });
  return { ...query, items: query.data?.items ?? [] };
}

/** Un article par son adresse ; `notFound` quand il n'existe pas ou n'est pas publié. */
export function useFactCheck(slug: string | undefined) {
  const query = useApiQuery(slug ? `fact-check/${slug}` : null, (signal) => factCheckApi.get(slug as string, signal));
  const notFound = !slug || isApiError(query.error, 404);
  return { ...query, factCheck: query.data, notFound, error: notFound ? null : query.error };
}

/** Autres vérifications : même thématique d'abord, complétées par les plus récentes. */
export function useRelatedFactChecks(current: FactCheck | undefined, limit = 4) {
  const query = useApiQuery(current ? `related/${current.slug}` : null, async (signal) => {
    const fetchSize = limit + 1; // l'article courant peut figurer dans les résultats
    const [sameTopic, latest] = await Promise.all([
      factCheckApi.list({ thematique: current!.thematique, limit: fetchSize }, signal),
      factCheckApi.list({ limit: fetchSize }, signal),
    ]);
    const seen = new Set([current!.slug]);
    return [...sameTopic.items, ...latest.items]
      .filter((item) => !seen.has(item.slug) && seen.add(item.slug))
      .slice(0, limit);
  });
  return query.data ?? [];
}

/** Nombre d'articles publiés par verdict ; objet vide tant que la réponse n'est pas arrivée. */
export function useVerdictCounts(): Readonly<Record<string, number>> {
  const query = useApiQuery("verdict-counts", (signal) => factCheckApi.verdictCounts(signal));
  return query.data ?? {};
}

/** Archive publique des corrections et mises à jour, de la plus récente à la plus ancienne. */
export function usePublicCorrections() {
  return useApiQuery("corrections", (signal) => factCheckApi.corrections({ limit: 100 }, signal));
}
