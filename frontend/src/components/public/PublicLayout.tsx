import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "../../constants/editorial";
import { useTr } from "../editor/useTr";
import PublicFooter from "./PublicFooter";
import PublicHeader from "./PublicHeader";
import ArabicTextStyles from "./ArabicTextStyles";
import { PortalMotionStyles } from "./motion";

/**
 * Cadre commun du portail public : en-tête, contenu, pied de page,
 * styles d'animation, retour en haut de page à chaque navigation et
 * bouton flottant « Soumettre une information ».
 */
export default function PublicLayout({ children }: { children: ReactNode }) {
  const { pathname, hash } = useLocation();
  const tr = useTr();
  const [showFloating, setShowFloating] = useState(false);

  // Nouvelle page : on repart du haut (sauf lien vers une ancre).
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  useEffect(() => {
    const onScroll = () => setShowFloating(window.scrollY > 700);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onSubmitPage = pathname.startsWith(ROUTES.soumettre);

  return (
    <div className="min-h-screen bg-white text-gray-800 antialiased">
      <PortalMotionStyles />
      <ArabicTextStyles />
      <PublicHeader />

      <div id="contenu" tabIndex={-1} className="outline-none">
        {children}
      </div>

      <PublicFooter />

      {/* Boutons flottants */}
      {!onSubmitPage && (
        <div
          className={`fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3 transition-all duration-500 ${
            showFloating ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"
          }`}
        >
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label={tr("portal.footer.backToTop", "Retour en haut")}
            tabIndex={showFloating ? undefined : -1}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-gray-700 shadow-lg ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:text-gray-900"
          >
            <i className="fa-solid fa-arrow-up text-sm" aria-hidden="true" />
          </button>
          <Link
            to={ROUTES.soumettre}
            tabIndex={showFloating ? undefined : -1}
            className="group flex items-center gap-0 rounded-full bg-brand-red p-1.5 text-sm font-bold text-white shadow-xl shadow-brand-red/30 transition-all duration-300 hover:gap-2 hover:pr-5"
          >
            <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
              <span className="pt-pulse-ring absolute inset-0 rounded-full border-2 border-white/60" aria-hidden="true" />
              <i className="fa-solid fa-paper-plane text-sm" aria-hidden="true" />
            </span>
            <span className="max-w-0 overflow-hidden whitespace-nowrap transition-all duration-300 group-hover:max-w-[16rem] group-focus-visible:max-w-[16rem]">
              {tr("portal.header.submit", "Soumettre une information")}
            </span>
          </Link>
        </div>
      )}
    </div>
  );
}
