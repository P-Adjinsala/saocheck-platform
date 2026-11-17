import CardVisual from "../../components/public/CardVisual";
import { useEffect } from "react";
import type { ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { Reveal } from "../../components/public/motion";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES, useEditorialVocabulary } from "../../constants/editorial";
import { PERIODS, verificationsContent } from "../../content/public/verifications";
import { CardSkeletons, LoadError } from "../../components/public/DataState";
import { useFormatDate, useLocalized } from "../../i18n/localized";
import { useFactChecks, type FactCheckFilters } from "../../services/factChecks";
import type { FactCheckCard } from "../../types/factCheck";
import { useDebouncedValue } from "../../utils/useDebouncedValue";

// Champs de saisie libre : on remplace l'entrée d'historique au lieu d'en créer une par lettre tapée.
const TYPED_PARAMS = new Set(["q", "du", "au"]);

const PAGE_SIZE = 6;

const pillField =
  "rounded-full border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm text-gray-800 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

// Date locale au format AAAA-MM-JJ (celui des filtres de l'API).
function isoDate(date: Date) {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Bornes de dates correspondant à la période choisie. */
function periodRange(period: string, from: string, to: string): Pick<FactCheckFilters, "from" | "to"> {
  const today = new Date();
  switch (period) {
    case "today":
      return { from: isoDate(today), to: isoDate(today) };
    case "week": {
      const start = new Date(today);
      start.setDate(start.getDate() - 7);
      return { from: isoDate(start) };
    }
    case "month":
      return { from: isoDate(new Date(today.getFullYear(), today.getMonth(), 1)) };
    case "year":
      return { from: isoDate(new Date(today.getFullYear(), 0, 1)) };
    case "custom":
      return { from: from || undefined, to: to || undefined };
    default:
      return {};
  }
}

function getPageNumbers(total: number, current: number): (number | "…")[] {
  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const result: (number | "…")[] = [];
  sorted.forEach((page, index) => {
    if (index > 0 && page - sorted[index - 1] > 1) result.push("…");
    result.push(page);
  });
  return result;
}

const href = (item: FactCheckCard) => `${ROUTES.verifications}/${item.slug}`;

function VerdictPill({ item }: { item: FactCheckCard }) {
  const { verdictsByKey } = useEditorialVocabulary();
  const verdict = verdictsByKey[item.verdict];
  if (!verdict) return null;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${verdict.className}`}>{verdict.label}</span>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? <path d="M19 12H5M11 6l-6 6 6 6" /> : <path d="M5 12h14M13 6l6 6-6 6" />}
    </svg>
  );
}

function RoundButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-800 transition-colors hover:border-gray-900 hover:bg-gray-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-gray-200 disabled:hover:bg-transparent disabled:hover:text-gray-800"
    >
      {children}
    </button>
  );
}

export default function VerificationsPage() {
  // Les filtres vivent dans l'URL : les liens (ex. ?verdict=faux depuis l'accueil) fonctionnent
  // et une recherche peut être partagée.
  const [searchParams, setSearchParams] = useSearchParams();
  const { list: c } = useLocalized(verificationsContent);
  const { verdicts, verdictsByKey, thematiques, thematiquesByKey } = useEditorialVocabulary();
  const formatDate = useFormatDate();
  usePageTitle(c.title);

  const query = searchParams.get("q") ?? "";
  const verdict = searchParams.get("verdict") ?? "all";
  const thematique = searchParams.get("thematique") ?? "all";
  const period = searchParams.get("periode") ?? "all";
  const from = searchParams.get("du") ?? "";
  const to = searchParams.get("au") ?? "";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  const setParam = (key: string, value: string, defaultValue = "") => {
    const next = new URLSearchParams(searchParams);
    if (value === defaultValue) next.delete(key);
    else next.set(key, value);
    if (key !== "page") next.delete("page");
    if (key === "periode" && value !== "custom") {
      next.delete("du");
      next.delete("au");
    }
    setSearchParams(next, { replace: TYPED_PARAMS.has(key) });
  };

  const hasFilters = Boolean(query || verdict !== "all" || thematique !== "all" || period !== "all");

  // Recherche côté serveur : la saisie est envoyée après une courte pause, pas à chaque lettre.
  const search = useDebouncedValue(query.trim(), 350);
  const filters: FactCheckFilters = {
    q: search || undefined,
    // Une valeur inconnue dans l'URL (lien ancien ou modifié à la main) est ignorée plutôt que refusée par l'API.
    verdict: verdictsByKey[verdict] ? verdict : undefined,
    thematique: thematiquesByKey[thematique] ? thematique : undefined,
    ...periodRange(period, from, to),
    limit: PAGE_SIZE,
    offset: (page - 1) * PAGE_SIZE,
  };
  const { data, error, loading, stale, reload } = useFactChecks(filters, { keepPrevious: true });

  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = page;
  const pageItems = data?.items ?? [];

  // Page hors limites (ex. lien vers ?page=9 après des suppressions) : retour à la dernière page.
  useEffect(() => {
    if (data && !stale && page > totalPages) goTo(totalPages);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, stale, page, totalPages]);

  // Changement de page de résultats : retour en haut de la liste.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [currentPage]);

  const resetFilters = () => setSearchParams(new URLSearchParams());
  const goTo = (target: number) => setParam("page", String(target), "1");

  // Bloc « à la une » : seulement sans filtre et sur la première page.
  const showFront = !hasFilters && currentPage === 1 && pageItems.length > 0;
  const featured = pageItems[0];
  const latest = pageItems.slice(1, 5);

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-5 py-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-[100rem] rounded-xl bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          {/* Titre et filtres */}
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{c.title}</h1>
              <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">{c.intro}</p>
            </div>

            <form
              role="search"
              onSubmit={(event) => event.preventDefault()}
              aria-label={c.filtersLabel}
              className="flex flex-wrap items-center gap-2"
            >
              <label htmlFor="q" className="sr-only">
                {c.search}
              </label>
              <input
                id="q"
                type="search"
                value={query}
                onChange={(event) => setParam("q", event.target.value)}
                placeholder={c.searchPlaceholder}
                className={`${pillField} w-full sm:w-56`}
              />

              <label htmlFor="verdict" className="sr-only">
                {c.verdict}
              </label>
              <select
                id="verdict"
                value={verdict}
                onChange={(event) => setParam("verdict", event.target.value, "all")}
                className={pillField}
              >
                <option value="all">{c.allVerdicts}</option>
                {verdicts.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>

              <label htmlFor="thematique" className="sr-only">
                {c.thematique}
              </label>
              <select
                id="thematique"
                value={thematique}
                onChange={(event) => setParam("thematique", event.target.value, "all")}
                className={pillField}
              >
                <option value="all">{c.allThematiques}</option>
                {thematiques.map((item) => (
                  <option key={item.key} value={item.key}>
                    {item.label}
                  </option>
                ))}
              </select>

              <label htmlFor="periode" className="sr-only">
                {c.date}
              </label>
              <select
                id="periode"
                value={period}
                onChange={(event) => setParam("periode", event.target.value, "all")}
                className={pillField}
              >
                {PERIODS.map((key) => (
                  <option key={key} value={key}>
                    {c.periods[key]}
                  </option>
                ))}
              </select>

              {period === "custom" && (
                <>
                  <label htmlFor="du" className="sr-only">
                    {c.from}
                  </label>
                  <input id="du" type="date" value={from} onChange={(event) => setParam("du", event.target.value)} className={pillField} />
                  <label htmlFor="au" className="sr-only">
                    {c.to}
                  </label>
                  <input id="au" type="date" value={to} onChange={(event) => setParam("au", event.target.value)} className={pillField} />
                </>
              )}

              {hasFilters && (
                <button type="button" onClick={resetFilters} className="px-2 text-sm font-semibold text-brand-red hover:underline">
                  {c.reset}
                </button>
              )}
            </form>
          </div>

          {/* À la une et dernières vérifications */}
          {showFront && featured && (
            <section className="mt-10 grid gap-8 lg:grid-cols-[1.75fr_1fr]" aria-label={c.featured}>
              <Link
                to={href(featured)}
                className="pt-rise group relative flex min-h-[21.25rem] items-end overflow-hidden rounded-xl bg-gray-900 lg:min-h-[26.875rem]"
              >
                <span className="absolute inset-0">
                  <CardVisual
                    image={featured.image}
                    thematique={featured.thematique}
                    verdict={featured.verdict}
                    imageClassName="transition-transform duration-700 group-hover:scale-105"
                  />
                </span>
                <span className="absolute inset-0 bg-gradient-to-t from-gray-900/90 via-gray-900/45 to-gray-900/10" />
                <span className="relative block p-6 sm:p-8">
                  <span className="flex flex-wrap items-center gap-2">
                    <VerdictPill item={featured} />
                    <span className="rounded-full bg-white/90 px-3 py-1 text-xs font-medium text-gray-800">
                      {thematiquesByKey[featured.thematique]?.label}
                    </span>
                  </span>
                  <span
                    lang={featured.lang}
                    className="mt-4 block max-w-2xl font-display text-xl font-semibold leading-snug text-white sm:text-3xl"
                  >
                    {featured.title}
                  </span>
                  <span className="mt-3 block text-xs text-white/75">{formatDate(featured.publishedAt)}</span>
                </span>
              </Link>

              <div>
                <h2 className="font-display text-2xl font-bold text-gray-900">{c.latest}</h2>
                <ul className="mt-5 space-y-5">
                  {latest.map((item, index) => (
                    <Reveal as="li" key={item.slug} delay={index * 80}>
                      <Link to={href(item)} className="group flex items-start gap-4">
                        <span className="block h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-brand-light">
                          <CardVisual
                            image={item.image}
                            thematique={item.thematique}
                            compact
                            imageClassName="transition-transform duration-500 group-hover:scale-110"
                          />
                        </span>
                        <span className="block">
                          <span
                            lang={item.lang}
                            className="line-clamp-3 text-sm font-semibold leading-5 text-gray-900 group-hover:text-brand-red"
                          >
                            {item.title}
                          </span>
                          <span className="mt-2 block text-xs text-gray-500">
                            {formatDate(item.publishedAt)} · {verdictsByKey[item.verdict]?.label}
                          </span>
                        </span>
                      </Link>
                    </Reveal>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {/* Toutes les vérifications */}
          <section className={`${showFront ? "mt-12 border-t border-gray-200 pt-10" : "mt-10"}`} aria-label={c.all}>
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-gray-900">
                {hasFilters ? c.results : c.all}
                <span className="ml-3 text-sm font-normal text-gray-500" aria-live="polite">
                  {data ? c.resultCount(total) : ""}
                </span>
              </h2>

              {totalPages > 1 && (
                <div className="flex items-center gap-2">
                  <RoundButton label={c.previousPage} disabled={currentPage === 1} onClick={() => goTo(currentPage - 1)}>
                    <Arrow direction="left" />
                  </RoundButton>
                  <RoundButton label={c.nextPage} disabled={currentPage === totalPages} onClick={() => goTo(currentPage + 1)}>
                    <Arrow direction="right" />
                  </RoundButton>
                </div>
              )}
            </div>

            {error ? (
              <LoadError onRetry={reload} className="mt-8" />
            ) : loading ? (
              <CardSkeletons count={PAGE_SIZE} className="mt-6" />
            ) : pageItems.length > 0 ? (
              <ul aria-busy={stale} className={`mt-6 grid grid-cols-1 gap-6 transition-opacity md:grid-cols-2 lg:grid-cols-3 ${stale ? "opacity-60" : ""}`}>
                {pageItems.map((item, index) => (
                  <Reveal as="li" key={item.slug} delay={(index % 3) * 80}>
                    <Link
                      to={href(item)}
                      className="group flex h-full flex-col rounded-lg bg-gray-50 p-3 ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
                    >
                      <span className="block aspect-[16/9] overflow-hidden rounded-xl bg-brand-light">
                        <CardVisual
                          image={item.image}
                          alt={item.imageAlt}
                          lang={item.lang}
                          thematique={item.thematique}
                          verdict={item.verdict}
                          imageClassName="transition-transform duration-500 group-hover:scale-105"
                        />
                      </span>
                      <span className="flex flex-1 flex-col px-2 pb-3 pt-4">
                        <span className="flex flex-wrap items-center gap-2">
                          <VerdictPill item={item} />
                          <span className="text-xs text-gray-500">{thematiquesByKey[item.thematique]?.label}</span>
                        </span>
                        <span lang={item.lang} className="mt-3 block">
                          <span className="line-clamp-2 font-display text-lg font-bold leading-6 text-gray-900 group-hover:text-brand-red">
                            {item.title}
                          </span>
                          <span className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">{item.excerpt}</span>
                        </span>
                        <span className="mt-auto pt-4 text-xs text-gray-500">{formatDate(item.publishedAt)}</span>
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </ul>
            ) : (
              <div className="mt-8 rounded-lg border border-dashed border-gray-300 bg-gray-50 p-12 text-center">
                <h3 className="font-display text-xl font-bold text-gray-800">{c.emptyTitle}</h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">{c.emptyText}</p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  {c.resetFilters}
                </button>
              </div>
            )}
          </section>

          {/* Pagination */}
          {totalPages > 1 && (
            <nav aria-label={c.pagination} className="mt-10 flex items-center justify-between gap-4 border-t border-gray-200 pt-6">
              <RoundButton label={c.previousPage} disabled={currentPage === 1} onClick={() => goTo(currentPage - 1)}>
                <Arrow direction="left" />
              </RoundButton>

              <ul className="flex items-center gap-2">
                {getPageNumbers(totalPages, currentPage).map((item, index) =>
                  item === "…" ? (
                    <li key={`gap-${index}`} className="px-1 text-sm text-gray-400" aria-hidden="true">
                      …
                    </li>
                  ) : (
                    <li key={item}>
                      <button
                        type="button"
                        onClick={() => goTo(item)}
                        aria-current={item === currentPage ? "page" : undefined}
                        className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                          item === currentPage ? "bg-gray-900 text-white" : "text-gray-600 hover:bg-gray-100"
                        }`}
                      >
                        {item}
                      </button>
                    </li>
                  ),
                )}
              </ul>

              <RoundButton label={c.nextPage} disabled={currentPage === totalPages} onClick={() => goTo(currentPage + 1)}>
                <Arrow direction="right" />
              </RoundButton>
            </nav>
          )}
        </div>
      </main>
    </PublicLayout>
  );
}
