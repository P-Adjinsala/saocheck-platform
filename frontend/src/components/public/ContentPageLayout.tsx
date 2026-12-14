import { useEffect, useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { usePortalCommon, type PortalCommon } from "../../content/public/common";
import PublicLayout from "./PublicLayout";
import { Reveal } from "./motion";
import useActiveSection from "./section/useActiveSection";
import { ArrowRightIcon } from "./ui";
import usePageTitle from "./usePageTitle";

// Bloc de contenu éditorial réutilisable pour les pages de texte (mentions légales, confidentialité, presse…).
export type ContentBlock = {
  title: string;
  /** Durée indicative d'un module de parcours EMI (« 45 à 60 minutes »). */
  duration?: string;
  paras?: string[];
  highlight?: string; // phrase mise en évidence
  list?: { intro?: string; items: string[] };
  after?: string[]; // paragraphes après la liste
  subs?: ContentBlock[];
  cta?: { label: string; to: string };
  /** Texte riche (cours EMI) : paragraphes, intertitres, images, tableaux, graphiques, vidéos. Affiché à la place de paras. */
  html?: string;
  /** Texte riche affiché après la liste. */
  afterHtml?: string;
};

/**
 * Identifiant d'ancre lisible à partir d'un titre (« Quels sont vos droits ? » → « quels-sont-vos-droits »).
 * Les lettres non latines (arabe) sont conservées, pour que chaque titre garde une ancre distincte.
 */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

function Block({ block, level = 2 }: { block: ContentBlock; level?: 2 | 3 }) {
  const Heading = level === 2 ? "h2" : "h3";
  const id = slugify(block.title);

  return (
    <section
      id={level === 2 ? id : undefined}
      data-toc={level === 2 ? "true" : undefined}
      className={level === 2 ? "scroll-mt-28" : "mt-6"}
    >
      <Heading
        className={
          level === 2 ? "font-display text-2xl font-bold tracking-tight text-gray-900" : "font-display text-lg font-semibold text-gray-900"
        }
      >
        {block.title}
      </Heading>
      {level === 2 && <span aria-hidden="true" className="mt-2 block h-0.5 w-12 bg-brand-red" />}

      {block.paras?.map((text) => (
        <p key={text} className="mt-4 text-base leading-8 text-gray-600">
          {text}
        </p>
      ))}

      {block.highlight && (
        <p className="mt-4 rounded-xl border-l-4 border-brand-red bg-brand-light px-5 py-4 text-base font-semibold leading-7 text-gray-900">
          {block.highlight}
        </p>
      )}

      {block.list && (
        <div className="mt-4">
          {block.list.intro && <p className="text-base leading-8 text-gray-600">{block.list.intro}</p>}
          <ul className="mt-3 space-y-2">
            {block.list.items.map((item) => (
              <li key={item} className="flex gap-3 text-base leading-7 text-gray-600">
                <span aria-hidden="true" className="mt-3 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-red" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {block.after?.map((text) => (
        <p key={text} className="mt-4 text-base leading-8 text-gray-600">
          {text}
        </p>
      ))}

      {block.subs?.map((sub) => (
        <Block key={sub.title} block={sub} level={3} />
      ))}

      {block.cta && (
        <Link
          to={block.cta.to}
          className="group mt-5 inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
        >
          {block.cta.label}
          <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      )}
    </section>
  );
}

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <>
      {blocks.map((block) => (
        <Reveal key={block.title} className="pt-10 first:pt-0">
          <Block block={block} />
        </Reveal>
      ))}
    </>
  );
}

/* Sommaire construit à partir des blocs affichés (sections marquées data-toc). */
/* Sommaire reconstruit à chaque changement de page ou de langue (le titre change alors). */
function useTableOfContents(resetKey: string): { id: string; label: string }[] {
  const { pathname } = useLocation();
  const [items, setItems] = useState<{ id: string; label: string }[]>([]);

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-toc]"));
    setItems(sections.map((section) => ({ id: section.id, label: section.querySelector("h2")?.textContent ?? "" })));
  }, [pathname, resetKey]);

  return items;
}

/**
 * Gabarit des pages de texte : même cadre que les rubriques du site
 * (carte blanche sur fond gris, bandeau titre), avec un sommaire qui suit la lecture.
 */
export default function ContentPageLayout({
  title,
  subtitle,
  intro,
  children,
  section = "howWeWork",
  related = "work",
  image,
  imagePosition = "center",
}: {
  title: string;
  subtitle?: string;
  intro?: string[];
  children: ReactNode;
  /** Rubrique affichée dans le fil d'Ariane et le bandeau. */
  section?: keyof PortalCommon["sections"];
  /** Liste de liens « Voir aussi ». */
  related?: keyof PortalCommon["related"];
  /** Photo du bandeau titre : bandeau sombre plein cadre, titre en blanc. Sans photo, bandeau clair. */
  image?: string;
  /** Cadrage de la photo (CSS object-position), par défaut « center ». */
  imagePosition?: string;
}) {
  const { pathname } = useLocation();
  const common = usePortalCommon();
  const toc = useTableOfContents(title);
  const active = useActiveSection(title);
  const sectionLabel = common.sections[section];
  const others = common.related[related].filter((item) => item.to !== pathname);
  usePageTitle(title);

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-5 py-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-[100rem] rounded-xl bg-white p-5 shadow-xl sm:p-8 lg:p-12">

          {image ? (
            /* Bandeau titre avec photo : image plein cadre, voile sombre côté texte, titre en blanc */
            <header className="relative isolate overflow-hidden rounded-xl bg-gray-900 px-6 py-16 sm:px-12 sm:py-24 lg:px-16 lg:py-28">
              <img
                src={image}
                alt=""
                aria-hidden="true"
                className="pt-zoom-out absolute inset-0 -z-20 h-full w-full object-cover"
                style={{ objectPosition: imagePosition }}
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-gradient-to-r from-gray-900/95 via-gray-900/75 to-gray-900/25 rtl:bg-gradient-to-l"
              />
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-2/5 bg-gradient-to-t from-gray-900/70 to-transparent" />
              <span
                aria-hidden="true"
                className="pt-float-slow absolute -end-16 -top-16 -z-10 h-56 w-56 rounded-full border-[1.5rem] border-white/10"
              />
              <span aria-hidden="true" className="absolute -bottom-20 end-1/4 -z-10 hidden h-40 w-40 rounded-full border-[1.25rem] border-brand-red/40 sm:block" />

              <div className="relative max-w-2xl text-start">
                <span className="pt-rise inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-white ring-1 ring-white/25 backdrop-blur-sm">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-brand-red" />
                  {sectionLabel}
                </span>
                <h1
                  className="pt-rise mt-5 font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl lg:text-6xl"
                  style={{ animationDelay: ".1s" }}
                >
                  {title}
                </h1>
                <span aria-hidden="true" className="pt-rise mt-6 block h-1 w-16 rounded-full bg-brand-red" style={{ animationDelay: ".2s" }} />
                {subtitle && (
                  <p className="pt-rise mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg" style={{ animationDelay: ".25s" }}>
                    {subtitle}
                  </p>
                )}
              </div>
            </header>
          ) : (
            /* Bandeau titre clair (identique aux rubriques À propos et Comment nous travaillons) */
            <header className="relative overflow-hidden rounded-xl bg-brand-light px-6 py-12 text-center sm:py-16">
              <span
                aria-hidden="true"
                className="pt-float-slow absolute -left-10 -top-10 h-40 w-40 rounded-full border-[1.125rem] border-white/70"
              />
              <span aria-hidden="true" className="pt-float absolute -bottom-12 right-8 h-44 w-44 rounded-full bg-white/60" />
              <span className="pt-rise relative inline-flex rounded-full bg-white px-4 py-1 text-xs font-semibold text-brand-red shadow-sm">
                {sectionLabel}
              </span>
              <h1 className="pt-rise relative mx-auto mt-4 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
                {title}
              </h1>
              {subtitle && (
                <p className="pt-rise relative mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600" style={{ animationDelay: ".15s" }}>
                  {subtitle}
                </p>
              )}
            </header>
          )}

          <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_18rem]">
            <article className="max-w-3xl">
              {intro?.map((text) => (
                <p key={text} className="mb-6 text-lg leading-8 text-gray-700">
                  {text}
                </p>
              ))}
              {children}
            </article>

            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" aria-label={common.pageNavigation}>
              {toc.length > 1 && (
                <nav aria-label={common.onThisPage} className="rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200">
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{common.onThisPage}</p>
                  <ul className="mt-3 space-y-1">
                    {toc.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={(event) => {
                            // Défilement doux sans modifier l'adresse (le routeur gère déjà le hash).
                            event.preventDefault();
                            document.getElementById(item.id)?.scrollIntoView({ behavior: "smooth", block: "start" });
                          }}
                          aria-current={active === item.id ? "location" : undefined}
                          className={`block rounded-lg px-3 py-2 text-sm transition-colors ${
                            active === item.id
                              ? "bg-white font-semibold text-brand-red shadow-sm"
                              : "text-gray-600 hover:bg-white hover:text-gray-900"
                          }`}
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              {others.length > 0 && (
                <nav aria-label={common.seeAlso} className="rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200">
                  <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{common.seeAlso}</p>
                  <ul className="mt-3 space-y-1">
                    {others.map((item) => (
                      <li key={item.to}>
                        <Link
                          to={item.to}
                          className="group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-gray-700 transition-colors hover:bg-white hover:text-brand-red"
                        >
                          {item.label}
                          <ArrowRightIcon className="h-4 w-4 text-gray-300 transition duration-300 group-hover:translate-x-1 group-hover:text-brand-red" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
            </aside>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
