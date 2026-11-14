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
      <main className="bg-gray-100 px-4 py-6 sm:px-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-7xl rounded-[2rem] bg-white p-5 shadow-xl sm:p-8 lg:p-12">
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

          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <article lang={publication.lang} className="min-w-0">
              <header>
                <p className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-brand-light px-3 py-1 font-semibold text-brand-red">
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
                <h1 className="pt-rise mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
                  {publication.title}
                </h1>
                {publication.summary && <p className="mt-5 text-lg leading-8 text-gray-600">{publication.summary}</p>}
                {publication.authorName && (
                  <p className="mt-5 text-sm text-gray-500">
                    {c.by} <span className="font-semibold text-gray-900">{publication.authorName}</span>
                  </p>
                )}
              </header>

              {publication.image?.url && (
                <figure className="mt-8">
                  <img src={publication.image.url} alt={publication.image.alt ?? ""} className="w-full rounded-3xl object-cover" />
                  {(publication.image.caption || publication.image.credit) && (
                    <figcaption className="mt-2 text-sm text-gray-500">
                      {[publication.image.caption, publication.image.credit].filter(Boolean).join(" · ")}
                    </figcaption>
                  )}
                </figure>
              )}

              {publication.content.body && <RichText html={publication.content.body} className="mt-8" />}
            </article>

            {/* Autres publications */}
            {others.length > 0 && (
              <aside aria-label={c.othersTitle} className="lg:sticky lg:top-28 lg:self-start">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.othersTitle}</p>
                <ul className="mt-4 space-y-3">
                  {others.map((item) => (
                    <li key={item.slug}>
                      <Link
                        to={articlePath(item.slug)}
                        className="group flex items-center gap-4 rounded-2xl bg-gray-50 p-4 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-[0.6875rem] font-semibold text-brand-red">{c.types[item.type] ?? item.type}</span>
                          <span className="mt-0.5 line-clamp-2 block font-display text-sm font-bold text-gray-900">{item.title}</span>
                        </span>
                        <ArrowUpRightIcon className="h-4 w-4 shrink-0 text-gray-300 transition duration-300 group-hover:rotate-45 group-hover:text-brand-red" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
