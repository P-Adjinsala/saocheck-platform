import { Link, useParams } from "react-router-dom";
import { Reveal } from "../../components/public/motion";
import NotFoundState from "../../components/public/NotFoundState";
import PublicLayout from "../../components/public/PublicLayout";
import { ArrowUpRightIcon, PillLink } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES } from "../../constants/editorial";
import { activitesContent } from "../../content/public/activites";
import { activityPath, useActivityCategories, type ActivitySlug } from "../../data/activities";
import { ACTIVITY_PHOTOS, ALL_ACTIVITY_PHOTOS, activityCover, usePhotos } from "../../data/activityPhotos";
import TestimonialsSection from "../../components/public/activities/TestimonialsSection";
import PhotoGallery from "../../components/public/PhotoGallery";
import { useLocalized } from "../../i18n/localized";
import PublishedArticles from "../../components/public/PublishedArticles";
import { ARTICLE_TYPES, usePublishedPublications } from "../../services/publicPublications";
import PortalIcon from "../../components/ui/PortalIcon";

// Page d'une catégorie d'activités (formations, sensibilisation, campagnes…).
// Même cadre que les rubriques du site : carte blanche sur fond gris et bandeau titre.
export default function ActiviteDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { detail, contactCta } = useLocalized(activitesContent);
  const activityCategories = useActivityCategories();
  const category = activityCategories.find((item) => item.slug === slug);
  // Catégorie « Publications » : les articles et rapports publiés depuis le tableau de bord.
  const articles = usePublishedPublications(ARTICLE_TYPES, slug === "publications");
  const published = articles.data ?? [];
  const photos = usePhotos(ACTIVITY_PHOTOS[slug as ActivitySlug]);
  const archPhotos = usePhotos(ALL_ACTIVITY_PHOTOS);
  usePageTitle(category?.title);

  if (!category) {
    return <NotFoundState title={detail.notFoundTitle} text={detail.notFoundText} backTo={ROUTES.activites} backLabel={detail.backLabel} />;
  }

  const others = activityCategories.filter((item) => item.slug !== category.slug);
  const [cover] = photos;

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-5 py-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-[100rem] rounded-xl bg-white p-5 shadow-xl sm:p-8 lg:p-12">

          {/* Bandeau titre : photo de l'activité (ou fond gris foncé si la catégorie n'a pas encore de photo) */}
          <header className="relative flex min-h-[18rem] items-end overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 sm:min-h-[24rem]">
            {cover && (
              <img
                src={cover.src}
                alt=""
                className="pt-fade absolute inset-0 h-full w-full object-cover object-[center_30%]"
                fetchPriority="high"
              />
            )}
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-gray-950/90 via-gray-950/45 to-gray-950/5" />
            <div className="relative w-full p-6 sm:p-10">
              <span
                aria-hidden="true"
                className="pt-pop flex h-12 w-12 items-center justify-center rounded-lg bg-white/95 text-brand-red shadow-md"
              >
                <PortalIcon name={category.icon} className="text-[1.625rem]" />
              </span>
              <h1 className="pt-rise mt-4 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                {category.title}
              </h1>
              <p className="pt-rise mt-3 max-w-2xl text-base leading-7 text-white/85" style={{ animationDelay: ".15s" }}>
                {category.intro}
              </p>
            </div>
          </header>

          <div className="mt-12 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            {/* Activités de la catégorie */}
            <section aria-label={detail.itemsLabel(category.title)}>
              {published.length > 0 && (
                <div className={category.items.length > 0 ? "mb-10" : ""}>
                  <PublishedArticles items={published} />
                </div>
              )}
              {category.items.length > 0 ? (
                <ol className="relative space-y-6 border-l-2 border-gray-100 pl-8">
                  {category.items.map((item, index) => (
                    <Reveal as="li" key={item.title} delay={index * 100} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute -left-[2.6rem] top-6 flex h-5 w-5 items-center justify-center rounded-full bg-white ring-4 ring-brand-light"
                      >
                        <span className="h-2.5 w-2.5 rounded-full bg-brand-red" />
                      </span>
                      <article className="rounded-lg bg-gray-50 p-6 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl">
                        <h2 className="font-display text-xl font-bold text-gray-900">{item.title}</h2>
                        {(item.period || item.partner) && (
                          <p className="mt-3 flex flex-wrap gap-2 text-xs">
                            {item.period && (
                              <span className="rounded-full bg-white px-3 py-1 font-semibold text-gray-700 ring-1 ring-gray-200">
                                {item.period}
                              </span>
                            )}
                            {item.partner && (
                              <span className="rounded-full bg-brand-light px-3 py-1 font-semibold text-brand-red">{item.partner}</span>
                            )}
                          </p>
                        )}
                        <p className="mt-4 text-base leading-8 text-gray-600">{item.summary}</p>
                      </article>
                    </Reveal>
                  ))}
                </ol>
              ) : published.length > 0 || articles.loading || photos.length > 0 ? null : (
                <Reveal className="relative overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
                  <span aria-hidden="true" className="pt-float absolute -bottom-12 -right-8 h-40 w-40 rounded-full bg-brand-red/5" />
                  <span
                    aria-hidden="true"
                    className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-lg bg-white text-brand-red shadow-md ring-1 ring-gray-200"
                  >
                    <span className="pt-pulse-ring absolute inset-0 rounded-lg border-2 border-brand-red/30" />
                    <i className="fa-regular fa-calendar" />
                  </span>
                  <p className="relative mt-5 font-display text-xl font-bold text-gray-900">{detail.emptyTitle}</p>
                  <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">{detail.emptyText}</p>
                  <div className="relative mt-6">
                    <PillLink to={`${ROUTES.contact}?motif=formation`}>{contactCta}</PillLink>
                  </div>
                </Reveal>
              )}
              {photos.length > 0 && (
                <div className={category.items.length > 0 || published.length > 0 ? "mt-12" : ""}>
                  <PhotoGallery photos={photos} max={9} />
                </div>
              )}
            </section>

            {/* Autres catégories */}
            <aside aria-label={detail.othersTitle} className="lg:sticky lg:top-28 lg:self-start">
              <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{detail.othersTitle}</p>
              <ul className="mt-4 space-y-3">
                {others.map((item, index) => (
                  <Reveal as="li" key={item.slug} delay={index * 70}>
                    <Link
                      to={activityPath(item.slug)}
                      className="group flex items-center gap-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
                    >
                      {activityCover(item.slug) ? (
                        <img
                          src={activityCover(item.slug)?.thumb}
                          alt=""
                          loading="lazy"
                          className="h-11 w-11 shrink-0 rounded-lg object-cover shadow-sm"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-brand-red shadow-sm transition duration-300 group-hover:bg-brand-red group-hover:text-white"
                        >
                          <PortalIcon name={item.icon} className="text-[1.375rem]" />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-sm font-bold text-gray-900">{item.title}</span>
                        <span className="mt-0.5 line-clamp-1 block text-xs text-gray-500">{item.description}</span>
                      </span>
                      <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-gray-300 transition duration-300 group-hover:rotate-45 group-hover:text-brand-red" />
                    </Link>
                  </Reveal>
                ))}
              </ul>
            </aside>
          </div>

          {/* Témoignages des participants */}
          <div className="mt-16 border-t border-gray-100 pt-14">
            <TestimonialsSection photos={photos.length >= 4 ? photos : archPhotos} activity={category.slug} />
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
