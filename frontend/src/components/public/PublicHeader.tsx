import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES, useEditorialVocabulary } from "../../constants/editorial";
import { useLanguage } from "../../context/LanguageContext";
import { useLatestFactChecks } from "../../services/factChecks";
import { useTr } from "../editor/useTr";
import { PORTAL_LANGUAGES, PORTAL_NAV, isActivePath, type PortalNavItem } from "./portalNav";

/**
 * En-tête du portail public.
 * - Se resserre et devient translucide au défilement.
 * - Menus déroulants animés (survol, clic, clavier, Échap).
 * - Recherche en panneau avec thématiques et dernières vérifications.
 * - Choix de la langue, connexion, bouton permanent « Soumettre une information ».
 * - Sur mobile : tiroir latéral avec sous-menus repliables.
 */

type Tr = (key: string, fallback: string) => string;

const navLink =
  "group relative inline-flex items-center gap-1.5 whitespace-nowrap py-2 text-[0.9rem] font-semibold transition-colors duration-200";

function Underline({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`absolute -bottom-0.5 left-0 h-0.5 w-full origin-left rounded-full bg-brand-red transition-transform duration-300 ${
        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      }`}
    />
  );
}

/* Menu déroulant (ordinateur) */
function Dropdown({ item, pathname, tr }: { item: PortalNavItem; pathname: string; tr: Tr }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const children = item.children ?? [];
  const active = children.some((child) => isActivePath(pathname, child.to));

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  const hide = () => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen(false), 120);
  };

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onBlur={(event) => {
        if (!ref.current?.contains(event.relatedTarget as Node)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setOpen(false);
      }}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className={`${navLink} ${active || open ? "text-gray-900" : "text-gray-600 hover:text-gray-900"}`}
      >
        {tr(item.key, item.fallback)}
        <i
          className={`fa-solid fa-chevron-down text-[0.625rem] text-gray-400 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
        <Underline active={active} />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 w-[34rem] -translate-x-1/2 pt-4">
          <div className="pt-drop overflow-hidden rounded-xl bg-white p-2 shadow-2xl shadow-gray-900/10 ring-1 ring-gray-200">
            <ul className="grid grid-cols-2 gap-1">
              {children.map((child) => {
                const current = isActivePath(pathname, child.to);
                return (
                  <li key={child.to}>
                    <Link
                      to={child.to}
                      className={`group/item flex items-start gap-3 rounded-lg p-3 transition-colors duration-200 ${
                        current ? "bg-gray-100" : "hover:bg-gray-50"
                      }`}
                    >
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm transition-all duration-300 ${
                          current
                            ? "bg-brand-red text-white"
                            : "bg-gray-100 text-gray-500 group-hover/item:-translate-y-0.5 group-hover/item:bg-brand-red group-hover/item:text-white"
                        }`}
                      >
                        <i className={child.icon} aria-hidden="true" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-bold text-gray-900">{tr(child.key, child.fallback)}</span>
                        {child.desc && (
                          <span className="mt-0.5 block text-xs leading-5 text-gray-500">{tr(child.descKey ?? "", child.desc)}</span>
                        )}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}

/* Sous-menu repliable (mobile) */
function MobileGroup({ item, pathname, tr }: { item: PortalNavItem; pathname: string; tr: Tr }) {
  const children = item.children ?? [];
  const active = children.some((child) => isActivePath(pathname, child.to));
  const [open, setOpen] = useState(active);

  return (
    <div className="border-b border-gray-100">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex w-full items-center justify-between py-4 text-base font-bold ${active ? "text-brand-red" : "text-gray-900"}`}
      >
        {tr(item.key, item.fallback)}
        <span
          className={`flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        >
          <i className="fa-solid fa-chevron-down text-xs text-gray-500" aria-hidden="true" />
        </span>
      </button>
      {/* Hauteur animée grâce à grid-rows */}
      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
        <ul className="overflow-hidden">
          {children.map((child) => (
            <li key={child.to}>
              <Link
                to={child.to}
                tabIndex={open ? undefined : -1}
                className={`mb-1 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  isActivePath(pathname, child.to) ? "bg-gray-100 font-bold text-gray-900" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <i className={`${child.icon} w-4 text-center text-gray-400`} aria-hidden="true" />
                {tr(child.key, child.fallback)}
              </Link>
            </li>
          ))}
          <li className="h-2" aria-hidden="true" />
        </ul>
      </div>
    </div>
  );
}

/* Choix de la langue */
function LanguageSwitch({ tr, compact = false }: { tr: Tr; compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = PORTAL_LANGUAGES.find((l) => l.value === language) ?? PORTAL_LANGUAGES[0];

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (compact) {
    return (
      <div className="flex rounded-full bg-gray-100 p-1" role="radiogroup" aria-label={tr("portal.header.language", "Langue")}>
        {PORTAL_LANGUAGES.map((l) => (
          <button
            key={l.value}
            type="button"
            role="radio"
            aria-checked={l.value === language}
            onClick={() => setLanguage(l.value)}
            className={`flex-1 rounded-full px-4 py-2 text-xs font-bold transition ${
              l.value === language ? "bg-white text-gray-900 shadow-sm" : "text-gray-500"
            }`}
          >
            {l.label}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={tr("portal.header.language", "Langue")}
        className="flex h-10 items-center gap-1.5 rounded-full px-3 text-xs font-extrabold text-gray-700 transition hover:bg-gray-100"
      >
        <i className="fa-solid fa-globe text-sm text-gray-400" aria-hidden="true" />
        {current.code}
      </button>
      {open && (
        <div
          className="pt-drop absolute right-0 top-full z-50 mt-2 w-44 rounded-lg bg-white p-1.5 shadow-2xl shadow-gray-900/10 ring-1 ring-gray-200"
          role="menu"
        >
          {PORTAL_LANGUAGES.map((l) => (
            <button
              key={l.value}
              type="button"
              role="menuitemradio"
              aria-checked={l.value === language}
              onClick={() => {
                setLanguage(l.value);
                setOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
                l.value === language ? "bg-gray-100 font-bold text-gray-900" : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <span className="w-6 text-[0.6875rem] font-extrabold text-gray-400">{l.code}</span>
              <span className="flex-1 text-left">{l.label}</span>
              {l.value === language && <i className="fa-solid fa-check text-xs text-brand-red" aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function PublicHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const tr = useTr();

  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  // En-tête resserré après un léger défilement.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Ferme les panneaux à chaque changement de page.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  // Échap ferme les panneaux ; le défilement est bloqué tant que le tiroir est ouvert.
  useEffect(() => {
    if (!menuOpen && !searchOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    if (menuOpen) document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [menuOpen, searchOpen]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = query.trim();
    if (!search) return;
    navigate(`${ROUTES.recherche}?q=${encodeURIComponent(search)}`);
    setQuery("");
    setSearchOpen(false);
  }

  // Lues seulement à l'ouverture du panneau de recherche.
  const { items: latest } = useLatestFactChecks(3, searchOpen);
  const { thematiques } = useEditorialVocabulary();
  const iconButton =
    "flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition duration-200 hover:bg-gray-100 hover:text-gray-900";

  return (
    <>
      <a
        href="#contenu"
        className="sr-only z-[70] rounded-full bg-gray-900 px-4 py-2 text-sm font-bold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {tr("portal.header.skip", "Aller au contenu")}
      </a>

      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          scrolled || searchOpen ? "bg-white/85 shadow-[0_10px_30px_-18px_rgba(17,24,39,0.35)] backdrop-blur-xl" : "bg-white"
        }`}
      >
        <div
          className={`mx-auto flex w-full max-w-[100rem] items-center justify-between gap-6 px-5 transition-[height] duration-300 lg:px-[2.375rem] ${
            scrolled ? "h-16" : "h-20"
          }`}
        >
          {/* Logo */}
          <Link to={ROUTES.home} className="flex shrink-0 items-center" aria-label={tr("portal.header.home", "SaoCheck, accueil")}>
            <img
              src={LOGO_URL}
              alt="SaoCheck"
              className={`w-auto object-contain transition-all duration-300 ${scrolled ? "h-8" : "h-10"}`}
            />
          </Link>

          {/* Navigation (ordinateur) */}
          <nav
            className="hidden flex-1 items-center justify-center gap-5 lg:flex min-[1152px]:gap-9"
            aria-label={tr("portal.header.mainNav", "Navigation principale")}
          >
            {PORTAL_NAV.map((item) =>
              item.children ? (
                <Dropdown key={item.key} item={item} pathname={pathname} tr={tr} />
              ) : (
                <Link
                  key={item.key}
                  to={item.to as string}
                  className={`${navLink} ${isActivePath(pathname, item.to as string) ? "text-gray-900" : "text-gray-600 hover:text-gray-900"}`}
                  aria-current={isActivePath(pathname, item.to as string) ? "page" : undefined}
                >
                  {tr(item.key, item.fallback)}
                  <Underline active={isActivePath(pathname, item.to as string)} />
                </Link>
              ),
            )}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setSearchOpen((value) => !value)}
              aria-expanded={searchOpen}
              aria-controls="portal-search"
              aria-label={tr("portal.header.search", "Rechercher")}
              className={`${iconButton} ${searchOpen ? "bg-gray-100 text-gray-900" : ""}`}
            >
              <i className={`fa-solid ${searchOpen ? "fa-xmark" : "fa-magnifying-glass"}`} aria-hidden="true" />
            </button>
            <div className="hidden sm:block">
              <LanguageSwitch tr={tr} />
            </div>
            <Link
              to="/connexion"
              aria-label={tr("portal.header.login", "Se connecter")}
              title={tr("portal.header.login", "Se connecter")}
              className={`${iconButton} hidden sm:flex`}
            >
              <i className="fa-regular fa-user" aria-hidden="true" />
            </Link>
            <Link
              to={ROUTES.soumettre}
              className="pt-shine group ml-2 hidden items-center gap-2 rounded-full bg-brand-red py-1.5 pl-1.5 pr-5 text-sm font-bold text-white shadow-lg shadow-brand-red/25 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl md:inline-flex"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-brand-red transition-transform duration-300 group-hover:rotate-90">
                <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
              </span>
              <span className="hidden min-[1152px]:inline">{tr("portal.header.submit", "Soumettre une information")}</span>
              <span className="min-[1152px]:hidden">{tr("portal.header.submitShort", "Soumettre")}</span>
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="portal-mobile-nav"
              aria-label={tr("portal.header.openMenu", "Ouvrir le menu")}
              className={`${iconButton} lg:hidden`}
            >
              <i className="fa-solid fa-bars-staggered text-lg" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Panneau de recherche */}
        {searchOpen && (
          <div id="portal-search" className="pt-drop border-t border-gray-100 bg-white/95 backdrop-blur-xl">
            <div className="mx-auto max-w-3xl px-5 py-6">
              <form onSubmit={handleSearch} role="search" className="relative">
                <label htmlFor="portal-search-input" className="sr-only">
                  {tr("portal.header.searchPlaceholder", "Que voulez-vous vérifier ?")}
                </label>
                <i
                  className="fa-solid fa-magnifying-glass pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-gray-400"
                  aria-hidden="true"
                />
                <input
                  ref={searchRef}
                  id="portal-search-input"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={tr("portal.header.searchPlaceholder", "Que voulez-vous vérifier ?")}
                  className="h-14 w-full rounded-full bg-gray-100 pl-12 pr-36 text-base text-gray-900 outline-none ring-1 ring-transparent transition placeholder:text-gray-400 focus:bg-white focus:ring-gray-300"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-gray-900 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-red"
                >
                  {tr("portal.header.searchButton", "Rechercher")}
                </button>
              </form>

              <div className="mt-5 grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-[0.6875rem] font-bold uppercase tracking-widest text-gray-400">
                    {tr("portal.header.topics", "Thématiques")}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {thematiques.slice(0, 6).map((theme) => (
                      <Link
                        key={theme.key}
                        to={`${ROUTES.verifications}?thematique=${theme.key}`}
                        className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700 transition hover:-translate-y-0.5 hover:bg-gray-900 hover:text-white"
                      >
                        {theme.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-[0.6875rem] font-bold uppercase tracking-widest text-gray-400">
                    {tr("portal.header.latest", "Dernières vérifications")}
                  </p>
                  <ul className="mt-3 space-y-1">
                    {latest.map((item) => (
                      <li key={item.slug}>
                        <Link
                          to={`${ROUTES.verifications}/${item.slug}`}
                          className="group flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm text-gray-700 transition hover:bg-gray-50"
                        >
                          <i
                            className="fa-solid fa-arrow-right text-[0.625rem] text-gray-300 transition group-hover:translate-x-0.5 group-hover:text-brand-red"
                            aria-hidden="true"
                          />
                          <span lang={item.lang} className="truncate">
                            {item.title}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Tiroir mobile */}
      {menuOpen && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label={tr("portal.header.mobileNav", "Menu")}>
          <div className="pt-fade absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setMenuOpen(false)} aria-hidden="true" />
          <nav
            id="portal-mobile-nav"
            className="pt-slide-in absolute inset-y-0 right-0 flex w-[min(24rem,100vw)] flex-col bg-white shadow-2xl"
            aria-label={tr("portal.header.mobileNav", "Menu")}
          >
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-gray-100 px-5">
              <img src={LOGO_URL} alt="SaoCheck" className="h-9 w-auto" />
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label={tr("portal.header.closeMenu", "Fermer le menu")}
                className={iconButton}
              >
                <i className="fa-solid fa-xmark text-lg" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-2">
              {PORTAL_NAV.map((item) =>
                item.children ? (
                  <MobileGroup key={item.key} item={item} pathname={pathname} tr={tr} />
                ) : (
                  <Link
                    key={item.key}
                    to={item.to as string}
                    className={`flex items-center justify-between border-b border-gray-100 py-4 text-base font-bold ${
                      isActivePath(pathname, item.to as string) ? "text-brand-red" : "text-gray-900"
                    }`}
                  >
                    {tr(item.key, item.fallback)}
                    <i className="fa-solid fa-arrow-right text-xs text-gray-300" aria-hidden="true" />
                  </Link>
                ),
              )}
              <div className="mt-6">
                <LanguageSwitch tr={tr} compact />
              </div>
            </div>

            <div className="space-y-3 border-t border-gray-100 p-5">
              <Link
                to={ROUTES.soumettre}
                className="flex items-center justify-center gap-2 rounded-full bg-brand-red px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-red/25"
              >
                <i className="fa-solid fa-plus text-xs" aria-hidden="true" />
                {tr("portal.header.submit", "Soumettre une information")}
              </Link>
              <Link
                to="/connexion"
                className="flex items-center justify-center gap-2 rounded-full px-5 py-3 text-sm font-bold text-gray-700 ring-1 ring-gray-200 transition hover:bg-gray-50"
              >
                <i className="fa-regular fa-user text-xs" aria-hidden="true" />
                {tr("portal.header.login", "Se connecter")}
              </Link>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
