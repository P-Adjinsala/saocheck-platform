import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Reveal } from "../../components/public/motion";
import PublicLayout from "../../components/public/PublicLayout";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES } from "../../constants/editorial";
import { notFoundContent } from "../../content/public/notFound";
import { useAuth } from "../../context/AuthContext";
import { useLocalized } from "../../i18n/localized";

/*
 * Page « introuvable » du portail, avec l'en-tête et le pied de page du site.
 * Elle s'affiche à l'adresse demandée (pas de redirection vers /404) : Netlify renvoie alors
 * le code 404 (voir public/_redirects), et le visiteur voit l'adresse qu'il a tapée.
 * On lui propose une recherche parmi les vérifications et les rubriques principales.
 */
export default function NotFoundPage() {
  const c = useLocalized(notFoundContent);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { status } = useAuth();
  const [query, setQuery] = useState("");
  usePageTitle(c.pageTitle);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `${ROUTES.recherche}?q=${encodeURIComponent(q)}` : ROUTES.recherche);
  };

  const suggestions = [
    { to: ROUTES.verifications, icon: "fa-circle-check", key: "verifications" },
    { to: ROUTES.education, icon: "fa-graduation-cap", key: "education" },
    { to: ROUTES.soumettre, icon: "fa-paper-plane", key: "submit" },
    { to: ROUTES.contact, icon: "fa-envelope", key: "contact" },
  ] as const;

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-5 py-10 sm:py-16">
        <div className="pt-rise relative mx-auto w-full max-w-4xl overflow-hidden rounded-xl bg-white px-6 py-12 text-center shadow-xl sm:px-12 sm:py-16">
          <span aria-hidden="true" className="pt-float-slow absolute -left-12 -top-12 h-40 w-40 rounded-full border-[1rem] border-brand-light" />
          <span
            aria-hidden="true"
            className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-brand-light text-2xl text-brand-red"
          >
            <i className="fa-solid fa-magnifying-glass" />
          </span>
          <p className="relative mt-6 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">{c.eyebrow}</p>
          <h1 className="relative mt-2 font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">{c.title}</h1>
          <p className="relative mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">{c.text}</p>
          {pathname !== "/404" && (
            <p className="relative mx-auto mt-4 max-w-full truncate text-sm text-gray-500">
              {c.requested} : <code className="rounded bg-gray-100 px-2 py-0.5 text-gray-800" dir="ltr">{pathname}</code>
            </p>
          )}

          {/* Recherche parmi les vérifications */}
          <form onSubmit={submit} role="search" className="relative mx-auto mt-8 flex max-w-xl gap-2">
            <label htmlFor="recherche-404" className="sr-only">
              {c.searchLabel}
            </label>
            <input
              id="recherche-404"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={c.searchPlaceholder}
              className="min-w-0 flex-1 rounded-full bg-gray-100 px-5 py-3 text-sm text-gray-900 outline-none ring-1 ring-gray-200 transition focus:bg-white focus:ring-2 focus:ring-brand-red/30"
            />
            <button type="submit" className="rounded-full bg-gray-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-gray-800">
              {c.search}
            </button>
          </form>

          <div className="relative mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to={ROUTES.home}
              className="inline-flex items-center rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {c.home}
            </Link>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center rounded-full px-6 py-3 text-sm font-semibold text-gray-700 ring-1 ring-gray-300 transition hover:ring-gray-900"
            >
              {c.back}
            </button>
            {status === "authenticated" && (
              <Link
                to="/dashboard"
                className="inline-flex items-center rounded-full px-6 py-3 text-sm font-semibold text-gray-700 ring-1 ring-gray-300 transition hover:ring-gray-900"
              >
                {c.dashboard}
              </Link>
            )}
          </div>
        </div>

        {/* Rubriques principales */}
        <section aria-labelledby="suggestions-404" className="mx-auto mt-10 w-full max-w-4xl">
          <h2 id="suggestions-404" className="text-center text-xs font-bold uppercase tracking-[0.2em] text-gray-500">
            {c.suggestionsTitle}
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {suggestions.map((item, index) => (
              <Reveal as="li" key={item.key} delay={index * 80}>
                <Link
                  to={item.to}
                  className="group flex h-full flex-col rounded-lg bg-white p-5 shadow-sm ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                >
                  <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-lg bg-gray-100 text-gray-700 transition group-hover:bg-brand-red group-hover:text-white">
                    <i className={`fa-solid ${item.icon}`} />
                  </span>
                  <span className="mt-4 font-display text-base font-bold text-gray-900">{c.suggestions[item.key]}</span>
                  <span className="mt-1 text-sm leading-6 text-gray-600">{c.suggestionsText[item.key]}</span>
                </Link>
              </Reveal>
            ))}
          </ul>
        </section>
      </main>
    </PublicLayout>
  );
}
