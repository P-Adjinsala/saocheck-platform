import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";

const LOGO_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDiSsK7mxH8CjOLgrqSl9nxMgJED8-CHnCipB_gcOgCORc-xBNNeXuryWpFposnRFVJ8szuadyZNgPC1CeXAtyU62DhaC3yz_BXz8X6cIWGlkhZb4AmR-X5YCoMb9UfBmga-VQ02cn-G9JcdQz3m5M8YbAujv-YVT3KNU834uCeVCVz7FiwyZt659n3Zjcuw2QsO6Y_Cy6n-xNtN2KLFqFFn-G-4JntTLn2w8UxaAhFezyWN1z9WH8hbdBiXN-fHZlWZ_X5vPX15O8QKA";

const navItems = [
  { label: "Accueil", to: "/" },
  { label: "À propos", to: "/a-propos" },
  { label: "Dernières vérifications", to: "/verifications" },
  { label: "Ressources & FAQ", to: "/#faq" },
];

/**
 * En-tête partagé par toutes les pages publiques.
 *
 * Fonctionnalités :
 * - Navigation desktop
 * - Navigation mobile
 * - État actif automatique
 * - Logo officiel SaoCheck.ai
 * - Accès au tableau de bord
 * - Accès à la connexion
 */
export default function PublicHeader() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  /**
   * Détermine si la section "Vérifications" doit être considérée comme active.
   * Elle reste active sur la liste et sur les pages de détail.
   */
  const isVerificationActive =
    location.pathname === "/verifications" ||
    location.pathname.startsWith("/verification/");

  /**
   * Détermine si la section "Ressources & FAQ" est active.
   */
  const isResourcesActive =
    location.pathname === "/a-propos" && location.hash === "#faq";

  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant bg-white">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
        {/* Logo */}
        <Link
          to="/"
          onClick={() => setOpen(false)}
          className="flex shrink-0 items-center"
          aria-label="SaoCheck.ai, accueil"
        >
          <img
            src={LOGO_URL}
            alt="SaoCheck.ai"
            className="h-9 w-auto object-contain"
          />
        </Link>

        {/* Navigation desktop */}
        <nav
          className="hidden items-center gap-7 md:flex"
          aria-label="Navigation principale"
        >
          {navItems.map((item) => {
            // Ressources & FAQ
            if (item.to.includes("#")) {
              return (
                <Link
                  key={item.label}
                  to="/a-propos#faq"
                  className={`border-b-2 pb-1 font-medium transition-colors ${
                    isResourcesActive
                      ? "border-primary text-primary"
                      : "border-transparent text-on-surface-variant hover:text-primary"
                  }`}
                >
                  {item.label}
                </Link>
              );
            }

            // Dernières vérifications
            if (item.to === "/verifications") {
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  className={`border-b-2 pb-1 font-medium transition-colors ${
                    isVerificationActive
                      ? "border-primary text-primary"
                      : "border-transparent text-on-surface-variant hover:text-primary"
                  }`}
                >
                  {item.label}
                </NavLink>
              );
            }

            // Navigation classique
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === "/"}
                className={({ isActive }) =>
                  `border-b-2 pb-1 font-medium transition-colors ${
                    isActive
                      ? "border-primary text-primary"
                      : "border-transparent text-on-surface-variant hover:text-primary"
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}

          {/* Tableau de bord */}
          <Link
            to="/dashboard"
            className="border-b-2 border-transparent pb-1 font-medium text-on-surface-variant transition-colors hover:text-primary"
          >
            Tableau de bord
          </Link>
        </nav>

        {/* Bouton de connexion desktop */}
        <div className="hidden md:block">
          <Link
            to="/connexion"
            className="inline-flex items-center rounded-full border border-outline bg-white px-6 py-2.5 text-sm font-semibold text-on-surface transition-colors hover:border-primary hover:text-primary"
          >
            Se connecter

            <span
              className="material-symbols-outlined ml-2 text-[20px]"
              aria-hidden="true"
            >
              arrow_forward
            </span>
          </Link>
        </div>

        {/* Bouton menu mobile */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container md:hidden"
        >
          <span
            className="material-symbols-outlined text-[24px]"
            aria-hidden="true"
          >
            {open ? "close" : "menu"}
          </span>
        </button>
      </div>

      {/* Navigation mobile */}
      {open && (
        <nav
          id="mobile-navigation"
          className="border-t border-outline-variant bg-white px-6 py-4 md:hidden"
          aria-label="Navigation mobile"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {navItems.map((item) => {
              // Ressources & FAQ
              if (item.to.includes("#")) {
                return (
                  <Link
                    key={item.label}
                    to="/a-propos#faq"
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-3 font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
                  >
                    {item.label}
                  </Link>
                );
              }

              // Dernières vérifications
              if (item.to === "/verifications") {
                return (
                  <NavLink
                    key={item.label}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className={`rounded-lg px-3 py-3 font-medium transition-colors ${
                      isVerificationActive
                        ? "bg-primary-container text-primary"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-primary"
                    }`}
                  >
                    {item.label}
                  </NavLink>
                );
              }

              // Navigation classique
              return (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-3 font-medium transition-colors ${
                      isActive
                        ? "bg-primary-container text-primary"
                        : "text-on-surface-variant hover:bg-surface-container hover:text-primary"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              );
            })}

            {/* Tableau de bord mobile */}
            <Link
              to="/dashboard"
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
            >
              Tableau de bord
            </Link>

            {/* Connexion mobile */}
            <Link
              to="/connexion"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex items-center justify-center rounded-full bg-primary px-5 py-3 font-semibold text-white transition-colors hover:bg-primary-container"
            >
              Se connecter

              <span
                className="material-symbols-outlined ml-2 text-[20px]"
                aria-hidden="true"
              >
                arrow_forward
              </span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}