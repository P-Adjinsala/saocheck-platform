import { Link } from "react-router-dom";
import { ROUTES } from "../constants/editorial";
import { authContent } from "../content/auth";
import { useAuth } from "../context/AuthContext";
import { useLocalized } from "../i18n/localized";
import usePageTitle from "../components/public/usePageTitle";

const ICONS = { "403": "fa-lock", "404": "fa-compass", "500": "fa-triangle-exclamation", maintenance: "fa-screwdriver-wrench" } as const;

/** Pages d'état : accès refusé (403), page introuvable (404), erreur serveur (500) et maintenance. */
export default function StatusPage({ code }: { code: keyof typeof ICONS }) {
  const c = useLocalized(authContent).status;
  const { status } = useAuth();
  const page = c[code];
  usePageTitle(page.title);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-lg rounded-xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-200 sm:p-10">
        <span aria-hidden="true" className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-light text-xl text-brand-red">
          <i className={`fa-solid ${ICONS[code]}`} />
        </span>
        {code !== "maintenance" && <p className="mt-5 text-xs font-bold uppercase tracking-[0.2em] text-gray-400">{code}</p>}
        <h1 className="mt-2 font-display text-2xl font-extrabold text-gray-900">{page.title}</h1>
        <p className="mt-3 text-sm leading-6 text-gray-600">{page.text}</p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to={ROUTES.home} className="rounded-full px-5 py-2.5 text-sm font-semibold text-gray-700 ring-1 ring-gray-300 transition hover:ring-gray-900">
            {c.home}
          </Link>
          {status === "authenticated" && (
            <Link to="/dashboard" className="rounded-full bg-brand-red px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90">
              {c.dashboard}
            </Link>
          )}
        </div>
      </div>
    </main>
  );
}
