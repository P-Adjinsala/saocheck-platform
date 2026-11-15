import { Link, useParams } from "react-router-dom";
import NotFoundState from "../../components/public/NotFoundState";
import PublicLayout from "../../components/public/PublicLayout";
import { articlePath, publishedArticlesContent } from "../../components/public/PublishedArticles";
import ReadingProgress from "../../components/public/ReadingProgress";
import RichText from "../../components/public/RichText";
import { ArrowUpRightIcon } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES } from "../../constants/editorial";
import { usePortalCommon } from "../../content/public/common";
import { activitesContent } from "../../content/public/activites";
import { activityPath } from "../../data/activities";
import { useFormatDate, useLocalized } from "../../i18n/localized";
import { ARTICLE_TYPES, usePublishedPublication, usePublishedPublications } from "../../services/publicPublications";

// Page de lecture d'un article ou d'un rapport publié depuis le tableau de bord.
// Même cadre que les pages d'activités : carte blanche sur fond gris.
export default function PublicationPage() {
  const { slug } = useParams<{ slug: string }>();
  const c = useLocalized(publishedArticlesContent);
  const activities = useLocalized(activitesContent);
  const common = usePortalCommon();
  const formatDate = useFormatDate();
  const query = usePublishedPublication(slug ?? null);
  const list = usePublishedPublications(ARTICLE_TYPES);
  const publication = query.data && ARTICLE_TYPES.includes(query.data.type) ? query.data : undefined;
  usePageTitle(publication?.title);

  if (!publication && !query.error) {
    return (
      <PublicLayout>
        <main className="min-h-[60vh] bg-gray-100" aria-busy="true" />
      </PublicLayout>
    );
  }
  if (!publication) {
    return <NotFoundState title={c.notFoundTitle} text={c.notFoundText} backTo={activityPath("publications")} backLabel={c.backLabel} />;
  }

  const updated = publication.updatedAt.slice(0, 10) !== publication.publishedAt.slice(0, 10);
  const others = (list.data ?? []).filter((item) => item.slug !== publication.slug).slice(0, 4);

  return (
    <PublicLayout>
      <ReadingProgress />
      <main className="bg-gray-100 px-5 py-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-[100rem] rounded-xl bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          <nav aria-label={common.breadcrumb} className="mb-5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">
              {common.home}
            </Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.activites} className="hover:text-brand-red">
              {activities.title}
            </Link>
            <span aria-hidden="true">/</span>
            <Link to={activityPath("publications")} className="hover:text-brand-red">
              {c.allPublications}
            </Link>
          </nav>

          <div>
            <article lang={publication.lang} className="min-w-0">
              {/* En-tête : texte d'introduction à gauche, image à droite (format fixe, recadrée) */}
              <header
                className={`grid items-center gap-8 lg:gap-12 ${publication.image?.url ? "lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]" : ""}`}
              >
                <div>
                  <p className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="rounded-full bg-gray-100 px-3 py-1 font-semibold text-gray-700">
                      {c.types[publication.type] ?? publication.type}
                    </span>
                    <span className="text-gray-500">
                      {c.publishedOn} <time dateTime={publication.publishedAt}>{formatDate(publication.publishedAt)}</time>
                    </span>
                    {updated && (
                      <span className="text-gray-500">
                        · {c.updatedOn} <time dateTime={publication.updatedAt}>{formatDate(publication.updatedAt)}</time>
                      </span>
                    )}
                  </p>
                  <h1 className="pt-rise mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]">
                    {publication.title}
                  </h1>
                  {publication.summary && <p className="mt-5 text-lg leading-8 text-gray-600">{publication.summary}</p>}
                </div>

                {publication.image?.url && (
                  <figure>
                    <div className="overflow-hidden rounded-lg bg-gray-100 shadow-md ring-1 ring-gray-200">
                      <img
                        src={publication.image.url}
                        alt={publication.image.alt ?? ""}
                        className="aspect-[16/10] w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                    </div>
                    {(publication.image.caption || publication.image.credit) && (
                      <figcaption className="mt-2 text-xs text-gray-500">
                        {[publication.image.caption, publication.image.credit].filter(Boolean).join(" · ")}
                      </figcaption>
                    )}
                  </figure>
                )}
              </header>

              {publication.content.body && <RichText html={publication.content.body} className="mt-10 border-t border-gray-100 pt-8" />}

              {/* Auteur, en fin d'article */}
              {publication.authorName && (
                <footer className="mt-10 flex items-center gap-4 border-t border-gray-200 pt-6">
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-500 ring-1 ring-gray-200"
                  >
                    <i className="fa-solid fa-user-pen" />
                  </span>
                  <p className="text-sm text-gray-500">
                    {c.by} <span className="font-semibold text-gray-900">{publication.authorName}</span>
                    <span className="block text-xs">
                      <time dateTime={publication.publishedAt}>{formatDate(publication.publishedAt)}</time>
                    </span>
                  </p>
                </footer>
              )}
            </article>

            {/* Autres publications, sous l'article */}
            {others.length > 0 && (
              <section aria-label={c.othersTitle} className="mt-12 border-t border-gray-200 pt-8">
                <h2 className="font-display text-xl font-bold text-gray-900">{c.othersTitle}</h2>
                <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {others.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={articlePath(item.slug)}
                        className="group flex h-full items-center gap-4 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.6875rem] font-semibold text-gray-500">{c.types[item.type] ?? item.type}</span>
                          <span className="mt-0.5 line-clamp-2 block font-display text-sm font-bold text-gray-900 group-hover:text-brand-red">
                            {item.title}
                          </span>
                        </span>
                        <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-gray-300 transition duration-300 group-hover:rotate-45 group-hover:text-brand-red" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
