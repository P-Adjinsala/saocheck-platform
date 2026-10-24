/*
 * Client HTTP de l'API SaoCheck.
 *
 * - Adresse de base : VITE_API_BASE_URL (ex. « https://api.saocheck.org/api/v1 »), sinon « /api/v1 »
 *   sur le même domaine que le site (cas du déploiement derrière nginx et du proxy de développement).
 * - Le jeton de connexion est joint automatiquement aux requêtes.
 * - Toute réponse en erreur lève une ApiError avec le statut HTTP et le message renvoyé par l'API.
 */

const BASE_URL = (import.meta.env.VITE_API_BASE_URL || "/api/v1").replace(/\/+$/, "");

// ---------------------------------------------------------------------------
// Jeton de connexion
// ---------------------------------------------------------------------------

const TOKEN_KEY = "saocheck.token";

function storages(): Storage[] {
  // L'accès au stockage peut échouer (navigation privée stricte, cookies bloqués).
  try {
    return [window.sessionStorage, window.localStorage];
  } catch {
    return [];
  }
}

/**
 * « Se souvenir de moi » garde le jeton dans le stockage local (il survit à la fermeture du navigateur) ;
 * sinon il reste dans le stockage de session de l'onglet.
 */
export const tokenStore = {
  get(): string | null {
    for (const storage of storages()) {
      try {
        const token = storage.getItem(TOKEN_KEY);
        if (token) return token;
      } catch {
        // Stockage indisponible : on essaie le suivant.
      }
    }
    return null;
  },
  /** Vrai si le jeton est gardé au-delà de la session (« Se souvenir de moi »). */
  remembered(): boolean {
    try {
      return Boolean(window.localStorage.getItem(TOKEN_KEY));
    } catch {
      return false;
    }
  },
  set(token: string, remember: boolean) {
    this.clear();
    const [session, local] = storages();
    try {
      (remember ? local : session)?.setItem(TOKEN_KEY, token);
    } catch {
      // Sans stockage, la session ne dure que le temps de la page.
    }
  },
  clear() {
    for (const storage of storages()) {
      try {
        storage.removeItem(TOKEN_KEY);
      } catch {
        // Rien à effacer.
      }
    }
  },
};

// Appelé quand l'API refuse le jeton (expiré ou révoqué) : le contexte d'authentification déconnecte l'utilisateur.
let unauthorizedHandler: (() => void) | null = null;

export function onUnauthorized(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

// ---------------------------------------------------------------------------
// Erreurs
// ---------------------------------------------------------------------------

type ValidationIssue = { loc?: (string | number)[]; msg?: string };

/** Erreur renvoyée par l'API, avec le statut HTTP et le détail d'origine. */
export class ApiError extends Error {
  readonly status: number;
  readonly detail: unknown;

  constructor(status: number, detail: unknown) {
    super(ApiError.describe(status, detail));
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }

  /** Message lisible : texte de l'API, premier problème de validation, ou message générique. */
  private static describe(status: number, detail: unknown): string {
    if (typeof detail === "string") return detail;
    if (Array.isArray(detail) && detail.length > 0) {
      const first = detail[0] as ValidationIssue;
      if (first?.msg) return first.msg;
    }
    if (detail && typeof detail === "object" && "message" in detail && typeof detail.message === "string") {
      return detail.message;
    }
    if (status === 0) return "Le serveur est injoignable. Vérifiez votre connexion.";
    return `Erreur ${status}`;
  }
}

export function isApiError(error: unknown, status?: number): error is ApiError {
  return error instanceof ApiError && (status === undefined || error.status === status);
}

/** Vrai si la requête a été annulée (changement de page, nouvelle recherche…). */
export function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

// ---------------------------------------------------------------------------
// Requêtes
// ---------------------------------------------------------------------------

export type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue>;

type RequestOptions = {
  query?: QueryParams;
  signal?: AbortSignal;
};

/** Paramètres d'URL, sans les valeurs vides. */
export function toSearch(query?: QueryParams): string {
  if (!query) return "";
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "") continue;
    params.set(key, String(value));
  }
  const search = params.toString();
  return search ? `?${search}` : "";
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null;
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

async function request<T>(method: string, path: string, body?: unknown, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers({ Accept: "application/json" });
  const token = tokenStore.get();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body; // le navigateur fixe lui-même le type multipart et sa délimitation
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}${toSearch(options.query)}`, {
      method,
      headers,
      body: payload,
      signal: options.signal,
    });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(0, null);
  }

  const data = await readBody(response);
  if (!response.ok) {
    // Seul le jeton encore en usage ferme la session : une requête partie avec un ancien jeton
    // (ex. juste avant une reconnexion après changement de mot de passe) ne doit pas effacer le nouveau.
    if (response.status === 401 && token && tokenStore.get() === token) {
      tokenStore.clear();
      unauthorizedHandler?.();
    }
    const detail = data && typeof data === "object" && "detail" in data ? data.detail : data;
    throw new ApiError(response.status, detail);
  }
  return data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>("GET", path, undefined, options),
  post: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) => request<T>("POST", path, body, options),
  patch: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PATCH", path, body, options),
  put: <T = unknown>(path: string, body?: unknown, options?: RequestOptions) => request<T>("PUT", path, body, options),
  delete: <T = void>(path: string, options?: RequestOptions) => request<T>("DELETE", path, undefined, options),
};
