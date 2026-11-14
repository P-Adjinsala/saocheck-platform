import { useState } from "react";
import { Link } from "react-router-dom";
import { Reveal } from "../../components/public/motion";
import { SectionTitle } from "../../components/public/section/SectionShell";
import StatTiles from "../../components/public/section/StatTiles";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";
import { LoadError, LoadingBlock } from "../../components/public/DataState";
import { correctionsContent } from "../../content/public/corrections";
import { useFormatDate, useLocalized } from "../../i18n/localized";
import { usePublicCorrections } from "../../services/factChecks";
import type { CorrectionEntry } from "../../types/factCheck";

// Archive publique des corrections et mises à jour (cahier, section 36),
// de la plus récente à la plus ancienne (GET /public/corrections).

const ALL = "all";
type Filter = typeof ALL | CorrectionEntry["kind"];

export default function CorrectionsPage() {
  const c = useLocalized(correctionsContent);
  const formatDate = useFormatDate();
  const [filter, setFilter] = useState<Filter>(ALL);
  const { data, error, loading, reload } = usePublicCorrections();
  const rows = data ?? [];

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
    <WorkShell title={c.title} subtitle={c.subtitle}>
      {/* Chiffres */}
      <StatTiles stats={stats} className="grid-cols-3" />

      {/* Archive */}
      <section>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionTitle title={c.historyTitle} />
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

        {error ? (
          <LoadError onRetry={reload} className="mt-8" />
        ) : loading ? (
          <LoadingBlock className="py-12" />
        ) : visible.length > 0 ? (
          <ul className="mt-8 space-y-4">
            {visible.map((row, index) => (
              <Reveal as="li" key={`${row.slug}-${row.date}-${index}`} delay={Math.min(index, 5) * 60}>
                <Link
                  to={`${ROUTES.verifications}/${row.slug}`}
                  className="group relative grid gap-4 overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:grid-cols-[11rem_1fr] sm:p-6"
                >
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <span className="relative">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                        row.kind === "mise-a-jour" ? "bg-gray-800 text-white" : "bg-red-100 text-red-800"
                      }`}
                    >
                      {row.kind === "mise-a-jour" ? c.badge.update : c.badge.correction}
                    </span>
                    <time
                      dateTime={row.date}
                      className="mt-2 block text-xs font-medium text-gray-500 transition-colors duration-500 group-hover:text-white/85"
                    >
                      {formatDate(row.date)}
                    </time>
                  </span>
                  <span className="relative">
                    <span
                      lang={row.lang}
                      className="block font-display text-base font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white"
                    >
                      {row.title}
                    </span>
                    <span
                      lang={row.lang}
                      className="mt-1 block text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90"
                    >
                      {row.text}
                    </span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </ul>
        ) : (
          <div className="relative mt-8 overflow-hidden rounded-3xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
            <span aria-hidden="true" className="absolute -left-10 -top-10 h-36 w-36 rounded-full border-[1rem] border-brand-red/10" />
            <span aria-hidden="true" className="absolute -bottom-12 -right-8 h-40 w-40 rounded-full bg-brand-red/5" />
            <p className="relative font-display text-xl font-bold text-gray-900">{c.emptyTitle}</p>
            <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">{c.emptyText}</p>
          </div>
        )}
      </section>

      {/* Actions */}
      <Reveal as="section" className="grid gap-5 md:grid-cols-2">
        <Link
          to={ROUTES.signalerErreur}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-7 text-white shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
        >
          <span
            aria-hidden="true"
            className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[1.125rem] border-white/10 transition-transform duration-500 group-hover:scale-125"
          />
          <span className="relative block font-display text-xl font-bold">{c.reportTitle}</span>
          <span className="relative mt-2 block text-sm leading-6 text-white/85">{c.reportText}</span>
        </Link>
        <Link
          to={ROUTES.politiqueCorrection}
          className="group rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl"
        >
          <span className="block font-display text-xl font-bold text-gray-900 group-hover:text-brand-red">{c.policyTitle}</span>
          <span className="mt-2 block text-sm leading-6 text-gray-600">{c.policyText}</span>
        </Link>
      </Reveal>
    </WorkShell>
  );
}
