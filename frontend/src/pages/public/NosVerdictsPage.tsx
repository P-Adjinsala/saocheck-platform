import { Link } from "react-router-dom";
import WorkShell from "../../components/public/section/WorkShell";
import { Reveal } from "../../components/public/motion";
import { ArrowUpRightIcon } from "../../components/public/ui";
import VerdictStamp from "../../components/public/VerdictStamp";
import { ROUTES, useEditorialVocabulary } from "../../constants/editorial";
import { verdictsPageContent } from "../../content/public/verdicts";
import { useLocalized } from "../../i18n/localized";
import { useVerdictCounts } from "../../services/factChecks";

// Les définitions viennent des verdicts de constants/editorial.ts, source unique du cahier.
export default function NosVerdictsPage() {
  const c = useLocalized(verdictsPageContent);
  const { verdicts } = useEditorialVocabulary();
  const counts = useVerdictCounts();

  return (
    <WorkShell title={c.title} subtitle={c.subtitle}>
      <section>
        <ul className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {verdicts.map((verdict, index) => {
            const count = counts[verdict.key] ?? 0;
            return (
              <Reveal as="li" key={verdict.key} delay={(index % 2) * 80}>
                <Link
                  to={`${ROUTES.verifications}?verdict=${verdict.key}`}
                  className="group relative flex h-full flex-col items-start gap-4 overflow-hidden rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-2xl sm:flex-row sm:items-center sm:gap-7 sm:p-6"
                >
                  {/* Remplissage de la couleur du verdict au survol */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-out group-hover:scale-y-100 ${verdict.solid}`}
                  />

                  <VerdictStamp
                    verdict={verdict.key}
                    label={verdict.label}
                    title=""
                    className={`relative h-24 w-24 shrink-0 transition duration-500 group-hover:-rotate-6 group-hover:scale-105 group-hover:text-white sm:h-36 sm:w-36 ${verdict.ink}`}
                  />

                  <span className="relative w-full min-w-0 flex-1">
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-display text-xl font-bold text-gray-900 transition-colors duration-500 group-hover:text-white">
                        {verdict.label}
                      </span>
                      <span
                        aria-hidden="true"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-gray-700 ring-1 ring-gray-200 transition duration-500 group-hover:rotate-45 group-hover:text-gray-900 group-hover:ring-transparent"
                      >
                        <ArrowUpRightIcon />
                      </span>
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-gray-700 transition-colors duration-500 group-hover:text-white">
                      {verdict.description}
                    </span>
                    <span className="mt-3 block text-xs font-semibold text-gray-500 transition-colors duration-500 group-hover:text-white/85">
                      {c.countLabel(count)}
                    </span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>
      </section>

      <Reveal as="section" className="grid gap-5 md:grid-cols-2">
        <Link
          to={ROUTES.methodologie}
          className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-7 text-white shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
        >
          <span
            aria-hidden="true"
            className="absolute -right-12 -top-12 h-40 w-40 rounded-full border-[1.125rem] border-white/10 transition-transform duration-500 group-hover:scale-125"
          />
          <span className="relative block font-display text-xl font-bold">{c.howTitle}</span>
          <span className="relative mt-2 block text-sm leading-6 text-white/85">{c.howText}</span>
        </Link>
        <Link
          to={ROUTES.verifications}
          className="group rounded-xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl"
        >
          <span className="block font-display text-xl font-bold text-gray-900 group-hover:text-brand-red">{c.allTitle}</span>
          <span className="mt-2 block text-sm leading-6 text-gray-600">{c.allText}</span>
        </Link>
      </Reveal>
    </WorkShell>
  );
}
