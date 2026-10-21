import { Link } from "react-router-dom";
import SectionHeading from "./SectionHeading";
import { LOGO_URL } from "../../../constants/brand";
import { ROUTES } from "../../../constants/editorial";

// Textes : cahier de contenu (SaoCheck et WenakLabs, organisation éditoriale).
const facts = [
  {
    icon: "hub",
    title: "Une initiative de WenakLabs",
    text: "Hub d'innovation numérique engagé dans le développement des usages et solutions numériques au Tchad.",
  },
  {
    icon: "edit_note",
    title: "Un cadre éditorial propre",
    text: "SaoCheck dispose d'un processus éditorial dédié à la production et à la validation de ses contenus.",
  },
  {
    icon: "balance",
    title: "Des verdicts fondés sur les preuves",
    text: "Les conclusions reposent sur les éléments de preuve recueillis et analysés par l'équipe éditoriale.",
  },
];

const flow = [
  "WenakLabs",
  "SaoCheck",
  "Fact-checker",
  "Éditeur",
  "Rédacteur en chef",
  "Publication",
];

export default function WenaklabsSection() {
  return (
    <section className="relative overflow-hidden bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <style>{`
        @media (prefers-reduced-motion: no-preference) {
          @keyframes sc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-16px); } }
          .sc-float { animation: sc-float 7s ease-in-out infinite; }
          .sc-float-slow { animation: sc-float 11s ease-in-out infinite; }
        }
      `}</style>

      <span aria-hidden="true" className="absolute -left-24 bottom-10 h-72 w-72 rounded-full border-[28px] border-brand-red/5" />

      <div className="relative mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Notre organisation"
          title="SaoCheck et WenakLabs"
          subtitle="SaoCheck est une initiative de WenakLabs. Cette relation est assumée publiquement, avec un cadre éditorial propre à la vérification des faits."
        />

        <div className="mt-14 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {/* Visuel : deux cercles imbriqués */}
          <div className="relative flex min-h-[26rem] items-center justify-center overflow-hidden rounded-[2rem] bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 shadow-xl">
            <span aria-hidden="true" className="sc-float absolute -left-12 top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
            <span aria-hidden="true" className="sc-float-slow absolute -bottom-10 right-6 h-44 w-44 rounded-full bg-black/20 blur-2xl" />

            {/* Grand cercle : WenakLabs */}
            <div className="relative flex h-[19rem] w-[19rem] items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-sm sm:h-[22rem] sm:w-[22rem]">
              {/* Orbite avec point */}
              <span aria-hidden="true" className="absolute inset-3 rounded-full border border-dashed border-white/25 motion-safe:animate-spin [animation-duration:30s]">
                <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-lg" />
              </span>

              <span className="absolute top-8 rounded-full bg-white/15 px-4 py-1 text-xs font-semibold tracking-wide text-white">
                WenakLabs
              </span>

              {/* Petit cercle : SaoCheck */}
              <div className="relative flex h-40 w-40 flex-col items-center justify-center rounded-full bg-white shadow-2xl ring-8 ring-white/20 transition-transform duration-500 hover:scale-105 sm:h-44 sm:w-44">
                <img src={LOGO_URL} alt="SaoCheck" className="h-9 w-auto max-w-[8rem] object-contain" />
                <span className="mt-2 text-[11px] font-semibold text-gray-500">Initiative</span>
              </div>
            </div>
          </div>

          {/* Points clés */}
          <div className="flex flex-col justify-center">
            <ul className="space-y-4">
              {facts.map((fact) => (
                <li key={fact.title}>
                  <div className="group relative overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                    {/* Remplissage rouge qui avance de gauche à droite */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-left scale-x-0 bg-gradient-to-r from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-x-100"
                    />
                    <div className="relative flex items-start gap-4">
                      <span
                        aria-hidden="true"
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm transition duration-500 group-hover:rotate-6 group-hover:bg-white"
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: "26px" }}>
                          {fact.icon}
                        </span>
                      </span>
                      <div>
                        <h3 className="font-display text-base font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                          {fact.title}
                        </h3>
                        <p className="mt-1 text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                          {fact.text}
                        </p>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <p className="mt-8">
              <Link
                to={ROUTES.saocheckWenaklabs}
                className="group inline-flex items-center gap-3 rounded-full bg-gray-900 py-1.5 pl-7 pr-1.5 text-sm font-semibold text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
              >
                En savoir plus
                <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red transition-transform duration-300 group-hover:translate-x-1">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </p>
          </div>
        </div>

        {/* Organisation éditoriale : parcours de chaque vérification */}
        <div className="mt-8 rounded-[2rem] bg-gray-50 p-6 ring-1 ring-gray-200 sm:p-10">
          <div className="text-center">
            <h3 className="font-display text-2xl font-extrabold tracking-tight text-gray-900">
              Organisation éditoriale
            </h3>
            <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-gray-600">
              Chaque vérification passe par plusieurs niveaux de responsabilité
              avant sa publication.
            </p>
          </div>

          <ol className="relative mt-10 grid gap-6 sm:grid-cols-3 lg:grid-cols-6 lg:gap-2">
            <span aria-hidden="true" className="absolute left-[8%] right-[8%] top-7 hidden h-0.5 bg-gradient-to-r from-gray-200 via-brand-red/40 to-gray-200 lg:block" />
            {flow.map((step, index) => (
              <li key={step} className="group relative flex flex-col items-center text-center">
                <span className="relative flex h-14 w-14 items-center justify-center rounded-full bg-white font-display text-lg font-extrabold text-gray-400 shadow-md ring-2 ring-gray-200 transition duration-300 group-hover:-translate-y-1.5 group-hover:scale-110 group-hover:bg-brand-red group-hover:text-white group-hover:shadow-xl group-hover:ring-brand-red">
                  {index + 1}
                </span>
                <span className="mt-3 text-sm font-semibold text-gray-900 transition-colors duration-300 group-hover:text-brand-red">
                  {step}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
