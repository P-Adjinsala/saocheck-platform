import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, isAbortError } from "./api";

/*
 * Lecture de données de l'API dans un composant.
 *
 * - `key` identifie la requête : quand elle change, la requête est relancée et la précédente annulée.
 *   Une clé `null` suspend la lecture (ex. panneau fermé).
 * - Les réponses sont gardées en mémoire quelques minutes : revenir sur une page affiche aussitôt
 *   les dernières données connues pendant qu'elles sont rafraîchies.
 */

const CACHE_TTL = 5 * 60 * 1000;
const MAX_ENTRIES = 100;
const cache = new Map<string, { data: unknown; at: number }>();

function readCache<T>(key: string | null): T | undefined {
  if (key === null) return undefined;
  const entry = cache.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.at > CACHE_TTL) {
    cache.delete(key);
    return undefined;
  }
  return entry.data as T;
}

function writeCache(key: string, data: unknown) {
  cache.delete(key);
  cache.set(key, { data, at: Date.now() });
  if (cache.size > MAX_ENTRIES) cache.delete(cache.keys().next().value as string);
}

// Requêtes affichées en ce moment : elles sont relancées quand leur cache est vidé après une modification.
const listeners = new Set<{ key: string; reload: () => void }>();

/** Vide le cache (ex. après une déconnexion, ou une publication depuis le tableau de bord) et rafraîchit l'écran. */
export function clearApiCache(prefix = "") {
  for (const key of [...cache.keys()]) if (key.startsWith(prefix)) cache.delete(key);
  for (const listener of [...listeners]) if (listener.key.startsWith(prefix)) listener.reload();
}

export type ApiQuery<T> = {
  data: T | undefined;
  error: unknown;
  /** Vrai pendant le premier chargement (aucune donnée à afficher). */
  loading: boolean;
  /** Vrai quand `data` vient d'une requête précédente (option `keepPrevious`) en attendant la nouvelle. */
  stale: boolean;
  reload: () => void;
};

type Options = {
  /** Garder les données de la requête précédente pendant le chargement de la nouvelle (filtres, pagination). */
  keepPrevious?: boolean;
  /**
   * Nouvelles tentatives quand le serveur ne répond pas (réseau, 502, 503, 504) : le serveur gratuit
   * s'endort et met jusqu'à une minute à se réveiller. Pendant ces tentatives, l'écran reste en chargement.
   * Par défaut : quatre tentatives (environ 50 secondes).
   */
  retry?: number;
};

const RETRY_DELAYS = [4000, 8000, 15000, 25000];

function isRetryable(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 0 || error.status === 502 || error.status === 503 || error.status === 504);
}

type State<T> = { key: string | null; data: T | undefined; stale: boolean; error: unknown };

export function useApiQuery<T>(
  key: string | null,
  fetcher: (signal: AbortSignal) => Promise<T>,
  { keepPrevious = false, retry = RETRY_DELAYS.length }: Options = {},
): ApiQuery<T> {
  const [state, setState] = useState<State<T>>(() => ({ key, data: readCache<T>(key), stale: false, error: null }));
  const [attempt, setAttempt] = useState(0);

  // Nouvelle clé : on repart des données en cache pour cette clé (ou des précédentes), sans attendre l'effet.
  let current = state;
  if (state.key !== key) {
    const cached = readCache<T>(key);
    const previous = keepPrevious && cached === undefined ? state.data : undefined;
    current = { key, data: cached ?? previous, stale: previous !== undefined, error: null };
    setState(current);
  }

  // Nombre de nouvelles tentatives déjà faites pour la clé en cours (remis à zéro à chaque réussite).
  const retries = useRef(0);

  useEffect(() => {
    if (key === null) return;
    const controller = new AbortController();
    let timer: number | undefined;
    fetcher(controller.signal)
      .then((data) => {
        retries.current = 0;
        writeCache(key, data);
        setState({ key, data, stale: false, error: null });
      })
      .catch((error: unknown) => {
        if (isAbortError(error)) return;
        if (retries.current < retry && isRetryable(error)) {
          const delay = RETRY_DELAYS[Math.min(retries.current, RETRY_DELAYS.length - 1)];
          retries.current += 1;
          timer = window.setTimeout(() => setAttempt((value) => value + 1), delay);
          return;
        }
        retries.current = 0;
        setState({ key, data: undefined, stale: false, error });
      });
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
    // `fetcher` est recréé à chaque rendu ; la clé décrit entièrement la requête.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, attempt]);

  const reload = useCallback(() => {
    setState((previous) => ({ ...previous, error: null }));
    setAttempt((value) => value + 1);
  }, []);

  // Rafraîchissement silencieux : les données affichées restent en place pendant la nouvelle lecture.
  useEffect(() => {
    if (key === null) return;
    const listener = { key, reload: () => setAttempt((value) => value + 1) };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  }, [key]);

  return {
    data: current.data,
    error: current.error,
    loading: key !== null && current.data === undefined && !current.error,
    stale: current.stale,
    reload,
  };
}
