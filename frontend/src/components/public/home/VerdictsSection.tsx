import { Link } from "react-router-dom";
import SectionHeading from "./SectionHeading";
import { ROUTES, VERDICTS } from "../../../constants/editorial";
import { factChecks } from "../../../data/factChecks";

// Nombre de vérifications publiées par verdict.
const counts: Record<string, number> = {};
factChecks.forEach((item) => {
  counts[item.verdict] = (counts[item.verdict] ?? 0) + 1;
});

export default function VerdictsSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-red-900 to-brand-red px-4 py-16 text-white sm:px-6 sm:py-24 lg:px-8">
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes sc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-18px); } }
          .sc-float { animation: sc-float 7s ease-in-out infinite; }
          .sc-float-slow { animation: sc-float 11s ease-in-out infinite; }
        }
      `}</style>

      {/* Formes décoratives */}
      <span aria-hidden="true" className="sc-float absolute -left-16 top-20 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
      <span aria-hidden="true" className="sc-float-slow absolute bottom-10 right-1/3 h-48 w-48 rounded-full bg-black/20 blur-2xl" />
      <span aria-hidden="true" className="absolute -right-40 -top-40 h-[30rem] w-[30rem] rounded-full border border-white/15 motion-safe:animate-spin [animation-duration:70s]" />
      <span aria-hidden="true" className="absolute -right-24 -top-24 h-[20rem] w-[20rem] rounded-full border border-dashed border-white/20 motion-safe:animate-spin [animation-direction:reverse] [animation-duration:50s]" />

      <div className="relative mx-auto max-w-7xl">
        <SectionHeading
          dark
          eyebrow="Nos verdicts"
          title="Vérifications par verdict"
          subtitle="Huit verdicts, chacun avec une définition précise appliquée de la même manière à toutes nos vérifications."
        />

        <ul className="mt-14 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {VERDICTS.map((verdict) => {
            const count = counts[verdict.key] ?? 0;
            return (
              <li key={verdict.key}>
                <Link
                  to={`${ROUTES.verifications}?verdict=${verdict.key}`}
                  className="group relative flex h-full min-h-[13rem] flex-col justify-between overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-transparent hover:shadow-2xl"
                >
                  {/* Remplissage de la couleur du verdict au survol */}
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 origin-bottom scale-y-0 transition-transform duration-500 ease-out group-hover:scale-y-100 ${verdict.solid}`}
                  />

                  <span className="relative flex items-start justify-between">
                    <span className="font-display text-5xl font-extrabold leading-none text-white/25 transition-colors duration-500 group-hover:text-white/90">
                      {String(count).padStart(2, "0")}
                    </span>
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 transition duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-gray-900"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M7 17 17 7M8 7h9v9" />
                      </svg>
                    </span>
                  </span>

                  <span className="relative mt-6 block">
                    <span className="block font-display text-xl font-bold leading-6">{verdict.label}</span>
                    <span className="mt-0.5 block text-[11px] font-medium text-white/60 transition-colors duration-500 group-hover:text-white/85">
                      {count} vérification{count > 1 ? "s" : ""}
                    </span>
                    <span className="mt-2 line-clamp-3 block text-xs leading-5 text-white/75 transition-colors duration-500 group-hover:text-white/95">
                      {verdict.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-12 text-center">
          <Link
            to={ROUTES.verdicts}
            className="group inline-flex items-center gap-3 rounded-full bg-white py-1.5 pl-7 pr-1.5 text-sm font-semibold text-brand-red shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
          >
            Comprendre nos verdicts
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover:translate-x-1">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </p>
      </div>
    </section>
  );
}
