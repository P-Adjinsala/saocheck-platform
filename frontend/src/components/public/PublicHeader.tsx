import { useEffect, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "../../constants/editorial";

const LOGO_URL =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDiSsK7mxH8CjOLgrqSl9nxMgJED8-CHnCipB_gcOgCORc-xBNNeXuryWpFposnRFVJ8szuadyZNgPC1CeXAtyU62DhaC3yz_BXz8X6cIWGlkhZb4AmR-X5YCoMb9UfBmga-VQ02cn-G9JcdQz3m5M8YbAujv-YVT3KNU834uCeVCVz7FiwyZt659n3Zjcuw2QsO6Y_Cy6n-xNtN2KLFqFFn-G-4JntTLn2w8UxaAhFezyWN1z9WH8hbdBiXN-fHZlWZ_X5vPX15O8QKA";

type NavChild = { label: string; to: string };
type NavItem = { label: string; to?: string; children?: NavChild[] };

/**
 * Menu principal (cahier, section 6) : cinq entrées visibles, deux listes déroulantes,
 * recherche, accès à la connexion et bouton permanent « Soumettre une information ».
 */
const navItems: NavItem[] = [
  { label: "Vérifications", to: ROUTES.verifications },
  { label: "Éducation aux médias", to: ROUTES.education },
  { label: "Nos activités", to: ROUTES.activites },
  {
    label: "Comment nous travaillons",
    children: [
      { label: "Notre méthodologie", to: ROUTES.methodologie },
      { label: "Nos verdicts", to: ROUTES.verdicts },
      { label: "Nos sources", to: ROUTES.sources },
      { label: "Nos principes", to: ROUTES.principes },
      { label: "Politique de correction", to: ROUTES.politiqueCorrection },
      { label: "Corrections et mises à jour", to: ROUTES.corrections },
    ],
  },
  {
    label: "À propos",
    children: [
      { label: "Qui sommes-nous ?", to: ROUTES.aPropos },
      { label: "SaoCheck et WenakLabs", to: ROUTES.saocheckWenaklabs },
      { label: "Équipe éditoriale", to: ROUTES.equipe },
      { label: "Partenaires", to: ROUTES.partenaires },
      { label: "Financement et transparence", to: ROUTES.financement },
      { label: "Contact", to: ROUTES.contact },
    ],
  },
];

function isActivePath(pathname: string, to: string) {
  return pathname === to || pathname.startsWith(`${to}/`);
}

/* Icônes en SVG : aucune dépendance à une police d'icônes */
function Icon({ children, className = "h-5 w-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const SearchIcon = () => (
  <Icon>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </Icon>
);
const UserIcon = () => (
  <Icon>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21a8 8 0 0 1 16 0" />
  </Icon>
);
const MenuIcon = () => (
  <Icon className="h-6 w-6">
    <path d="M4 6h16M4 12h16M4 18h16" />
  </Icon>
);
const CloseIcon = () => (
  <Icon className="h-6 w-6">
    <path d="M6 6l12 12M18 6 6 18" />
  </Icon>
);
const ChevronIcon = ({ open }: { open: boolean }) => (
  <Icon className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}>
    <path d="m6 9 6 6 6-6" />
  </Icon>
);

const baseLink =
  "inline-flex items-center gap-1 border-b-2 py-2 text-sm font-medium transition-colors";
const activeLink = "border-brand-red text-brand-red";
const idleLink =
  "border-transparent text-on-surface-variant hover:text-brand-red";

/* Liste déroulante du menu desktop (survol, clavier, Échap) */
function DesktopDropdown({ item, pathname }: { item: NavItem; pathname: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const children = item.children ?? [];
  const active = children.some((child) => isActivePath(pathname, child.to));

  useEffect(() => setOpen(false), [pathname]);

  return (
    <div
      ref={ref}
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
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
        className={`${baseLink} ${active ? activeLink : idleLink}`}
      >
        {item.label}
        <ChevronIcon open={open} />
      </button>

      {open && (
        <div className="absolute left-0 top-full z-50 pt-2">
          <ul className="w-64 rounded-xl border border-outline-variant bg-white p-2 shadow-lg">
            {children.map((child) => (
              <li key={child.to}>
                <Link
                  to={child.to}
                  className={`block rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-brand-light hover:text-brand-red ${
                    isActivePath(pathname, child.to)
                      ? "font-semibold text-brand-red"
                      : "text-on-surface-variant"
                  }`}
                >
                  {child.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* Groupe déroulant du menu mobile */
function MobileGroup({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem;
  pathname: string;
  onNavigate: () => void;
}) {
  const children = item.children ?? [];
  const active = children.some((child) => isActivePath(pathname, child.to));
  const [open, setOpen] = useState(active);

  return (
    <div>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`flex w-full items-center justify-between rounded-lg px-3 py-3 text-base font-medium ${
          active ? "text-brand-red" : "text-on-surface"
        }`}
      >
        {item.label}
        <ChevronIcon open={open} />
      </button>
      {open && (
        <ul className="mb-2 ml-3 border-l border-outline-variant pl-3">
          {children.map((child) => (
            <li key={child.to}>
              <Link
                to={child.to}
                onClick={onNavigate}
                className={`block rounded-lg px-3 py-2.5 text-sm ${
                  isActivePath(pathname, child.to)
                    ? "font-semibold text-brand-red"
                    : "text-on-surface-variant"
                }`}
              >
                {child.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function PublicHeader() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Ferme les panneaux à chaque changement de page.
  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
  }, [pathname]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const search = query.trim();
    if (!search) return;
    navigate(`${ROUTES.recherche}?q=${encodeURIComponent(search)}`);
    setQuery("");
  }

  const iconButton =
    "flex h-10 w-10 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container hover:text-brand-red";

  return (
    <header className="sticky top-0 z-50 border-b border-outline-variant bg-white/95 backdrop-blur">
      <div className="flex h-20 w-full items-center justify-between gap-6 px-6 lg:px-[1cm]">
        {/* Logo */}
        <Link
          to={ROUTES.home}
          className="flex shrink-0 items-center"
          aria-label="SaoCheck, accueil"
        >
          <img src={LOGO_URL} alt="SaoCheck" className="h-9 w-auto object-contain" />
        </Link>

        {/* Navigation desktop */}
        <nav className="hidden flex-1 items-center justify-center gap-8 2xl:gap-14 xl:flex" aria-label="Navigation principale">
          {navItems.map((item) =>
            item.children ? (
              <DesktopDropdown key={item.label} item={item} pathname={pathname} />
            ) : (
              <Link
                key={item.label}
                to={item.to as string}
                className={`${baseLink} ${
                  isActivePath(pathname, item.to as string) ? activeLink : idleLink
                }`}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        {/* Actions desktop */}
        <div className="hidden items-center gap-1 xl:flex">
          <button
            type="button"
            onClick={() => setSearchOpen((value) => !value)}
            aria-expanded={searchOpen}
            aria-label="Rechercher"
            className={iconButton}
          >
            <SearchIcon />
          </button>
          <Link to="/connexion" aria-label="Se connecter" className={iconButton}>
            <UserIcon />
          </Link>
          <Link
            to={ROUTES.soumettre}
            className="ml-3 inline-flex items-center rounded-full bg-brand-red px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            Soumettre une information
          </Link>
        </div>

        {/* Actions mobile */}
        <div className="flex items-center gap-1 xl:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen((value) => !value)}
            aria-expanded={searchOpen}
            aria-label="Rechercher"
            className={iconButton}
          >
            <SearchIcon />
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Fermer le menu" : "Ouvrir le menu"}
            className={iconButton}
          >
            {menuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </div>

      {/* Barre de recherche */}
      {searchOpen && (
        <div className="border-t border-outline-variant bg-white">
          <form
            onSubmit={handleSearch}
            role="search"
            className="mx-auto flex max-w-3xl items-center gap-3 px-6 py-4"
          >
            <label htmlFor="header-search" className="sr-only">
              Que voulez-vous vérifier ?
            </label>
            <input
              id="header-search"
              type="search"
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Que voulez-vous vérifier ?"
              className="w-full rounded-full border border-outline-variant bg-gray-50 px-5 py-2.5 text-sm outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-brand-red px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              Rechercher
            </button>
          </form>
        </div>
      )}

      {/* Navigation mobile */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Navigation mobile"
          className="max-h-[calc(100vh-5rem)] overflow-y-auto border-t border-outline-variant bg-white px-6 py-4 xl:hidden"
        >
          <div className="mx-auto flex max-w-7xl flex-col">
            {navItems.map((item) =>
              item.children ? (
                <MobileGroup
                  key={item.label}
                  item={item}
                  pathname={pathname}
                  onNavigate={() => setMenuOpen(false)}
                />
              ) : (
                <Link
                  key={item.label}
                  to={item.to as string}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg px-3 py-3 text-base font-medium ${
                    isActivePath(pathname, item.to as string)
                      ? "text-brand-red"
                      : "text-on-surface"
                  }`}
                >
                  {item.label}
                </Link>
              ),
            )}

            <div className="mt-4 flex flex-col gap-3 border-t border-outline-variant pt-4">
              <Link
                to={ROUTES.soumettre}
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center rounded-full bg-brand-red px-5 py-3 font-semibold text-white hover:opacity-90"
              >
                Soumettre une information
              </Link>
              <Link
                to="/connexion"
                onClick={() => setMenuOpen(false)}
                className="inline-flex items-center justify-center rounded-full border border-outline-variant px-5 py-3 font-semibold text-on-surface hover:border-brand-red hover:text-brand-red"
              >
                Se connecter
              </Link>
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
