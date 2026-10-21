import { useState } from "react";
import { Link } from "react-router-dom";
import WorkShell from "../../components/public/section/WorkShell";
import { ROUTES } from "../../constants/editorial";
import { factChecks } from "../../data/factChecks";
import { formatDate } from "../../utils/formatDate";

// Archive publique des corrections et mises à jour (cahier, section 36).
// Les lignes viennent du champ `corrections` de chaque fact-check.
type Row = {
  date: string;
  slug: string;
  title: string;
  kind: "correction" | "mise-a-jour";
  text: string;
};

const rows: Row[] = factChecks
  .flatMap((factCheck) =>
    (factCheck.corrections ?? []).map((correction) => ({
      date: correction.date,
      slug: factCheck.slug,
      title: factCheck.title,
      kind: correction.kind ?? ("correction" as const),
      text: correction.text,
    })),
  )
  .sort((a, b) => b.date.localeCompare(a.date));

const tabs: { key: "all" | Row["kind"]; label: string }[] = [
  { key: "all", label: "Tout" },
  { key: "correction", label: "Corrections" },
  { key: "mise-a-jour", label: "Mises à jour" },
];

export default function CorrectionsPage() {
  const [filter, setFilter] = useState<"all" | Row["kind"]>("all");

  const visible = filter === "all" ? rows : rows.filter((row) => row.kind === filter);
  const stats = [
    { value: rows.length, label: "au total" },
    { value: rows.filter((row) => row.kind === "correction").length, label: "corrections" },
    { value: rows.filter((row) => row.kind === "mise-a-jour").length, label: "mises à jour" },
  ];

  return (
    <WorkShell
      title="Corrections et mises à jour"
      subtitle="L'historique des corrections et mises à jour significatives apportées aux vérifications de SaoCheck."
    >
      {/* Chiffres */}
      <dl className="grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="group relative overflow-hidden rounded-2xl bg-gray-50 px-5 py-6 text-center ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
          >
            <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-y-100" />
            <dd className="relative font-display text-4xl font-extrabold text-gray-900 transition-colors duration-500 group-hover:text-white">
              {stat.value}
            </dd>
            <dt className="relative mt-1 text-xs font-medium text-gray-500 transition-colors duration-500 group-hover:text-white/85">
              {stat.label}
            </dt>
          </div>
        ))}
      </dl>

      {/* Archive */}
      <section>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Historique
            </h2>
            <span aria-hidden="true" className="mt-2 block h-0.5 w-14 bg-brand-red" />
          </div>
          <div role="group" aria-label="Filtrer par type" className="flex flex-wrap gap-2">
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

        {visible.length > 0 ? (
          <ul className="mt-8 space-y-4">
            {visible.map((row) => (
              <li key={`${row.slug}-${row.date}`}>
                <Link
                  to={`${ROUTES.verifications}/${row.slug}`}
                  className="group relative grid gap-4 overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:grid-cols-[11rem_1fr] sm:p-6"
                >
                  <span aria-hidden="true" className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100" />
                  <span className="relative">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                      row.kind === "mise-a-jour" ? "bg-gray-800 text-white" : "bg-red-100 text-red-800"
                    }`}>
                      {row.kind === "mise-a-jour" ? "Mise à jour" : "Correction"}
                    </span>
                    <time dateTime={row.date} className="mt-2 block text-xs font-medium text-gray-500 transition-colors duration-500 group-hover:text-white/85">
                      {formatDate(row.date)}
                    </time>
                  </span>
                  <span className="relative">
                    <span className="block font-display text-base font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                      {row.title}
                    </span>
                    <span className="mt-1 block text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                      {row.text}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="relative mt-8 overflow-hidden rounded-3xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
            <span aria-hidden="true" className="absolute -left-10 -top-10 h-36 w-36 rounded-full border-[16px] border-brand-red/10" />
            <span aria-hidden="true" className="absolute -bottom-12 -right-8 h-40 w-40 rounded-full bg-brand-red/5" />
            <p className="relative font-display text-xl font-bold text-gray-900">
              Aucune correction ni mise à jour n'a été publiée à ce jour.
            </p>
            <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
              Lorsqu'une erreur est confirmée ou qu'une vérification est complétée,
              nous le signalons dans l'article concerné et en gardons la trace ici.
            </p>
          </div>
        )}
      </section>

      {/* Actions */}
      <section className="grid gap-5 md:grid-cols-2">
        <Link
          to={ROUTES.signalerErreur}
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-7 text-white shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
        >
          <span aria-hidden="true" className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[18px] border-white/10 transition-transform duration-500 group-hover:scale-125" />
          <span className="relative block font-display text-xl font-bold">Vous avez repéré une erreur ?</span>
          <span className="relative mt-2 block text-sm leading-6 text-white/85">
            Signalez-la-nous, avec des sources publiques et vérifiables lorsque c'est possible.
          </span>
        </Link>
        <Link
          to={ROUTES.politiqueCorrection}
          className="group rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl"
        >
          <span className="block font-display text-xl font-bold text-gray-900 group-hover:text-brand-red">Notre politique de correction</span>
          <span className="mt-2 block text-sm leading-6 text-gray-600">
            Comment nous traitons les signalements et ce qui se passe lorsqu'une erreur est confirmée.
          </span>
        </Link>
      </section>
    </WorkShell>
  );
}
