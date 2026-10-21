import { Link, useParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ROUTES } from "../../constants/editorial";
import {
  activityCategories,
  activityPath,
  getActivityBySlug,
} from "../../data/activities";

export default function ActiviteDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const category = getActivityBySlug(slug);

  if (!category) {
    return (
      <PublicLayout>
        <main className="min-h-[60vh] bg-gray-50 px-4 py-24 text-center">
          <h1 className="font-display text-3xl font-bold text-gray-900">Activité introuvable</h1>
          <p className="mt-3 text-gray-600">Cette page n'existe pas ou n'est plus disponible.</p>
          <Link
            to={ROUTES.activites}
            className="mt-7 inline-flex rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
          >
            Retour aux activités
          </Link>
        </main>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <main className="min-h-screen bg-white">
        <div className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">Accueil</Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.activites} className="hover:text-brand-red">Nos activités</Link>
            <span aria-hidden="true">/</span>
            <span className="text-gray-800">{category.title}</span>
          </nav>

          <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
            {category.title}
          </h1>
          <p className="mt-4 text-base leading-8 text-gray-600">{category.intro}</p>

          {category.items.length > 0 ? (
            <ul className="mt-10 space-y-6">
              {category.items.map((item) => (
                <li key={item.title} className="rounded-2xl border border-gray-200 bg-white p-6">
                  <h2 className="font-display text-xl font-bold text-gray-900">{item.title}</h2>
                  {(item.period || item.partner) && (
                    <p className="mt-1 text-sm text-gray-500">
                      {[item.period, item.partner].filter(Boolean).join(" · ")}
                    </p>
                  )}
                  <p className="mt-3 text-base leading-8 text-gray-600">{item.summary}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-10 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6 text-sm leading-6 text-gray-600">
              Les activités de cette catégorie seront publiées prochainement.
            </p>
          )}

          <aside className="mt-16 border-t border-gray-200 pt-8">
            <h2 className="font-display text-lg font-bold text-gray-900">Nos activités</h2>
            <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
              {activityCategories
                .filter((item) => item.slug !== category.slug)
                .map((item) => (
                  <li key={item.slug}>
                    <Link to={activityPath(item.slug)} className="text-brand-red hover:underline">
                      {item.title}
                    </Link>
                  </li>
                ))}
            </ul>
          </aside>
        </div>
      </main>
    </PublicLayout>
  );
}
