import { Link } from "react-router-dom";
import { ROUTES, useEditorialVocabulary } from "../../../constants/editorial";
import { useTr } from "../../editor/useTr";
import { useVerdictCounts } from "../../../services/factChecks";
import { Reveal } from "../motion";
import SectionHeading from "./SectionHeading";
import VerdictStamp from "../VerdictStamp";
import { ArrowUpRightIcon, PillLink } from "../ui";

export default function VerdictsSection() {
  const { verdicts } = useEditorialVocabulary();
  const counts = useVerdictCounts();
  const tr = useTr();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-red-900 to-brand-red px-5 py-16 text-white sm:py-24 lg:px-[2.375rem]">
      {/* Formes décoratives */}
      <span aria-hidden="true" className="pt-float absolute -left-16 top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <span aria-hidden="true" className="pt-float-slow absolute bottom-10 right-1/3 h-48 w-48 rounded-full bg-black/20 blur-2xl" />
      <span
        aria-hidden="true"
        className="absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full border border-white/15 motion-safe:animate-spin [animation-duration:70s]"
      />
      <span
        aria-hidden="true"
        className="absolute -right-24 -top-24 h-[20rem] w-[20rem] rounded-full border border-dashed border-white/20 motion-safe:animate-spin [animation-direction:reverse] [animation-duration:50s]"
      />

      <div className="relative mx-auto max-w-[100rem]">
        <SectionHeading
          dark
          eyebrow={tr("portal.home.verdicts.eyebrow", "Nos verdicts")}
          title={tr("portal.home.verdicts.title", "Vérifications par verdict")}
          subtitle={tr(
            "portal.home.verdicts.subtitle",
            "Huit verdicts, chacun avec une définition précise appliquée de la même manière à toutes nos vérifications.",
          )}
        />

        <ul className="mt-14 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {verdicts.map((verdict, index) => {
            const count = counts[verdict.key] ?? 0;
            return (
              <Reveal as="li" key={verdict.key} delay={(index % 4) * 80}>
                <Link
                  to={`${ROUTES.verifications}?verdict=${verdict.key}`}
                  className="group relative flex h-full min-h-[13rem] flex-col justify-between overflow-hidden rounded-lg border border-white/20 bg-white/10 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-transparent hover:shadow-2xl"
                >
                  {/* Remplissage de la couleur du verdict au survol */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-out group-hover:scale-y-100 ${verdict.solid}`}
                  />
                  <span className="relative flex items-start justify-between">
                    <VerdictStamp
                      verdict={verdict.key}
                      label={verdict.label}
                      title=""
                      className="h-20 w-20 text-white/70 transition duration-500 group-hover:-rotate-6 group-hover:scale-105 group-hover:text-white sm:h-24 sm:w-24"
                    />
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-gray-900"
                    >
                      <ArrowUpRightIcon />
                    </span>
                  </span>
                  <span className="relative mt-6 block">
                    <span className="block font-display text-xl font-bold leading-6">{verdict.label}</span>
                    <span className="mt-0.5 block text-[0.6875rem] font-medium text-white/60 transition-colors duration-500 group-hover:text-white/85">
                      {count}{" "}
                      {count > 1
                        ? tr("portal.home.verdicts.checksMany", "vérifications")
                        : tr("portal.home.verdicts.checksOne", "vérification")}
                    </span>
                    <span className="mt-2 line-clamp-3 block text-xs leading-5 text-white/75 transition-colors duration-500 group-hover:text-white/95">
                      {verdict.description}
                    </span>
                  </span>
                </Link>
              </Reveal>
            );
          })}
        </ul>

        <p className="mt-12 text-center">
          <PillLink to={ROUTES.verdicts} variant="light">
            {tr("portal.home.verdicts.cta", "Comprendre nos verdicts")}
          </PillLink>
        </p>
      </div>
    </section>
  );
}
