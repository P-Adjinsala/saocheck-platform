import { Link } from "react-router-dom";
import { ROUTES, VERDICTS_BY_KEY, THEMATIQUES_BY_KEY } from "../../constants/editorial";
import type { FactCheck } from "../../data/factChecks";
import { formatDate } from "../../utils/formatDate";

export default function FactCheckCard({ item }: { item: FactCheck }) {
  const verdict = VERDICTS_BY_KEY[item.verdict];

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-lg">
      {item.image && (
        <div className="aspect-video w-full overflow-hidden">
          <img
            alt={item.imageAlt}
            className="h-full w-full object-cover"
            loading="lazy"
            src={item.image}
          />
        </div>
      )}

      <div className="flex-grow p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {verdict && (
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${verdict.className}`}
            >
              {verdict.label}
            </span>
          )}
          <span className="text-xs text-gray-500">
            {THEMATIQUES_BY_KEY[item.thematique]?.label}
          </span>
        </div>

        <h3 className="mb-2 line-clamp-2 text-lg font-bold text-gray-900">
          {item.title}
        </h3>
        <p className="line-clamp-3 text-sm text-gray-600">{item.excerpt}</p>
      </div>

      <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-6 py-4 text-xs text-gray-500">
        <time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time>
        <Link
          to={`${ROUTES.verifications}/${item.slug}`}
          className="font-medium text-brand-red hover:text-red-700"
        >
          Lire la vérification
        </Link>
      </div>
    </article>
  );
}
