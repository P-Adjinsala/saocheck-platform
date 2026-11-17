import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { LoadError, LoadingBlock } from "../../components/public/DataState";
import { Reveal } from "../../components/public/motion";
import PublicLayout from "../../components/public/PublicLayout";
import { SectionTitle } from "../../components/public/section/SectionShell";
import StatTiles from "../../components/public/section/StatTiles";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES } from "../../constants/editorial";
import { PublicDashboardContext } from "../../context/PublicDashboard";
import { correctionsContent } from "../../content/public/corrections";
import { observatoireContent } from "../../content/public/observatoire";
import { useFormatDate, useLocalized } from "../../i18n/localized";
import { usePublicCorrections } from "../../services/factChecks";
import type { CorrectionEntry } from "../../types/factCheck";
import DashboardPage from "../dashboard/DashboardPage";
import VeillePage from "../dashboard/VeillePage";

/*
 * Observatoire de l'information : le tableau de bord et la veille de l'équipe, affichés tels quels sur le portail
 * (mêmes écrans, mêmes calculs, routes publiques /public/dashboard/…), puis l'historique des corrections
 * (cahier, section 36). Le texte des contenus signalés n'est jamais publié.
 */

type View = "overview" | "monitoring";

export default function ObservatoirePage() {
  const c = useLocalized(observatoireContent);
  const corrections = useLocalized(correctionsContent);
  const [params, setParams] = useSearchParams();
  const view: View = params.get("vue") === "veille" ? "monitoring" : "overview";
  usePageTitle(c.title);

  const show = (next: View) => {
    setParams(next === "monitoring" ? { vue: "veille" } : {}, { replace: true });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const tabs: { key: View | "corrections"; label: string; icon: string }[] = [
    { key: "overview", label: c.tabs.overview, icon: "fa-gauge-high" },
    { key: "monitoring", label: c.tabs.monitoring, icon: "fa-satellite-dish" },
    { key: "corrections", label: c.tabs.corrections, icon: "fa-clock-rotate-left" },
  ];

  return (
    <PublicLayout>
      <main className="bg-gray-100">
        <div className="mx-auto w-full max-w-[100rem] px-2 pt-8 sm:px-3 lg:px-[1.625rem]">
          {/* En-tête */}
          <header className="flex flex-col gap-5 px-1 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-bold uppercase tracking-widest text-gray-500">{c.eyebrow}</p>
              <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">{c.title}</h1>
              <p className="mt-2 text-sm leading-6 text-gray-600">{c.subtitle}</p>
            </div>
            <nav aria-label={c.tabsLabel} className="inline-flex w-fit shrink-0 rounded-full bg-white p-1 ring-1 ring-gray-200">
              {tabs.map((tab) =>
                tab.key === "corrections" ? (
                  <a
                    key={tab.key}
                    href="#corrections"
                    className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold text-gray-500 transition hover:text-gray-900"
                  >
                    <i className={`fa-solid ${tab.icon}`} aria-hidden="true" />
                    {tab.label}
                  </a>
                ) : (
                  <button
                    key={tab.key}
                    type="button"
                    aria-current={view === tab.key ? "page" : undefined}
                    onClick={() => show(tab.key as View)}
                    className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition duration-300 ${
                      view === tab.key ? "bg-gray-900 text-white shadow-sm" : "text-gray-500 hover:text-gray-900"
                    }`}
                  >
                    <i className={`fa-solid ${tab.icon}`} aria-hidden="true" />
                    {tab.label}
                  </button>
                ),
              )}
            </nav>
          </header>

          {/* Les écrans de l'équipe, en lecture publique */}
          <PublicDashboardContext.Provider value={true}>
            {view === "overview" ? <DashboardPage onShowMonitoring={() => show("monitoring")} /> : <VeillePage />}
          </PublicDashboardContext.Provider>

          {/* Ce que montre cette page */}
          <aside className="mx-3 border-s-4 border-gray-900 bg-white px-5 py-4 md:mx-4 lg:mx-5">
            <h2 className="text-sm font-bold text-gray-900">{c.methodTitle}</h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">{c.methodText}</p>
          </aside>

          <div className="mx-3 mt-8 bg-white p-5 shadow-sm sm:p-8 md:mx-4 lg:mx-5 lg:p-10">
            <CorrectionsHistory title={c.correctionsTitle} text={c.correctionsText} c={corrections} />
          </div>
          <div className="h-16" />
        </div>
      </main>
    </PublicLayout>
  );
}

/* ------------------------------------------------------------------ */
/* Historique des corrections (ancienne page « Corrections et mises à jour ») */
/* ------------------------------------------------------------------ */

const ALL = "all";
type Filter = typeof ALL | CorrectionEntry["kind"];

function CorrectionsHistory({ title, text, c }: { title: string; text: string; c: (typeof correctionsContent)["fr"] }) {
  const formatDate = useFormatDate();
  const location = useLocation();
  const [filter, setFilter] = useState<Filter>(ALL);
  const { data, error, loading, reload } = usePublicCorrections();
  const rows = data ?? [];

  // Arrivée par un lien « Corrections » (…/observatoire#corrections) : on descend jusqu'à l'historique.
  useEffect(() => {
    if (location.hash === "#corrections" && !loading) {
      document.getElementById("corrections")?.scrollIntoView({ block: "start" });
    }
  }, [location.hash, loading]);

  const tabs: { key: Filter; label: string }[] = [
    { key: ALL, label: c.tabs.all },
    { key: "correction", label: c.tabs.correction },
    { key: "mise-a-jour", label: c.tabs.update },
  ];
  const visible = filter === ALL ? rows : rows.filter((row) => row.kind === filter);
  const stats = [
    { value: rows.length, label: c.stats.total },
    { value: rows.filter((row) => row.kind === "correction").length, label: c.stats.corrections },
    { value: rows.filter((row) => row.kind === "mise-a-jour").length, label: c.stats.updates },
  ];

  return (
    <section id="corrections" className="scroll-mt-28 space-y-8">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <SectionTitle title={title} subtitle={text} />
        <div role="group" aria-label={c.filterLabel} className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              aria-pressed={filter === tab.key}
              onClick={() => setFilter(tab.key)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${
                filter === tab.key
                  ? "bg-gray-900 text-white shadow-lg"
                  : "bg-gray-100 text-gray-700 hover:-translate-y-0.5 hover:bg-gray-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <StatTiles stats={stats} className="grid-cols-3" />

      {error ? (
        <LoadError onRetry={reload} />
      ) : loading ? (
        <LoadingBlock className="py-12" />
      ) : visible.length > 0 ? (
        <ul className="space-y-4">
          {visible.map((row, index) => (
            <Reveal as="li" key={`${row.slug}-${row.date}-${index}`} delay={Math.min(index, 5) * 60}>
              <Link
                to={`${ROUTES.verifications}/${row.slug}`}
                className="group grid gap-4 bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl sm:grid-cols-[11rem_1fr] sm:p-6"
              >
                <span>
                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                      row.kind === "mise-a-jour" ? "bg-gray-800 text-white" : "bg-red-100 text-red-800"
                    }`}
                  >
                    {row.kind === "mise-a-jour" ? c.badge.update : c.badge.correction}
                  </span>
                  <time dateTime={row.date} className="mt-2 block text-xs font-medium text-gray-500">
                    {formatDate(row.date)}
                  </time>
                </span>
                <span>
                  <span lang={row.lang} className="block font-display text-base font-bold leading-6 text-gray-900 group-hover:underline">
                    {row.title}
                  </span>
                  <span lang={row.lang} className="mt-1 block text-sm leading-6 text-gray-600">
                    {row.text}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      ) : (
        <div className="border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center">
          <p className="font-display text-lg font-bold text-gray-900">{c.emptyTitle}</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">{c.emptyText}</p>
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <Link
          to={ROUTES.signalerErreur}
          className="group bg-gray-900 p-7 text-white shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
        >
          <span className="block font-display text-xl font-bold">{c.reportTitle}</span>
          <span className="mt-2 block text-sm leading-6 text-white/80">{c.reportText}</span>
        </Link>
        <Link
          to={ROUTES.politiqueCorrection}
          className="group bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl"
        >
          <span className="block font-display text-xl font-bold text-gray-900 group-hover:text-brand-red">{c.policyTitle}</span>
          <span className="mt-2 block text-sm leading-6 text-gray-600">{c.policyText}</span>
        </Link>
      </div>
    </section>
  );
}
