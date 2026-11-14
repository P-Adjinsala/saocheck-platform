import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MEDIA_TONE } from "../../components/public/mediaTone";
import { Reveal, prefersReducedMotion } from "../../components/public/motion";
import PublicLayout from "../../components/public/PublicLayout";
import SubmitPromoCard from "../../components/public/SubmitPromoCard";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES } from "../../constants/editorial";
import { usePortalCommon } from "../../content/public/common";
import { educationContent } from "../../content/public/education";
import {
  MEDIA_CATEGORIES,
  MEDIA_CATEGORY_LABELS,
  readingMinutes,
  resourcePath,
  useMediaResources,
  type MediaCategory,
  type MediaResource,
} from "../../data/mediaResources";
import { useLocalized } from "../../i18n/localized";

function SectionLabel({ children }: { children: string }) {
  return (
    <div className="border-b border-gray-200 pb-2">
      <h2 className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-700">{children}</h2>
    </div>
  );
}

function Tile({ resource, className = "" }: { resource: MediaResource; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${MEDIA_TONE[resource.category]} ${className}`}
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
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? <path d="m15 6-6 6 6 6" /> : <path d="m9 6 6 6-6 6" />}
    </svg>
  );
}

const SLIDES = 3;
const SLIDE_MS = 7000; // durée d'affichage d'un guide à la une
const ALL = "all";

export default function EducationPage() {
  const c = useLocalized(educationContent);
  const common = usePortalCommon();
  const categoryLabels = useLocalized(MEDIA_CATEGORY_LABELS);
  const mediaResources = useMediaResources();
  usePageTitle(c.title);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [category, setCategory] = useState<MediaCategory | typeof ALL>(ALL);

  const featured = mediaResources.slice(0, SLIDES);
  const current = featured[slide];
  const briefs = mediaResources.slice(SLIDES, SLIDES + 3);
  const sidebar = mediaResources.slice(-4);

  const visible = category === ALL ? mediaResources : mediaResources.filter((resource) => resource.category === category);
  const tabs: (MediaCategory | typeof ALL)[] = [ALL, ...MEDIA_CATEGORIES];

  const goTo = (index: number) => setSlide((index + featured.length) % featured.length);

  // Défilement automatique des guides à la une, suspendu au survol ou au focus.
  useEffect(() => {
    if (paused || featured.length < 2 || prefersReducedMotion()) return;
    const timer = window.setTimeout(() => setSlide((value) => (value + 1) % featured.length), SLIDE_MS);
    return () => window.clearTimeout(timer);
  }, [slide, paused, featured.length]);

  return (
    <PublicLayout>
      <main className="bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 pb-20 pt-6 sm:px-6 lg:px-8">
          {/* Bandeau : titre et rubriques */}
          <div className="flex flex-col gap-3 border-b border-gray-200 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <nav aria-label={common.breadcrumb} className="flex gap-2 text-xs text-gray-500">
                <Link to={ROUTES.home} className="hover:text-brand-red">
                  {common.home}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="text-gray-800">{c.title}</span>
              </nav>
              <h1 className="mt-1 font-display text-lg font-extrabold tracking-tight text-gray-900 sm:text-xl">{c.heading}</h1>
            </div>

            <div role="group" aria-label={c.categoriesLabel} className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs">
              {tabs.map((tab) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={category === tab}
                  onClick={() => setCategory(tab)}
                  className={`font-medium transition-colors ${
                    category === tab
                      ? "text-gray-900 underline decoration-brand-red decoration-2 underline-offset-8"
                      : "text-gray-500 hover:text-brand-red"
                  }`}
                >
                  {tab === ALL ? c.featured : categoryLabels[tab]}
                </button>
              ))}
            </div>
          </div>

          {/* Grand visuel à la une */}
          <section aria-label={c.featured} className="mt-6">
            <article
              className="pt-rise relative flex min-h-[23.75rem] items-end overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red text-white sm:min-h-[26.25rem]"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              aria-roledescription={c.carousel}
            >
              <span
                aria-hidden="true"
                className="absolute -right-24 -top-24 h-96 w-96 rounded-full border-[1.75rem] border-white/10 motion-safe:animate-spin [animation-duration:80s]"
              />
              <span aria-hidden="true" className="pt-float absolute right-24 top-24 h-40 w-40 rounded-full bg-white/10 blur-xl" />
              <span
                key={`icon-${current.slug}`}
                aria-hidden="true"
                className="pt-fade material-symbols-outlined absolute bottom-6 right-10 hidden text-[16.25rem] leading-none text-white/10 sm:block"
              >
                {current.icon}
              </span>

              <div key={current.slug} className="pt-rise relative w-full max-w-2xl p-6 sm:p-10" aria-live="polite">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/80">{categoryLabels[current.category]}</p>
                <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">{current.title}</h2>
                <p className="mt-4 max-w-xl text-sm leading-6 text-white/80">{current.description}</p>
                <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/20 pt-4 text-xs text-white/75">
                  <span>{c.practicalGuide}</span>
                  <span>{c.steps(current.blocks.length)}</span>
                  <span>{c.readingTime(readingMinutes(current))}</span>
                  <Link
                    to={resourcePath(current.slug)}
                    className="ml-auto inline-flex rounded-full bg-white px-5 py-2 text-xs font-semibold text-brand-red transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                  >
                    {c.readGuide}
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
                  aria-label={c.previous}
                  onClick={() => goTo(slide - 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 transition hover:scale-105 hover:bg-white"
                >
                  <Arrow direction="left" />
                </button>
                <button
                  type="button"
                  aria-label={c.next}
                  onClick={() => goTo(slide + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/90 transition hover:scale-105 hover:bg-white"
                >
                  <Arrow direction="right" />
                </button>
              </div>

              {/* Progression du guide à la une (se remplit pendant l'affichage) */}
              <div className="absolute inset-x-0 bottom-0 flex gap-1 px-6 pb-3 sm:px-10" aria-hidden="true">
                {featured.map((item, index) => (
                  <span key={item.slug} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20">
                    <span
                      key={`${item.slug}-${slide}`}
                      className="block h-full origin-left rounded-full bg-white"
                      style={
                        index < slide
                          ? { transform: "scaleX(1)" }
                          : index === slide && !paused && !prefersReducedMotion()
                            ? { animation: `pt-progress ${SLIDE_MS}ms linear both` }
                            : { transform: "scaleX(0)" }
                      }
                    />
                  </span>
                ))}
              </div>
            </article>
          </section>

          {/* En bref */}
          <section className="mt-10" aria-label={c.briefs}>
            <SectionLabel>{c.briefs}</SectionLabel>
            <ul className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
              {briefs.map((resource, index) => (
                <Reveal as="li" key={resource.slug} delay={index * 90}>
                  <Link to={resourcePath(resource.slug)} className="group flex items-center gap-3">
                    <Tile resource={resource} className="h-14 w-[4.5rem] shrink-0 rounded-md text-[1.75rem]" />
                    <span>
                      <span className="line-clamp-2 text-sm font-semibold leading-5 text-gray-900 group-hover:text-brand-red">
                        {resource.title}
                      </span>
                      <span className="mt-1 block text-[0.6875rem] text-gray-500">
                        {categoryLabels[resource.category]} · {c.shortTime(readingMinutes(resource))}
                      </span>
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </section>

          {/* Tous les guides et colonne latérale */}
          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <section aria-label={c.allGuides}>
              <SectionLabel>{c.allGuides}</SectionLabel>
              <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-2">
                {visible.map((resource, index) => (
                  <Reveal as="li" key={resource.slug} delay={(index % 2) * 100}>
                    <Link to={resourcePath(resource.slug)} className="group block">
                      <Tile
                        resource={resource}
                        className="aspect-[4/3] w-full rounded-xl text-[4rem] transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                      <span className="mt-2 block text-[0.6875rem] text-gray-500">
                        {categoryLabels[resource.category]} · {c.readingTime(readingMinutes(resource))}
                      </span>
                      <span className="mt-1 block font-display text-base font-semibold leading-6 text-gray-900 group-hover:text-brand-red">
                        {resource.title}
                      </span>
                      <span className="mt-1 line-clamp-2 block text-sm leading-6 text-gray-600">{resource.description}</span>
                    </Link>
                  </Reveal>
                ))}
              </ul>
            </section>

            <aside className="lg:border-l lg:border-gray-200 lg:pl-8" aria-label={c.readAlso}>
              <SectionLabel>{c.readAlso}</SectionLabel>
              <ul className="mt-2 divide-y divide-gray-100">
                {sidebar.map((resource) => (
                  <li key={resource.slug} className="py-4">
                    <Link to={resourcePath(resource.slug)} className="group block">
                      <span className="block text-sm font-semibold leading-5 text-gray-900 group-hover:text-brand-red">
                        {resource.title}
                      </span>
                      <span className="mt-1.5 block text-[0.6875rem] text-gray-500">
                        {categoryLabels[resource.category]} · {c.shortTime(readingMinutes(resource))}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6">
                <SubmitPromoCard />
              </div>
            </aside>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
