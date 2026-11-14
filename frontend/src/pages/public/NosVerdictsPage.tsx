import { Link } from "react-router-dom";
import WorkShell from "../../components/public/section/WorkShell";
import { Reveal } from "../../components/public/motion";
import { ArrowUpRightIcon } from "../../components/public/ui";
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
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {verdicts.map((verdict, index) => {
            const count = counts[verdict.key] ?? 0;
            return (
              <Reveal as="li" key={verdict.key} delay={(index % 4) * 80}>
                <Link
                  to={`${ROUTES.verifications}?verdict=${verdict.key}`}
                  className="group relative flex h-full min-h-[17rem] flex-col justify-between overflow-hidden rounded-2xl bg-gray-50 p-6 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
                >
                  {/* Remplissage de la couleur du verdict au survol */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-out group-hover:scale-y-100 ${verdict.solid}`}
                  />

                  <span className="relative flex items-start justify-between">
                    <span className={`inline-flex rounded-full px-4 py-1.5 text-sm font-bold ${verdict.className}`}>{verdict.label}</span>
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white transition duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-gray-900"
                    >
                      <ArrowUpRightIcon />
                    </span>
                  </span>

                  <span className="relative mt-6 block">
                    <span className="block text-sm leading-6 text-gray-700 transition-colors duration-500 group-hover:text-white">
                      {verdict.description}
                    </span>
                    <span className="mt-4 block text-xs font-semibold text-gray-500 transition-colors duration-500 group-hover:text-white/85">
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
          className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-7 text-white shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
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
          className="group rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-2xl"
        >
          <span className="block font-display text-xl font-bold text-gray-900 group-hover:text-brand-red">{c.allTitle}</span>
          <span className="mt-2 block text-sm leading-6 text-gray-600">{c.allText}</span>
        </Link>
      </Reveal>
    </WorkShell>
  );
}
