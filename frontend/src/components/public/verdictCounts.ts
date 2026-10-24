import { factChecks } from "../../data/factChecks";

/** Nombre de vérifications publiées par verdict (clé de VERDICTS → total). */
export const VERDICT_COUNTS: Readonly<Record<string, number>> = factChecks.reduce<Record<string, number>>((acc, item) => {
  acc[item.verdict] = (acc[item.verdict] ?? 0) + 1;
  return acc;
}, {});
