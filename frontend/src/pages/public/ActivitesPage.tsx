import { Link } from "react-router-dom";
import { CountUp, Reveal } from "../../components/public/motion";
import PublicLayout from "../../components/public/PublicLayout";
import { ArrowUpRightIcon, PillLink } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES, THEMATIQUES } from "../../constants/editorial";
import { activitesContent } from "../../content/public/activites";
import { activityPath, useActivityCategories } from "../../data/activities";
import { ALL_ACTIVITY_PHOTOS, activityCover, usePhotos } from "../../data/activityPhotos";
import TestimonialsSection from "../../components/public/activities/TestimonialsSection";
import { useMediaResources } from "../../data/mediaResources";
import PublishedArticles, { publishedArticlesContent } from "../../components/public/PublishedArticles";
import { useLocalized } from "../../i18n/localized";
import { ARTICLE_TYPES, usePublishedPublications } from "../../services/publicPublications";
import PortalIcon from "../../components/ui/PortalIcon";

// Deuxième carte mise en avant, comme dans le modèle.
const HIGHLIGHTED_INDEX = 1;

export default function ActivitesPage() {
  const c = useLocalized(activitesContent);
  const activityCategories = useActivityCategories();
  const guides = useMediaResources();
  const articles = usePublishedPublications(ARTICLE_TYPES);
  const latest = (articles.data ?? []).slice(0, 3);
  const a = useLocalized(publishedArticlesContent);
  usePageTitle(c.title);
  const photos = usePhotos(ALL_ACTIVITY_PHOTOS);

  // Chiffres réels du site : catégories d'activités, guides pratiques et thématiques couvertes.
  const figures = [
    { value: activityCategories.length, label: c.figures.categories },
    { value: guides.length, label: c.figures.guides },
    { value: THEMATIQUES.length, label: c.figures.themes },
  ];

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-5 py-14 sm:py-20 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-[100rem]">
          {/* Introduction */}
          <header className="text-center">
            <span className="pt-rise inline-block rounded-md rounded-tl-none bg-brand-red/10 px-4 py-1 text-xs font-semibold text-brand-red">
              {c.eyebrow}
            </span>
            <h1 className="pt-rise mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              {c.title}
            </h1>
            <p className="pt-rise mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600" style={{ animationDelay: ".15s" }}>
              {c.intro}
            </p>
          </header>

          {/* Cartes d'activités */}
          <ul className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activityCategories.map((category, index) => {
              const isHighlight = index === HIGHLIGHTED_INDEX;
              return (
                <Reveal as="li" key={category.slug} delay={(index % 3) * 100}>
                  <Link
                    to={activityPath(category.slug)}
                    className={`group flex h-full min-h-[22rem] flex-col rounded-xl p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${
                      isHighlight ? "bg-brand-red text-white" : "bg-white text-gray-900"
                    }`}
                  >
                    <span className="flex items-start justify-between gap-4">
                      <span>
                        <span className="block font-display text-xl font-bold leading-6">{category.title}</span>
                        <span className={`mt-2 block text-sm leading-6 ${isHighlight ? "text-white/85" : "text-gray-600"}`}>
                          {category.description}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45 ${
                          isHighlight ? "bg-white text-brand-red" : "bg-brand-red text-white"
                        }`}
                      >
                        <ArrowUpRightIcon />
                      </span>
                    </span>

                    {/* Visuel : photo de l'activité, ou icône tant qu'elle n'a pas de photo */}
                    <span
                      aria-hidden="true"
                      className={`relative mt-6 flex min-h-[11rem] flex-1 items-center justify-center overflow-hidden rounded-lg ${
                        isHighlight ? "bg-white/15" : "bg-gradient-to-br from-gray-100 to-gray-200"
                      }`}
                    >
                      {activityCover(category.slug) ? (
                        <img
                          src={activityCover(category.slug)?.thumb}
                          alt=""
                          loading="lazy"
                          className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <>
                          <span
                            className={`absolute -right-6 -top-6 h-28 w-28 rounded-full transition-transform duration-700 group-hover:scale-150 ${
                              isHighlight ? "bg-white/15" : "bg-brand-red/10"
                            }`}
                          />
                          <PortalIcon
                            name={category.icon}
                            className={`relative text-[4.5rem] transition-transform duration-500 group-hover:scale-110 ${
                              isHighlight ? "text-white" : "text-brand-red"
                            }`}
                          />
                        </>
                      )}
                    </span>

                    <span className={`mt-4 text-xs font-semibold ${isHighlight ? "text-white/90" : "text-gray-500"}`}>
                      {category.items.length > 0 ? c.activityCount(category.items.length) : c.comingSoon}
                    </span>
                  </Link>
                </Reveal>
              );
            })}

            {/* Carte d'invitation */}
            <Reveal as="li" delay={200}>
              <Link
                to={`${ROUTES.contact}?motif=formation`}
                className="group flex h-full min-h-[22rem] flex-col justify-between rounded-xl bg-gray-900 p-6 text-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
              >
                <span className="flex items-start justify-between gap-4">
                  <span>
                    <span className="block font-display text-xl font-bold leading-6">{c.inviteTitle}</span>
                    <span className="mt-2 block text-sm leading-6 text-white/75">{c.inviteText}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover:rotate-45"
                  >
                    <ArrowUpRightIcon />
                  </span>
                </span>
                <span className="mt-6 inline-flex w-fit rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-brand-red">
                  {c.contactCta}
                </span>
              </Link>
            </Reveal>
          </ul>

          {/* Témoignages des participants */}
          <Reveal as="section" className="mt-16 rounded-xl bg-white px-4 py-14 shadow-sm sm:px-8 lg:py-16">
            <TestimonialsSection photos={photos} />
          </Reveal>

          {/* Articles et rapports publiés depuis le tableau de bord (affichés dès qu'il y en a un) */}
          {latest.length > 0 && (
            <section aria-label={a.title} className="mt-16">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <span className="inline-block rounded-md rounded-tl-none bg-brand-red/10 px-4 py-1 text-xs font-semibold text-brand-red">
                    {a.eyebrow}
                  </span>
                  <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{a.title}</h2>
                  <p className="mt-2 max-w-2xl text-base leading-7 text-gray-600">{a.intro}</p>
                </div>
                <PillLink to={activityPath("publications")}>{a.seeAll}</PillLink>
              </div>
              <div className="mt-8">
                <PublishedArticles items={latest} />
              </div>
            </section>
          )}

          {/* Chiffres */}
          <Reveal
            as="section"
            aria-label={c.figuresLabel}
            className="mt-16 rounded-xl bg-white px-6 py-12 shadow-sm sm:px-12 lg:px-16 lg:py-16"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{c.figuresTitle}</h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-gray-600">{c.figuresText}</p>
              </div>

              <div className="shrink-0">
                <PillLink to={ROUTES.verifications}>{c.seeVerifications}</PillLink>
              </div>
            </div>

            <dl className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-0">
              {figures.map((figure, index) => (
                <div
                  key={figure.label}
                  className={`relative flex min-h-[7rem] items-center justify-center text-center ${
                    index > 0 ? "sm:border-l sm:border-brand-red/40" : ""
                  }`}
                >
                  {/* Libellé lisible au premier plan, grand chiffre animé en filigrane derrière */}
                  <dt className="absolute inset-0 z-10 flex items-center justify-center font-display text-lg font-bold leading-6 text-gray-900">
                    {figure.label}
                  </dt>
                  <dd className="select-none font-display text-[clamp(5rem,11vw,9rem)] font-extrabold leading-none text-brand-red/10">
                    <CountUp value={figure.value} />
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>

          {/* Collaborer */}
          <Reveal as="section" className="mt-20 text-center" aria-label={c.collaborateLabel}>
            <span className="inline-block rounded-md rounded-tl-none bg-brand-red/10 px-4 py-1 text-xs font-semibold text-brand-red">
              {c.collaborateEyebrow}
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl">
              {c.collaborateTitle}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600">{c.collaborateText}</p>

            <div className="mt-10 grid items-center gap-5 md:grid-cols-[1fr_1.35fr_1fr]">
              <Link
                to={ROUTES.proposerSujet}
                className="block rounded-lg bg-white/60 p-6 text-left text-gray-500 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lg"
              >
                <span className="block font-display text-base font-semibold text-gray-700">{c.topicCard.title}</span>
                <span className="mt-1 block text-sm leading-6">{c.topicCard.text}</span>
              </Link>

              <div className="rounded-lg bg-white p-8 shadow-[8px_8px_0_0_theme(colors.gray.900)] ring-1 ring-gray-200">
                <p className="font-display text-xl font-semibold leading-8 text-gray-900">{c.partnershipText}</p>
                <Link
                  to={`${ROUTES.contact}?motif=partenariat`}
                  className="pt-shine mt-6 inline-flex rounded-full bg-brand-red px-7 py-2.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {c.partnershipCta}
                </Link>
              </div>

              <Link
                to={ROUTES.presse}
                className="block rounded-lg bg-white/60 p-6 text-left text-gray-500 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-lg"
              >
                <span className="block font-display text-base font-semibold text-gray-700">{c.pressCard.title}</span>
                <span className="mt-1 block text-sm leading-6">{c.pressCard.text}</span>
              </Link>
            </div>
          </Reveal>
        </div>
      </main>
    </PublicLayout>
  );
}
