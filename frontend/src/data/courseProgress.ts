import { useCallback, useSyncExternalStore } from "react";

/*
 * Progression des cours de l'espace EMI (comme l'achèvement des activités d'un cours Moodle) :
 * chaque module coché « terminé » est enregistré dans le navigateur, sur cet appareil uniquement.
 * Aucun compte ni envoi au serveur. Si le stockage est indisponible (navigation privée), la page
 * fonctionne quand même et la progression dure le temps de la visite.
 */

const PREFIX = "saocheck:emi:";
const EVENT = "saocheck:emi-progress";
const memory = new Map<string, string>();

function read(slug: string): string {
  try {
    return window.localStorage.getItem(PREFIX + slug) ?? memory.get(slug) ?? "[]";
  } catch {
    return memory.get(slug) ?? "[]";
  }
}

function write(slug: string, done: number[]) {
  const value = JSON.stringify([...new Set(done)].sort((a, b) => a - b));
  memory.set(slug, value);
  try {
    window.localStorage.setItem(PREFIX + slug, value);
  } catch {
    /* stockage indisponible : on garde la valeur en mémoire */
  }
  window.dispatchEvent(new Event(EVENT));
}

function parse(raw: string): number[] {
  try {
    const value = JSON.parse(raw);
    return Array.isArray(value) ? value.filter((item): item is number => Number.isInteger(item) && item >= 0) : [];
  } catch {
    return [];
  }
}

function subscribe(callback: () => void) {
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

/** Modules terminés d'un cours (indices), limités au nombre de modules du cours. */
export function useCourseProgress(slug: string, total: number) {
  const raw = useSyncExternalStore(
    subscribe,
    () => read(slug),
    () => "[]",
  );
  const done = parse(raw).filter((index) => index < total);

  const toggle = useCallback(
    (index: number) => {
      const current = parse(read(slug));
      write(slug, current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
    },
    [slug],
  );
  const complete = useCallback((index: number) => write(slug, [...parse(read(slug)), index]), [slug]);
  const reset = useCallback(() => write(slug, []), [slug]);

  const count = done.length;
  const percent = total > 0 ? Math.round((count / total) * 100) : 0;
  const status: "new" | "started" | "done" = count === 0 ? "new" : count >= total ? "done" : "started";
  return { done, count, total, percent, status, isDone: (index: number) => done.includes(index), toggle, complete, reset };
}
