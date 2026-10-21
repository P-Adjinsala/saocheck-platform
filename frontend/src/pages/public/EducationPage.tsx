import { useState } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ROUTES } from "../../constants/editorial";
import {
  MEDIA_CATEGORIES,
  mediaResources,
  readingMinutes,
  resourcePath,
  type MediaCategory,
  type MediaResource,
} from "../../data/mediaResources";

// Visuels : dégradés aux couleurs du design system selon la rubrique.
const tone: Record<MediaCategory, string> = {
  Comprendre: "from-brand-red to-red-900",
  Vérifier: "from-gray-700 to-gray-900",
  "Se protéger": "from-red-800 to-gray-900",
};

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="border-b border-gray-200 pb-2">
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-700">
        {children}
      </h2>
    </div>
  );
}

function Tile({ resource, className = "" }: { resource: MediaResource; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${tone[resource.category]} ${className}`}
    >
      <span className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white/10" />
      <span className="material-symbols-outlined relative text-white" style={{ fontSize: "inherit" }}>
        {resource.icon}
      </span>
    </span>
  );
}

function Arrow({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {direction === "left" ? <path d="m15 6-6 6 6 6" /> : <path d="m9 6 6 6-6 6" />}
    </svg>
  );
}

const SLIDES = 3;

export default function EducationPage() {
  const [slide, setSlide] = useState(0);
  const [category, setCategory] = useState<MediaCategory | "Tous">("Tous");

  const featured = mediaResources.slice(0, SLIDES);
  const current = featured[slide];
  const briefs = mediaResources.slice(SLIDES, SLIDES + 3);
  const sidebar = mediaResources.slice(-4);

  const visible =
    category === "Tous"
      ? mediaResources
      : mediaResources.filter((resource) => resource.category === category);

  const tabs: (MediaCategory | "Tous")[] = ["Tous", ...MEDIA_CATEGORIES];

  return (
    <PublicLayout>
      <main className="bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          {/* Bandeau : titre et rubriques */}
          <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <nav aria-label="Fil d'Ariane" className="flex gap-2 text-xs text-gray-500">
                <Link to={ROUTES.home} className="hover:text-brand-red">Accueil</Link>
                <span aria-hidden="true">/</span>
                <span className="text-gray-800">Éducation aux médias</span>
              </nav>
              <h1 className="mt-1 font-display text-lg font-extrabold tracking-tight text-gray-900 sm:text-xl">
                Éducation aux médias et à l'information
              </h1>
            </div>

            <div role="group" aria-label="Rubriques" className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={category === tab}
                  onClick={() => setCategory(tab)}
                  className={`font-medium transition-colors ${
                    category === tab ? "text-gray-900 underline decoration-brand-red decoration-2 underline-offset-8" : "text-gray-500 hover:text-brand-red"
                  }`}
                >
                  {tab === "Tous" ? "À la une" : tab}
                </button>
              ))}
            </div>
          </div>

          {/* Grand visuel à la une */}
          <section aria-label="À la une" className="mt-6">
            <article className="relative flex min-h-[380px] items-end overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red text-white sm:min-h-[420px]">
              <span aria-hidden="true" className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[28px] border-white/10" />
              <span aria-hidden="true" className="absolute right-24 top-24 h-40 w-40 rounded-full bg-white/10 blur-xl" />
              <span
                aria-hidden="true"
                className="material-symbols-outlined absolute bottom-6 right-10 hidden text-white/10 sm:block"
                style={{ fontSize: "260px", lineHeight: 1 }}
              >
                {current.icon}
              </span>

              <div className="relative w-full max-w-2xl p-6 sm:p-10" aria-live="polite">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
                  {current.category}
                </p>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
                  {current.title}
                </h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-white/80">
                  {current.description}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/20 pt-4 text-xs text-white/75">
                  <span>Guide pratique</span>
                  <span>{current.blocks.length} étapes</span>
                  <span>{readingMinutes(current)} min de lecture</span>
                  <Link
                    to={resourcePath(current.slug)}
                    className="ml-auto inline-flex rounded-full bg-white px-5 py-2 text-xs font-semibold text-brand-red transition-opacity hover:opacity-90"
                  >
                    Lire le guide
                  </Link>
                </div>
              </div>

              {/* Commandes du carrousel */}
              <div className="absolute right-5 top-5 flex items-center gap-2 text-gray-900">
                <span className="mr-1 text-xs text-white/70">
                  {slide + 1} / {featured.length}
                </span>
                <button
                  type="button"
                  aria-label="Guide précédent"
                  onClick={() => setSlide((slide - 1 + featured.length) % featured.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-white/90 transition hover:bg-white"
                >
                  <Arrow direction="left" />
                </button>
                <button
                  type="button"
                  aria-label="Guide suivant"
                  onClick={() => setSlide((slide + 1) % featured.length)}
                  className="flex h-8 w-8 items-center justify-center rounded-md bg-white/90 transition hover:bg-white"
                >
                  <Arrow direction="right" />
                </button>
              </div>
            </article>
          </section>

          {/* En bref */}
          <section className="mt-10" aria-label="En bref">
            <SectionLabel>En bref</SectionLabel>
            <ul className="mt-4 grid gap-6 md:grid-cols-3">
              {briefs.map((resource) => (
                <li key={resource.slug}>
                  <Link to={resourcePath(resource.slug)} className="group flex items-center gap-3">
                    <Tile resource={resource} className="h-14 w-[4.5rem] shrink-0 rounded-md text-[28px]" />
                    <span>
                      <span className="line-clamp-2 text-sm font-semibold leading-5 text-gray-900 group-hover:text-brand-red">
                        {resource.title}
                      </span>
                      <span className="mt-1 block text-[11px] text-gray-500">
                        {resource.category} · {readingMinutes(resource)} min
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          {/* Tous les guides et colonne latérale */}
          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_20rem]">
            <section aria-label="Tous les guides">
              <SectionLabel>Tous les guides</SectionLabel>
              <ul className="mt-5 grid gap-x-6 gap-y-8 sm:grid-cols-2">
                {visible.map((resource) => (
                  <li key={resource.slug}>
                    <Link to={resourcePath(resource.slug)} className="group block">
                      <Tile
                        resource={resource}
                        className="aspect-[4/3] w-full rounded-xl text-[64px] transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                      <span className="mt-2 block text-[11px] text-gray-500">
                        {resource.category} · {readingMinutes(resource)} min de lecture
                      </span>
                      <span className="mt-1 block font-display text-base font-semibold leading-6 text-gray-900 group-hover:text-brand-red">
                        {resource.title}
                      </span>
                      <span className="mt-1 line-clamp-2 block text-sm leading-6 text-gray-600">
                        {resource.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <aside className="lg:border-l lg:border-gray-200 lg:pl-8" aria-label="À la une">
              <SectionLabel>À lire aussi</SectionLabel>
              <ul className="mt-2 divide-y divide-gray-100">
                {sidebar.map((resource) => (
                  <li key={resource.slug} className="py-4">
                    <Link to={resourcePath(resource.slug)} className="group block">
                      <span className="block text-sm font-semibold leading-5 text-gray-900 group-hover:text-brand-red">
                        {resource.title}
                      </span>
                      <span className="mt-1.5 block text-[11px] text-gray-500">
                        {resource.category} · {readingMinutes(resource)} min
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-red-900 p-6 text-white">
                <p className="font-display text-lg font-semibold leading-6">
                  Un doute sur une information ?
                </p>
                <p className="mt-2 text-sm leading-6 text-white/80">
                  Transmettez-la à l'équipe SaoCheck. La soumission ne garantit
                  pas qu'elle fera l'objet d'une vérification.
                </p>
                <Link
                  to={ROUTES.soumettre}
                  className="mt-5 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-brand-red hover:opacity-90"
                >
                  Soumettre une information
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
