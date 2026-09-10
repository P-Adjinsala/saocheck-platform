import { useMemo, useState } from "react";
import PublicLayout from "../../components/public/PublicLayout";
import VerificationCard from "../../components/public/VerificationCard";
import { verifications } from "../../data/verifications";

export default function VerificationsPage() {
const [query, setQuery] = useState("");
const [verdict, setVerdict] = useState("all");
const [category, setCategory] = useState("all");

const categories = useMemo(
() => [
"all",
...Array.from(new Set(verifications.map((item) => item.category))),
],
[]
);

const results = useMemo(() => {
const normalizedQuery = query.toLowerCase().trim();

return verifications.filter((item) => {
  const haystack = `
    ${item.title}
    ${item.summary}
    ${item.reference}
    ${item.category}
    ${item.verdict}
  `.toLowerCase();

  const matchesQuery =
    !normalizedQuery || haystack.includes(normalizedQuery);

  const matchesVerdict =
    verdict === "all" || item.verdict === verdict;

  const matchesCategory =
    category === "all" || item.category === category;

  return matchesQuery && matchesVerdict && matchesCategory;
});

}, [query, verdict, category]);

const resetFilters = () => {
setQuery("");
setVerdict("all");
setCategory("all");
};

return ( <PublicLayout> <main className="min-h-screen bg-[#f8f9fa] text-[#191c1d]"> <div className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">

```
      {/* En-tête */}
      <section>
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-[#191c1d] sm:text-4xl">
          Toutes les vérifications
        </h1>

        <p className="mt-3 max-w-3xl text-base leading-7 text-[#5b403d]">
          Parcourez notre base de données complète d'analyses et de
          vérifications de faits. Utilisez les filtres ci-dessous pour
          affiner votre recherche par sujet, verdict ou mot-clé.
        </p>
      </section>

      {/* Barre de filtres */}
      <section className="relative z-10 flex flex-col gap-4 rounded-lg border border-[#e4beba] bg-white p-4 shadow-sm md:flex-row md:items-center">

        {/* Recherche */}
        <div className="relative flex-1">
          <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[21px] text-gray-500">
            search
          </span>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Mots-clés..."
            className="w-full rounded-md border border-gray-300 bg-white py-3 pl-11 pr-4 text-sm text-gray-900 outline-none transition focus:border-[#af101a] focus:ring-1 focus:ring-[#af101a]"
          />
        </div>

        {/* Verdict */}
        <div className="relative w-full md:w-56">
          <select
            value={verdict}
            onChange={(e) => setVerdict(e.target.value)}
            className="w-full appearance-none rounded-md border border-gray-300 bg-white px-4 py-3 pr-10 text-sm text-gray-900 outline-none transition focus:border-[#af101a] focus:ring-1 focus:ring-[#af101a]"
          >
            <option value="all">Tous les verdicts</option>
            <option value="verified">Vrai</option>
            <option value="false">Faux</option>
            <option value="partial">Partiel</option>
            <option value="pending">En cours</option>
          </select>

          <span className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[20px] text-gray-500">
            expand_more
          </span>
        </div>

        {/* Catégorie */}
        <div className="relative w-full md:w-56">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full appearance-none rounded-md border border-gray-300 bg-white px-4 py-3 pr-10 text-sm text-gray-900 outline-none transition focus:border-[#af101a] focus:ring-1 focus:ring-[#af101a]"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "Toutes catégories" : item}
              </option>
            ))}
          </select>

          <span className="material-symbols-outlined pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[20px] text-gray-500">
            expand_more
          </span>
        </div>
      </section>

      {/* Résultats */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">
          {results.length} résultat{results.length > 1 ? "s" : ""}
        </p>

        {(query || verdict !== "all" || category !== "all") && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-sm font-semibold text-[#af101a] transition hover:underline"
          >
            Réinitialiser
          </button>
        )}
      </div>

      {/* Grille des vérifications */}
      {results.length > 0 ? (
        <section className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <VerificationCard key={item.id} item={item} />
          ))}
        </section>
      ) : (
        <section className="rounded-lg border border-dashed border-gray-300 bg-white p-12 text-center">
          <span className="material-symbols-outlined text-4xl text-gray-400">
            search_off
          </span>

          <h2 className="mt-4 font-display text-xl font-bold text-gray-800">
            Aucune vérification trouvée
          </h2>

          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">
            Aucune vérification ne correspond aux critères de recherche
            sélectionnés.
          </p>

          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 rounded-md bg-[#af101a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#93000a]"
          >
            Réinitialiser les filtres
          </button>
        </section>
      )}

      {/* Pagination */}
      <nav
        className="flex items-center justify-center gap-1 pt-4"
        aria-label="Pagination"
      >
        <button
          type="button"
          disabled
          className="flex h-10 w-10 items-center justify-center rounded-md text-gray-300"
          aria-label="Page précédente"
        >
          <span className="material-symbols-outlined text-[20px]">
            chevron_left
          </span>
        </button>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md bg-[#af101a] text-sm font-bold text-white"
          aria-current="page"
        >
          1
        </button>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium text-gray-600 transition hover:bg-gray-100"
        >
          2
        </button>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium text-gray-600 transition hover:bg-gray-100"
        >
          3
        </button>

        <span className="flex h-10 w-10 items-center justify-center text-sm text-gray-500">
          ...
        </span>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md text-sm font-medium text-gray-600 transition hover:bg-gray-100"
        >
          12
        </button>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center rounded-md text-gray-600 transition hover:bg-gray-100"
          aria-label="Page suivante"
        >
          <span className="material-symbols-outlined text-[20px]">
            chevron_right
          </span>
        </button>
      </nav>
    </div>
  </main>
</PublicLayout>

);
}
