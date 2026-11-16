import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useDashboardStats } from "../../services/team";
import { useLanguage } from "../../context/LanguageContext";
import { MAIN_NAV, PAGE_TITLES, QUICK_ACTIONS, SECONDARY_NAV, visibleFor, type NavItem } from "./navigation";

interface DashboardHeaderProps {
  showSubmit?: boolean;
  /** Ouvre la barre latérale sur mobile. */
  onMenu?: () => void;
  menuOpen?: boolean;
}

type Menu = "notifications" | "language" | "profile" | null;
type Lang = "fr" | "en" | "ar";

const LANGUAGES: { value: Lang; code: string; label: string }[] = [
  { value: "fr", code: "FR", label: "Français" },
  { value: "en", code: "EN", label: "English" },
  { value: "ar", code: "AR", label: "العربية" },
];

interface Notification {
  /** Identifiant qui change avec le compteur : un nouvel élément refait apparaître la notification. */
  id: string;
  icon: string;
  tone: string;
  title: string;
  text: string;
  to: string;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "SC";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

const normalize = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/** Ferme un menu au clic extérieur ou à la touche Échap. */
function useDismiss(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onPointer = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [ref, active, onClose]);
}

const iconBtn =
  "relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-500 transition duration-300 hover:bg-white hover:text-gray-900 hover:shadow-sm";

const panel =
  "absolute right-0 top-full z-50 mt-3 origin-top-right rounded-xl bg-white shadow-2xl shadow-gray-900/15 ring-1 ring-gray-200 motion-safe:animate-[hd-in_.18s_ease-out]";

export default function DashboardHeader({ showSubmit = true, onMenu, menuOpen = false }: DashboardHeaderProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language, setLanguage } = useLanguage();

  const tr = (key: string, fallback: string) => {
    const value = t(key);
    return !value || value === key ? fallback : value;
  };

  const [menu, setMenu] = useState<Menu>(null);
  const [readIds, setReadIds] = useState<string[]>([]);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const { user, logout } = useAuth();
  // Nom et photo du compte connecté (modifiables dans Paramètres).
  const profile = { name: user?.full_name || "SaoCheck", photo: user?.avatar ?? "" };
  const roleLabel = user ? tr(`administration.roles.${user.role}`, user.role) : "";

  const menusRef = useRef<HTMLDivElement>(null);
  const closeMenu = useMemo(() => () => setMenu(null), []);
  useDismiss(menusRef, menu !== null, closeMenu);

  useEffect(() => {
    setMenu(null);
  }, [location.pathname]);

  // Raccourci Ctrl + K / ⌘ + K pour la recherche rapide.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Titre : préfixe de route le plus long correspondant à la page courante.
  const titleMatch = PAGE_TITLES.filter((p) => location.pathname === p.prefix || location.pathname.startsWith(`${p.prefix}/`)).sort(
    (a, b) => b.prefix.length - a.prefix.length,
  )[0];
  const pageTitle = titleMatch ? tr(titleMatch.labelKey, titleMatch.fallback) : tr("navigation.dashboard", "Tableau de bord");

  // Notifications tirées des compteurs de l'API : ce qui attend l'équipe en ce moment.
  const stats = useDashboardStats().data;
  const toReview = stats ? stats.fact_checks_awaiting_edition + stats.fact_checks_awaiting_chief : 0;
  const fromPublic = stats ? stats.new_submissions + stats.new_error_reports + stats.new_topic_suggestions : 0;
  const pendingAccounts = stats?.pending_accounts ?? 0;
  const NOTIFICATIONS: Notification[] = [
    ...(pendingAccounts > 0
      ? [
          {
            id: `accounts:${pendingAccounts}`,
            icon: "fa-user-clock",
            tone: "bg-amber-100 text-amber-700",
            title: tr("header.notif.accountsTitle", "Comptes à valider"),
            text: tr("header.notif.accountsText", "{count} demande(s) d'inscription en attente de validation").replace(
              "{count}",
              String(pendingAccounts),
            ),
            to: "/administration",
          },
        ]
      : []),
    ...(stats && stats.active_alerts > 0
      ? [
          {
            id: `alerts:${stats.active_alerts}`,
            icon: "fa-triangle-exclamation",
            tone: "bg-brand-red text-white",
            title: tr("header.notif.alertsTitle", "Alertes à traiter"),
            text: tr("header.notif.alertsText", "{count} alerte(s) active(s), dont {high} de gravité élevée")
              .replace("{count}", String(stats.active_alerts))
              .replace("{high}", String(stats.high_alerts)),
            to: "/veille",
          },
        ]
      : []),
    ...(toReview > 0
      ? [
          {
            id: `review:${toReview}`,
            icon: "fa-user-check",
            tone: "bg-gray-600 text-white",
            title: tr("header.notif.reviewTitle", "Vérification à relire"),
            text: tr("header.notif.reviewCount", "{count} vérification(s) en attente dans le circuit éditorial").replace("{count}", String(toReview)),
            to: "/publications",
          },
        ]
      : []),
    ...(fromPublic > 0
      ? [
          {
            id: `inbox:${fromPublic}`,
            icon: "fa-inbox",
            tone: "bg-gray-100 text-gray-700",
            title: tr("header.notif.inboxTitle", "Nouveaux envois du public"),
            text: tr("header.notif.inboxText", "{count} envoi(s) à traiter dans la boîte de réception").replace("{count}", String(fromPublic)),
            to: "/boite-de-reception",
          },
        ]
      : []),
  ];
  const unread = NOTIFICATIONS.filter((n) => !readIds.includes(n.id)).length;
  const currentLang = LANGUAGES.find((l) => l.value === language) ?? LANGUAGES[0];

  const toggle = (next: Exclude<Menu, null>) => setMenu((current) => (current === next ? null : next));

  return (
    <header className="relative z-20 flex h-[4.5rem] shrink-0 items-center gap-2 bg-gray-100/90 px-3 backdrop-blur md:h-20 md:gap-3 md:px-5">
      <style>{"@keyframes hd-in { from { opacity: 0; transform: translateY(-6px) scale(.98) } to { opacity: 1; transform: none } }"}</style>

      {/* Menu mobile */}
      <button
        type="button"
        onClick={onMenu}
        className={`${iconBtn} bg-white shadow-sm md:hidden`}
        aria-label={tr("header.openMenu", "Ouvrir le menu")}
        aria-controls="dashboard-sidebar"
        aria-expanded={menuOpen}
      >
        <i className="fa-solid fa-bars-staggered" aria-hidden="true" />
      </button>

      {/* Titre de la page sur mobile (la barre de recherche prend sa place ailleurs) */}
      <p className="min-w-0 flex-1 truncate pl-1 font-display text-lg font-extrabold tracking-tight text-gray-900 sm:hidden">{pageTitle}</p>

      {/* Recherche rapide, en pilule comme sur la maquette */}
      <button
        type="button"
        onClick={() => setPaletteOpen(true)}
        className="group hidden h-11 w-full max-w-sm items-center gap-3 rounded-full bg-white pl-5 pr-1.5 text-sm text-gray-400 shadow-sm ring-1 ring-gray-200/70 transition duration-300 hover:shadow-md hover:ring-gray-300 sm:flex"
      >
        <span className="flex-1 text-left">{tr("header.search", "Rechercher…")}</span>
        <kbd className="hidden rounded-full bg-gray-100 px-2 py-1 font-sans text-[0.625rem] font-bold text-gray-500 lg:inline">Ctrl K</kbd>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-500 transition group-hover:bg-gray-600 group-hover:text-white">
          <i className="fa-solid fa-magnifying-glass text-xs" aria-hidden="true" />
        </span>
      </button>
      <div className="hidden flex-1 sm:block" />
      <button type="button" onClick={() => setPaletteOpen(true)} className={`${iconBtn} sm:hidden`} aria-label={tr("header.search", "Rechercher…")}>
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
      </button>

      <div ref={menusRef} className="flex items-center gap-2 md:gap-3">
        {/* Langue */}
        <div className="relative hidden sm:block">
          <button
            type="button"
            onClick={() => toggle("language")}
            className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-gray-700 transition hover:bg-white hover:shadow-sm"
            aria-haspopup="menu"
            aria-expanded={menu === "language"}
            aria-label={tr("header.language", "Langue")}
          >
            {currentLang.code}
            <i className={`fa-solid fa-chevron-down text-[0.5625rem] text-gray-400 transition ${menu === "language" ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {menu === "language" && (
            <div className={`${panel} w-44 p-2`} role="menu">
              {LANGUAGES.map((l) => (
                <button
                  key={l.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={l.value === language}
                  onClick={() => {
                    setLanguage(l.value);
                    setMenu(null);
                  }}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                    l.value === language ? "bg-gray-100 font-bold text-gray-900" : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className="w-6 text-[0.6875rem] font-extrabold">{l.code}</span>
                  <span className="flex-1 text-left">{l.label}</span>
                  {l.value === language && <i className="fa-solid fa-check text-xs" aria-hidden="true" />}
                </button>
              ))}
            </div>
          )}
        </div>

        <span className="hidden h-6 w-px bg-gray-300 sm:block" aria-hidden="true" />

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle("notifications")}
            className={iconBtn}
            aria-haspopup="menu"
            aria-expanded={menu === "notifications"}
            aria-label={`${tr("header.notifications", "Notifications")}${unread ? ` (${unread})` : ""}`}
          >
            <i className="fa-regular fa-bell" aria-hidden="true" />
            {unread > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-[1.125rem] min-w-[1.125rem] items-center justify-center rounded-full bg-brand-red px-1 text-[0.625rem] font-extrabold text-white ring-2 ring-white">
                {unread}
              </span>
            )}
          </button>
          {menu === "notifications" && (
            <div className={`${panel} -right-14 w-[min(22rem,calc(100vw-2rem))] overflow-hidden sm:right-0`} role="menu">
              <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4">
                <p className="font-display text-base font-extrabold text-gray-900">{tr("header.notifications", "Notifications")}</p>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={() => setReadIds(NOTIFICATIONS.map((n) => n.id))}
                    className="text-xs font-bold text-brand-red hover:underline"
                  >
                    {tr("header.markAllRead", "Tout marquer comme lu")}
                  </button>
                )}
              </div>
              {NOTIFICATIONS.length === 0 && (
                <p className="px-5 pb-4 text-sm text-gray-500">{tr("header.notif.none", "Rien en attente pour le moment.")}</p>
              )}
              <ul className="max-h-80 overflow-y-auto px-2 pb-2">
                {NOTIFICATIONS.map((n) => {
                  const isRead = readIds.includes(n.id);
                  return (
                    <li key={n.id}>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setReadIds((ids) => (ids.includes(n.id) ? ids : [...ids, n.id]));
                          setMenu(null);
                          navigate(n.to);
                        }}
                        className="flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-gray-50"
                      >
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm ${n.tone}`}>
                          <i className={`fa-solid ${n.icon}`} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm ${isRead ? "font-medium text-gray-500" : "font-bold text-gray-900"}`}>{n.title}</span>
                          <span className="mt-0.5 block truncate text-xs text-gray-500">{n.text}</span>
                        </span>
                        {!isRead && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand-red" aria-hidden="true" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                onClick={() => {
                  setMenu(null);
                  navigate("/veille");
                }}
                className="flex w-full items-center justify-center gap-2 border-t border-gray-100 py-3 text-xs font-bold text-gray-700 transition hover:bg-gray-50 hover:text-brand-red"
              >
                {tr("header.seeAll", "Tout voir dans la veille")}
                <i className="fa-solid fa-arrow-right text-[0.625rem]" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Soumettre */}
        {showSubmit && (
          <button
            type="button"
            onClick={() => navigate("/soumettre")}
            className="group hidden items-center gap-2 rounded-full bg-brand-red py-1.5 pl-1.5 pr-4 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl sm:inline-flex"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-brand-red transition duration-300 group-hover:rotate-90">
              <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
            </span>
            <span className="hidden lg:inline">{tr("header.submitFact", "Soumettre un fait")}</span>
            <span className="lg:hidden">{tr("header.submitShort", "Soumettre")}</span>
          </button>
        )}

        <span className="hidden h-6 w-px bg-gray-300 md:block" aria-hidden="true" />

        {/* Profil */}
        <div className="relative">
          <button
            type="button"
            onClick={() => toggle("profile")}
            className="flex items-center gap-3 rounded-full p-0.5 transition hover:bg-white hover:shadow-sm md:py-1 md:pl-1 md:pr-3"
            aria-haspopup="menu"
            aria-expanded={menu === "profile"}
            aria-label={tr("header.profile", "Mon profil")}
          >
            <span className="relative">
              {profile.photo ? (
                <img src={profile.photo} alt="" className="h-10 w-10 rounded-full object-cover shadow-sm ring-2 ring-white" />
              ) : (
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-gray-400 to-gray-600 text-xs font-extrabold text-white shadow-sm ring-2 ring-white">
                  {initialsOf(profile.name)}
                </span>
              )}
              <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" aria-hidden="true" />
            </span>
            <span className="hidden text-left md:block">
              <span className="block max-w-[10rem] truncate text-sm font-bold text-gray-900">{profile.name}</span>
              <span className="block text-[0.6875rem] text-gray-400">{roleLabel}</span>
            </span>
            <i className={`fa-solid fa-chevron-down hidden text-[0.625rem] text-gray-400 transition md:block ${menu === "profile" ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>
          {menu === "profile" && (
            <div className={`${panel} w-64 p-2`} role="menu">
              <div className="mb-1 rounded-lg bg-gradient-to-br from-gray-500 to-gray-600 p-4 text-white">
                <p className="truncate text-sm font-bold">{profile.name}</p>
                <p className="text-[0.6875rem] text-white/70">{roleLabel}</p>
              </div>
              {[
                { icon: "fa-user", label: tr("header.myProfile", "Mon profil"), to: "/parametres" },
                { icon: "fa-globe", label: tr("navigation.publicPortal", "Portail public"), to: "/portail" },
              ].map((item) => (
                <button
                  key={item.to}
                  type="button"
                  role="menuitem"
                  onClick={() => navigate(item.to)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-gray-50 hover:text-brand-red"
                >
                  <i className={`fa-solid ${item.icon} w-4 text-center text-gray-400`} aria-hidden="true" />
                  {item.label}
                </button>
              ))}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  logout();
                  navigate("/connexion", { replace: true });
                }}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-bold text-brand-red transition hover:bg-brand-light"
              >
                <i className="fa-solid fa-right-from-bracket w-4 text-center" aria-hidden="true" />
                {tr("navigation.logout", "Déconnexion")}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Rendu dans <body> : le flou du header créerait sinon un cadre de positionnement. */}
      {paletteOpen && createPortal(<CommandPalette onClose={() => setPaletteOpen(false)} tr={tr} />, document.body)}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Recherche rapide (Ctrl + K) : pages et actions                      */
/* ------------------------------------------------------------------ */

function CommandPalette({ onClose, tr }: { onClose: () => void; tr: (key: string, fallback: string) => string }) {
  const navigate = useNavigate();
  const role = useAuth().user?.role;
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const groups = useMemo(() => {
    const q = normalize(query.trim());
    const filter = (items: NavItem[]) => items.filter((item) => !q || normalize(tr(item.labelKey, item.fallback)).includes(q));
    return [
      { title: tr("header.palette.actions", "Actions rapides"), items: filter(visibleFor(QUICK_ACTIONS, role)) },
      { title: tr("header.palette.pages", "Pages"), items: filter(visibleFor([...MAIN_NAV, ...SECONDARY_NAV], role)) },
    ].filter((group) => group.items.length > 0);
  }, [query, tr, role]);

  const flat = groups.flatMap((group) => group.items);

  useEffect(() => {
    inputRef.current?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => setActive(0), [query]);

  const go = (item?: NavItem) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === "Escape") onClose();
    else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((i) => (flat.length ? (i + 1) % flat.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((i) => (flat.length ? (i - 1 + flat.length) % flat.length : 0));
    } else if (event.key === "Enter") {
      event.preventDefault();
      go(flat[active]);
    }
  };

  let index = -1;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center bg-gray-900/40 px-4 pt-[12vh] backdrop-blur-sm" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={tr("header.search", "Rechercher…")}
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={onKeyDown}
        className="w-full max-w-lg overflow-hidden rounded-xl bg-white shadow-2xl ring-1 ring-gray-200 motion-safe:animate-[hd-in_.18s_ease-out]"
      >
        <div className="flex items-center gap-3 border-b border-gray-100 px-5">
          <i className="fa-solid fa-magnifying-glass text-gray-400" aria-hidden="true" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={tr("header.palette.placeholder", "Aller à une page ou lancer une action…")}
            className="h-14 flex-1 bg-transparent text-sm text-gray-900 outline-none placeholder:text-gray-400"
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-list"
            aria-activedescendant={flat[active] ? `palette-${flat[active].to}` : undefined}
          />
          <kbd className="rounded-full bg-gray-100 px-2 py-1 font-sans text-[0.625rem] font-bold text-gray-500">Esc</kbd>
        </div>
        <div id="palette-list" role="listbox" className="max-h-80 overflow-y-auto p-2">
          {groups.length === 0 && (
            <p className="px-4 py-8 text-center text-sm text-gray-400">{tr("header.palette.empty", "Aucun résultat")}</p>
          )}
          {groups.map((group) => (
            <div key={group.title} className="pb-1">
              <p className="px-3 pb-1 pt-2 text-[0.625rem] font-bold uppercase tracking-widest text-gray-400">{group.title}</p>
              {group.items.map((item) => {
                index += 1;
                const i = index;
                const selected = i === active;
                return (
                  <button
                    key={item.to}
                    id={`palette-${item.to}`}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => go(item)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition ${
                      selected ? "bg-gray-100 font-bold text-gray-900" : "text-gray-700"
                    }`}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs ${
                        selected ? "bg-gray-600 text-white" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      <i className={item.icon} aria-hidden="true" />
                    </span>
                    <span className="flex-1">{tr(item.labelKey, item.fallback)}</span>
                    {selected && <i className="fa-solid fa-arrow-turn-down rotate-90 text-xs" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
