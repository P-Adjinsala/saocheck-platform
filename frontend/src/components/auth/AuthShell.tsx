import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";
import { authContent } from "../../content/auth";
import { useLocalized } from "../../i18n/localized";

/**
 * Cadre commun des pages de connexion et d'inscription : carte arrondie en deux parties,
 * panneau coloré aux courbes douces à gauche, formulaire à droite.
 */
export default function AuthShell({
  panelTitle,
  panelText,
  switchLabel,
  switchTo,
  children,
}: {
  panelTitle: string;
  panelText: string;
  switchLabel: string;
  switchTo: string;
  children: ReactNode;
}) {
  const c = useLocalized(authContent).shell;
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 p-4 sm:p-8">
      <div className="relative grid w-full max-w-5xl overflow-hidden rounded-[2rem] bg-white shadow-2xl lg:min-h-[40rem] lg:grid-cols-2">
        {/* Panneau coloré */}
        <aside className="relative flex flex-col items-center justify-center overflow-hidden rounded-b-[2.5rem] bg-gradient-to-br from-brand-red to-red-900 px-8 py-12 text-center text-white lg:rounded-b-none lg:rounded-r-[9rem] lg:px-14 lg:py-16">
          {/* Formes décoratives */}
          <span
            aria-hidden="true"
            className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10"
          />
          <span
            aria-hidden="true"
            className="absolute -bottom-24 right-4 h-72 w-72 rounded-full bg-black/10"
          />

          <Link
            to={ROUTES.home}
            aria-label={c.logoLabel}
            className="relative rounded-2xl bg-white px-5 py-3 shadow-lg"
          >
            <img src={LOGO_URL} alt="SaoCheck" className="h-9 w-auto object-contain" />
          </Link>

          <h1 className="relative mt-8 font-display text-3xl font-extrabold tracking-tight">
            {panelTitle}
          </h1>
          <p className="relative mt-3 max-w-xs text-sm leading-6 text-white/85">
            {panelText}
          </p>

          <Link
            to={switchTo}
            className="relative mt-8 inline-flex rounded-full border border-white/80 px-10 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-brand-red"
          >
            {switchLabel}
          </Link>

          <Link
            to={ROUTES.home}
            className="relative mt-10 text-xs text-white/75 transition-colors hover:text-white"
          >
            {c.backToSite}
          </Link>
        </aside>

        {/* Formulaire */}
        <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
          {children}

          <p className="mt-10 flex flex-wrap justify-center gap-x-3 gap-y-1 text-center text-xs text-gray-500">
            <Link to={ROUTES.confidentialite} className="hover:text-brand-red">
              {c.privacy}
            </Link>
            <span aria-hidden="true">•</span>
            <Link to={ROUTES.mentionsLegales} className="hover:text-brand-red">
              {c.legal}
            </Link>
          </p>
        </section>

        {/* Courbe d'angle */}
        <span
          aria-hidden="true"
          className="absolute right-0 top-0 hidden h-24 w-24 rounded-bl-full bg-gradient-to-bl from-brand-red to-red-900 lg:block"
        />
      </div>
    </div>
  );
}
