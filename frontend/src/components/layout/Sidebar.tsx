import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useLanguage } from "../../context/LanguageContext";
import { useDashboardStats } from "../../services/team";
import { MAIN_NAV, SECONDARY_NAV, visibleFor, type NavItem } from "./navigation";

interface SidebarProps {
  /** Tiroir ouvert (mobile uniquement ; toujours visible à partir de md). */
  open?: boolean;
  onClose?: () => void;
}

/*
 * Barre latérale en deux bandes grises (style « Smart ») :
 * - un rail étroit, plus clair, qui porte les icônes ;
 * - un panneau plus large qui porte les libellés.
 * L'onglet actif prend la couleur du fond de page (gray-100) et se fond
 * dans le contenu grâce à deux coins inversés.
 */

const PAGE_BG = "#f3f4f6"; // gray-100 : fond du contenu, à garder identique dans AppShell.

export default function Sidebar({ open = false, onClose }: SidebarProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const { user, logout } = useAuth();
  // Pastilles : ce qui attend l'équipe (alertes, envois du public, articles à relire).
  const stats = useDashboardStats().data;
  const badges: Record<string, number | undefined> = {
    "/veille": stats?.active_alerts,
    "/boite-de-reception": stats ? stats.new_submissions + stats.new_error_reports + stats.new_topic_suggestions : undefined,
    "/publications": stats ? stats.fact_checks_awaiting_edition + stats.fact_checks_awaiting_chief : undefined,
  };

  const signOut = () => {
    logout();
    navigate("/connexion", { replace: true });
  };

  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const renderItem = (item: NavItem) => (
    <NavLink key={item.to} to={item.to} end={item.to === "/dashboard"} onClick={onClose} className="group flex h-12 items-center">
      {({ isActive }) => (
        <>
          {/* Icône dans le rail */}
          <span className="flex w-[4.5rem] shrink-0 justify-center">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-[0.9375rem] transition-all duration-300 ${
                isActive ? "bg-white text-gray-600 shadow-md shadow-gray-700/20" : "text-white/70 group-hover:bg-white/15 group-hover:text-white"
              }`}
            >
              <i className={item.icon} aria-hidden="true" />
            </span>
          </span>

          {/* Libellé dans le panneau ; l'onglet actif rejoint le contenu */}
          <span
            className={`relative ml-3 flex h-11 min-w-0 flex-1 items-center gap-2 rounded-l-full pl-5 pr-4 text-sm transition-colors duration-300 ${
              isActive ? "bg-gray-100 font-bold text-gray-800" : "font-medium text-white/80 group-hover:bg-white/10 group-hover:text-white"
            }`}
          >
            {isActive && (
              <>
                <span
                  className="pointer-events-none absolute -top-5 right-0 h-5 w-5 rounded-br-full"
                  style={{ boxShadow: `6px 6px 0 6px ${PAGE_BG}` }}
                  aria-hidden="true"
                />
                <span
                  className="pointer-events-none absolute -bottom-5 right-0 h-5 w-5 rounded-tr-full"
                  style={{ boxShadow: `6px -6px 0 6px ${PAGE_BG}` }}
                  aria-hidden="true"
                />
              </>
            )}
            <span className="truncate">{tr(item.labelKey, item.fallback)}</span>
            {(badges[item.to] ?? item.badge) ? (
              <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-red px-1.5 text-[0.625rem] font-extrabold text-white">
                {badges[item.to] ?? item.badge}
                <span className="sr-only"> {tr("navigation.pending", "en attente")}</span>
              </span>
            ) : null}
          </span>
        </>
      )}
    </NavLink>
  );

  return (
    <>
      {/* Voile du tiroir mobile */}
      <div
        className={`fixed inset-0 z-30 bg-gray-700/40 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="dashboard-sidebar"
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-hidden text-white shadow-2xl shadow-gray-700/30 transition-transform duration-300 ease-out md:translate-x-0 md:shadow-none ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
        aria-label={tr("navigation.mainMenu", "Navigation principale")}
      >
        {/* Les deux bandes grises */}
        <span className="absolute inset-y-0 left-0 w-[4.5rem] bg-gray-500" aria-hidden="true" />
        <span className="absolute inset-y-0 left-[4.5rem] right-0 bg-gray-600" aria-hidden="true" />

        {/* Logo */}
        <div className="relative flex h-24 shrink-0 items-center">
          <span className="flex w-[4.5rem] shrink-0 justify-center">
            <button
              type="button"
              onClick={() => {
                navigate("/dashboard");
                onClose?.();
              }}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg bg-white text-brand-red shadow-md shadow-gray-700/20 transition hover:scale-105"
              aria-label={tr("navigation.dashboard", "Tableau de bord")}
            >
              <i className="fa-solid fa-check" aria-hidden="true" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-gray-500 bg-green-400" aria-hidden="true" />
            </button>
          </span>
          <span className="min-w-0 flex-1 pl-5">
            <span className="block font-display text-xl font-extrabold leading-tight tracking-tight">SaoCheck.AI</span>
            <span className="mt-0.5 block whitespace-nowrap text-[0.5625rem] font-bold uppercase tracking-[0.16em] text-white/65">Fact-checking Chad</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="mr-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/80 transition hover:bg-white/15 hover:text-white md:hidden"
            aria-label={tr("navigation.closeMenu", "Fermer le menu")}
          >
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="relative flex-1 overflow-y-auto overflow-x-hidden py-2" aria-label={tr("navigation.mainMenu", "Navigation principale")}>
          <div className="space-y-1.5">{visibleFor(MAIN_NAV, user?.role).map(renderItem)}</div>
          <div className="my-4 ml-[5.25rem] mr-6 h-px bg-white/20" aria-hidden="true" />
          <div className="space-y-1.5">{visibleFor(SECONDARY_NAV, user?.role).map(renderItem)}</div>
        </nav>

        {/* Déconnexion */}
        <div className="relative flex shrink-0 py-6">
          <span className="w-[4.5rem] shrink-0" />
          <button
            type="button"
            onClick={signOut}
            className="ml-3 mr-4 flex flex-1 items-center justify-center gap-2.5 rounded-full py-2.5 text-sm font-semibold text-white/85 ring-1 ring-white/25 transition hover:bg-white hover:text-gray-700"
          >
            <i className="fa-solid fa-right-from-bracket" aria-hidden="true" />
            {tr("navigation.logout", "Déconnexion")}
          </button>
        </div>
      </aside>
    </>
  );
}
