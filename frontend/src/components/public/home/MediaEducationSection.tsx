import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../../../constants/editorial";
import {
  MEDIA_CATEGORIES,
  MEDIA_CATEGORY_LABELS,
  moduleCount,
  courseDuration,
  useMediaResources,
  resourcePath,
  type MediaCategory,
  type MediaResource,
} from "../../../data/mediaResources";
import { useLocalized } from "../../../i18n/localized";
import { useTr } from "../../editor/useTr";
import { MEDIA_TONE } from "../mediaTone";
import { Reveal } from "../motion";
import { ArrowRightIcon } from "../ui";
import PortalIcon from "../../ui/PortalIcon";
import CourseVisual from "../CourseVisual";

const ALL = "all";

type Tr = (key: string, fallback: string) => string;
type Tab = MediaCategory | typeof ALL;

// Nombre de ressources affichées sur l'accueil ; les autres sont sur /education-aux-medias.
const HOME_LIMIT = 6;

function MetaIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 text-brand-red"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

function ResourceCard({ resource, tr }: { resource: MediaResource; tr: Tr }) {
  const categoryLabels = useLocalized(MEDIA_CATEGORY_LABELS);
  const href = resourcePath(resource.slug);

  return (
    <article className="group h-full overflow-hidden rounded-lg bg-white shadow-md ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
      {/* Visuel cliquable, ignoré au clavier et par les lecteurs d'écran : le titre porte déjà le lien */}
      <Link
        to={href}
        tabIndex={-1}
        aria-hidden="true"
        className={`relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden bg-gradient-to-br ${MEDIA_TONE[resource.category]}`}
      >
        {resource.image?.url ? (
          <CourseVisual resource={resource} zoom className="absolute inset-0 h-full w-full" />
        ) : (
          <>
            <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" />
            <span className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full border-[0.625rem] border-white/15 transition-transform duration-700 group-hover:rotate-45" />
            <PortalIcon name={resource.icon} className="relative text-[3.75rem] text-white transition-transform duration-300 group-hover:scale-110" />
          </>
        )}
      </Link>

      <div className="px-5 pb-5 pt-4">
        <p className="text-xs text-gray-600">{categoryLabels[resource.category]}</p>
        <h3 className="mt-3 line-clamp-2 min-h-[3rem] text-base font-bold leading-6 text-gray-900">
          <Link to={href} className="hover:text-brand-red">
            {resource.title}
          </Link>
        </h3>
        <div className="mt-4 flex items-center gap-6 text-xs text-gray-700">
          <span className="inline-flex items-center gap-2">
            <MetaIcon>
              <path d="m12 3 9 5-9 5-9-5 9-5Z" />
              <path d="m3 13 9 5 9-5" />
            </MetaIcon>
            {moduleCount(resource)} {tr("portal.home.education.steps", "modules")}
          </span>
          <span className="inline-flex items-center gap-2">
            <MetaIcon>
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2.5 2M9 3h6" />
            </MetaIcon>
            {courseDuration(resource, (minutes) => `${minutes} ${tr("portal.home.education.minutes", "min de lecture")}`)}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function MediaEducationSection() {
  const tr = useTr();
  const [active, setActive] = useState<Tab>(ALL);
  const mediaResources = useMediaResources();
  const categoryLabels = useLocalized(MEDIA_CATEGORY_LABELS);

  const tabs: Tab[] = [ALL, ...MEDIA_CATEGORIES];
  const visible = (active === ALL ? mediaResources : mediaResources.filter((resource) => resource.category === active)).slice(
    0,
    HOME_LIMIT,
  );

  return (
    <section className="relative bg-white">
      {/* En-tête : titre centré et onglets */}
      <Reveal className="mx-auto max-w-[100rem] px-5 pt-16 sm:pt-20 lg:px-[2.375rem]">
        {/* Titre sur une seule ligne à partir de lg */}
        <h2 className="text-center font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:whitespace-nowrap lg:text-4xl">
          {tr("portal.home.education.title", "Éducation aux médias et à l'information")}
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-base leading-7 text-gray-600">
          {tr(
            "portal.home.education.subtitle",
            "Mieux s'informer, c'est aussi apprendre à vérifier : une information, une image, une vidéo ou une source.",
          )}
        </p>
      </Reveal>

      <div className="mt-10 border-b border-gray-200">
        <div className="mx-auto flex max-w-[100rem] items-end justify-between gap-6 px-5 lg:px-[2.375rem]">
          <div className="hidden w-48 lg:block" aria-hidden="true" />
          <div
            role="group"
            aria-label={tr("portal.home.education.tabs", "Rubriques des cours")}
            className="flex flex-1 items-center justify-center gap-6 overflow-x-auto sm:gap-10"
          >
            {tabs.map((tab) => {
              const isActive = tab === active;
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActive(tab)}
                  className={`-mb-px whitespace-nowrap border-b-2 pb-4 text-sm transition-colors ${
                    isActive ? "border-brand-red font-semibold text-gray-900" : "border-transparent text-gray-600 hover:text-brand-red"
                  }`}
                >
                  {tab === ALL ? tr("portal.home.education.all", "Tous") : categoryLabels[tab]}
                </button>
              );
            })}
          </div>
          <Link to={ROUTES.education} className="hidden w-48 justify-end pb-4 text-sm font-medium text-brand-red hover:underline lg:flex">
            {tr("portal.home.education.cta", "Tous les cours")}
          </Link>
        </div>
      </div>

      {/* Cartes sur fond gris clair */}
      <div className="bg-gray-50 px-5 pb-24 pt-12 lg:px-[2.375rem]">
        <ul className="mx-auto grid max-w-[100rem] grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((resource, index) => (
            <Reveal as="li" key={resource.slug} delay={(index % 3) * 100}>
              <ResourceCard resource={resource} tr={tr} />
            </Reveal>
          ))}
        </ul>
        <p className="mt-10 text-center lg:hidden">
          <Link to={ROUTES.education} className="text-sm font-semibold text-brand-red hover:underline">
            {tr("portal.home.education.cta", "Tous les cours")}
          </Link>
        </p>
      </div>

      {/* Bouton flottant vers tous les cours */}
      <Link
        to={ROUTES.education}
        aria-label={tr("portal.home.education.ctaAria", "Voir tous les cours")}
        title={tr("portal.home.education.cta", "Tous les cours")}
        className="absolute bottom-8 right-5 flex h-14 w-14 items-center justify-center rounded-full bg-brand-red text-white shadow-xl transition duration-300 hover:scale-110 sm:right-8 lg:right-[2.375rem]"
      >
        <ArrowRightIcon className="h-6 w-6" />
      </Link>
    </section>
  );
}
