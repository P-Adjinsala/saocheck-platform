import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import ArrowRight from "../../ui/ArrowRight";
import { ROUTES, THEMATIQUES, VERDICTS } from "../../../constants/editorial";
import { useMediaResources } from "../../../data/mediaResources";
import { heroTeamUrl } from "../../../pages/public/portailImages";
import { useTr } from "../../editor/useTr";
import { CountUp } from "../motion";

function StatIcon({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-light text-brand-red">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-5 w-5"
      >
        {children}
      </svg>
    </span>
  );
}

// Tracés des icônes des chiffres clés.
const STAT_ICONS = {
  verdicts: (
    <>
      <path d="M12 3v18M6 21h12M5 7h14" />
      <path d="m5 7-3 7a3 3 0 0 0 6 0L5 7ZM19 7l-3 7a3 3 0 0 0 6 0l-3-7Z" />
    </>
  ),
  themes: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  guides: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Z" />
      <path d="M4 19a2 2 0 0 1 2-2h13" />
    </>
  ),
};

// Délai d'apparition (en secondes) des blocs du texte, l'un après l'autre.
const rise = (delay: number) => ({ animationDelay: `${delay}s` });

export default function HeroSection() {
  const tr = useTr();
  const guides = useMediaResources();

  // Chiffres réels du site : verdicts, thématiques et guides publiés.
  const stats = [
    { key: "verdicts", value: VERDICTS.length, label: tr("portal.home.hero.statVerdicts", "verdicts") },
    { key: "themes", value: THEMATIQUES.length, label: tr("portal.home.hero.statThemes", "thématiques") },
    { key: "guides", value: guides.length, label: tr("portal.home.hero.statGuides", "guides pratiques") },
  ] as const;

  return (
    <section className="relative flex min-h-[calc(100svh-5rem)] flex-col overflow-hidden bg-brand-light px-4 py-6 sm:px-6 sm:py-8 lg:px-[2.375rem] lg:py-10">
      {/* Anneaux décoratifs */}
      <span aria-hidden="true" className="pt-float-slow absolute -left-8 top-8 h-32 w-32 rounded-full border-[0.875rem] border-white/70" />
      <span
        aria-hidden="true"
        className="pt-float absolute bottom-6 right-6 hidden h-16 w-16 rounded-full border-8 border-white/70 lg:block"
      />

      <div className="relative w-full flex-1 overflow-hidden rounded-[2rem] bg-white shadow-xl lg:grid lg:grid-cols-[1.1fr_1fr]">
        {/* Texte */}
        <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:py-14 lg:pl-14 lg:pr-4">
          {/* Deux phrases : l'une sous l'autre, chacune sur une seule ligne (rouge puis gris) */}
          <h1 className="pt-rise font-display text-[clamp(1.6rem,2.6vw,3.2rem)] font-extrabold leading-tight tracking-tight">
            <span className="block text-brand-red sm:whitespace-nowrap">{tr("portal.home.hero.title1", "Vérifier l'information.")}</span>
            <span className="block text-gray-600 sm:whitespace-nowrap">
              {tr("portal.home.hero.title2", "Comprendre la désinformation.")}
            </span>
          </h1>

          <p className="pt-rise mt-5 max-w-xl text-base leading-relaxed text-gray-600 sm:text-lg" style={rise(0.1)}>
            {tr(
              "portal.home.hero.intro",
              "SaoCheck est une initiative de WenakLabs dédiée à la vérification des faits, à la lutte contre la désinformation et à l'éducation aux médias et à l'information au Tchad.",
            )}
          </p>

          <div className="pt-rise mt-8 flex flex-wrap items-center gap-x-6 gap-y-4" style={rise(0.2)}>
            <Link
              to={ROUTES.verifications}
              className="pt-shine inline-flex items-center justify-center rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {tr("portal.home.hero.ctaChecks", "Voir les vérifications")}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>

            <Link to={ROUTES.soumettre} className="group inline-flex items-center gap-3 text-sm font-semibold text-brand-red">
              <span
                aria-hidden="true"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-md ring-1 ring-gray-200 transition-transform group-hover:-translate-y-0.5"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 16V4M7 9l5-5 5 5M5 20h14" />
                </svg>
              </span>
              <span className="group-hover:underline">{tr("portal.home.hero.ctaSubmit", "Soumettre une information")}</span>
            </Link>
          </div>

          {/* Chiffres du site : le libellé <dt> précède la valeur <dd> (HTML valide), l'affichage reste inversé */}
          <dl className="pt-rise mt-10 grid max-w-xl grid-cols-3 gap-3 border-t border-gray-100 pt-6" style={rise(0.3)}>
            {stats.map((stat) => (
              <div key={stat.key} className="flex items-center gap-3">
                <StatIcon>{STAT_ICONS[stat.key]}</StatIcon>
                <div className="flex flex-col-reverse">
                  <dt className="mt-1 text-xs leading-4 text-gray-500">{stat.label}</dt>
                  <dd className="text-xl font-extrabold leading-none text-gray-900">
                    <CountUp value={stat.value} />
                  </dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        {/* Image : elle épouse la forme du panneau rouge (bord diagonal) ; un liseré rouge reste visible */}
        <div className="relative min-h-[26.25rem] sm:min-h-[30rem] lg:min-h-0">
          <div className="absolute inset-0 bg-gradient-to-br from-brand-red to-red-900 lg:[clip-path:polygon(9%_0,100%_0,100%_100%,-5%_100%)]" />

          <div className="absolute inset-0 overflow-hidden lg:[clip-path:polygon(14%_0,100%_0,100%_100%,0_100%)]">
            <img
              src={heroTeamUrl}
              alt={tr("portal.home.hero.photoAlt", "Trois jeunes professionnels tchadiens travaillant ensemble sur un ordinateur portable")}
              className="h-full w-full object-cover object-[58%_40%] transition-transform duration-[1.5s] ease-out hover:scale-105"
            />
          </div>

          {/* Anneau décoratif */}
          <span
            aria-hidden="true"
            className="pt-float pointer-events-none absolute -top-10 right-10 h-40 w-40 rounded-full border-[0.875rem] border-white/30"
          />
        </div>
      </div>
    </section>
  );
}
