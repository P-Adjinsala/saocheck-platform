import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/editorial";
import type { Localized } from "../../i18n/localized";
import { useFormatDate, useLocalized } from "../../i18n/localized";
import type { PublicPublicationCard } from "../../services/publicPublications";
import { Reveal } from "./motion";
import { ArrowUpRightIcon } from "./ui";

/*
 * Articles et rapports publiés depuis le tableau de bord, dans « Nos activités » :
 * une carte par publication, qui mène à sa page de lecture.
 */

export const articlePath = (slug: string) => `${ROUTES.activites}/publications/${slug}`;

export const publishedArticlesContent: Localized<{
  eyebrow: string;
  title: string;
  intro: string;
  seeAll: string;
  types: Record<string, string>;
  by: string;
  publishedOn: string;
  updatedOn: string;
  allPublications: string;
  notFoundTitle: string;
  notFoundText: string;
  backLabel: string;
  othersTitle: string;
}> = {
  fr: {
    eyebrow: "Publications",
    title: "Articles et rapports",
    intro: "Les derniers articles et rapports publiés par l'équipe de SaoCheck.",
    seeAll: "Toutes les publications",
    types: { article: "Article", rapport: "Rapport" },
    by: "Par",
    publishedOn: "Publié le",
    updatedOn: "Mis à jour le",
    allPublications: "Publications",
    notFoundTitle: "Publication introuvable",
    notFoundText: "Cette publication n'existe pas ou n'est plus en ligne.",
    backLabel: "Retour aux publications",
    othersTitle: "À lire aussi",
  },
  en: {
    eyebrow: "Publications",
    title: "Articles and reports",
    intro: "The latest articles and reports published by the SaoCheck team.",
    seeAll: "All publications",
    types: { article: "Article", rapport: "Report" },
    by: "By",
    publishedOn: "Published on",
    updatedOn: "Updated on",
    allPublications: "Publications",
    notFoundTitle: "Publication not found",
    notFoundText: "This publication does not exist or is no longer online.",
    backLabel: "Back to publications",
    othersTitle: "Read also",
  },
  ar: {
    eyebrow: "منشورات",
    title: "مقالات وتقارير",
    intro: "أحدث المقالات والتقارير التي نشرها فريق ساوتشيك.",
    seeAll: "كل المنشورات",
    types: { article: "مقال", rapport: "تقرير" },
    by: "بقلم",
    publishedOn: "نُشر في",
    updatedOn: "حُدّث في",
    allPublications: "منشورات",
    notFoundTitle: "المنشور غير موجود",
    notFoundText: "هذا المنشور غير موجود أو لم يعد متاحًا.",
    backLabel: "العودة إلى المنشورات",
    othersTitle: "اقرأ أيضًا",
  },
};

export default function PublishedArticles({ items }: { items: PublicPublicationCard[] }) {
  const c = useLocalized(publishedArticlesContent);
  const formatDate = useFormatDate();
  return (
    <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {items.map((item, index) => (
        <Reveal as="li" key={item.slug} delay={(index % 3) * 100}>
          <Link
            to={articlePath(item.slug)}
            className="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
          >
            <span className="relative block aspect-[16/9] overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200">
              {item.image?.url ? (
                <img
                  src={item.image.url}
                  alt={item.image.alt ?? ""}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
              ) : (
                <span aria-hidden="true" className="flex h-full items-center justify-center text-4xl text-brand-red/40">
                  <i className={`fa-solid ${item.type === "rapport" ? "fa-chart-column" : "fa-newspaper"}`} />
                </span>
              )}
            </span>
            <span className="flex flex-1 flex-col p-6">
              <span className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-brand-light px-3 py-1 font-semibold text-brand-red">{c.types[item.type] ?? item.type}</span>
                <time dateTime={item.publishedAt} className="text-gray-500">
                  {formatDate(item.publishedAt)}
                </time>
              </span>
              <span className="mt-4 block font-display text-xl font-bold leading-7 text-gray-900 transition group-hover:text-brand-red">
                {item.title}
              </span>
              {item.summary && <span className="mt-2 line-clamp-3 block text-sm leading-6 text-gray-600">{item.summary}</span>}
              <span className="mt-auto flex justify-end pt-5">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover:rotate-45"
                >
                  <ArrowUpRightIcon />
                </span>
              </span>
            </span>
          </Link>
        </Reveal>
      ))}
    </ul>
  );
}
