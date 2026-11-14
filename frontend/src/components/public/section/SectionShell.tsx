import type { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "../../../constants/editorial";
import { usePortalCommon } from "../../../content/public/common";
import PublicLayout from "../PublicLayout";
import { Reveal } from "../motion";
import { ArrowUpRightIcon } from "../ui";
import usePageTitle from "../usePageTitle";

export type SectionPage = { label: string; to: string; text: string };

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <Reveal>
      <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">{title}</h2>
      <span aria-hidden="true" className="mt-2 block h-0.5 w-14 bg-brand-red" />
      {subtitle && <p className="mt-3 max-w-2xl text-sm leading-6 text-gray-600">{subtitle}</p>}
    </Reveal>
  );
}

/**
 * Cadre commun des rubriques du site (À propos, Comment nous travaillons) :
 * fil d'Ariane, bandeau titre, navigation de la rubrique, contenu, puis tuiles vers les autres pages.
 */
export default function SectionShell({
  eyebrow,
  parent,
  pages,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  parent: { label: string; to: string };
  pages: SectionPage[];
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  const { pathname } = useLocation();
  const common = usePortalCommon();
  const others = pages.filter((page) => page.to !== pathname);
  usePageTitle(title);

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-4 py-6 sm:px-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-7xl rounded-[2rem] bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          <nav aria-label={common.breadcrumb} className="mb-5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">
              {common.home}
            </Link>
            <span aria-hidden="true">/</span>
            <Link to={parent.to} className="hover:text-brand-red">
              {parent.label}
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-gray-800">{title}</span>
          </nav>

          {/* Bandeau titre */}
          <header className="relative overflow-hidden rounded-3xl bg-brand-light px-6 py-12 text-center sm:py-16">
            <span
              aria-hidden="true"
              className="pt-float-slow absolute -left-10 -top-10 h-40 w-40 rounded-full border-[1.125rem] border-white/70"
            />
            <span aria-hidden="true" className="pt-float absolute -bottom-12 right-8 h-44 w-44 rounded-full bg-white/60" />
            <span className="pt-rise relative inline-flex rounded-full bg-white px-4 py-1 text-xs font-semibold text-brand-red shadow-sm">
              {eyebrow}
            </span>
            <h1 className="pt-rise relative mx-auto mt-4 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
              {title}
            </h1>
            <p className="pt-rise relative mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600" style={{ animationDelay: ".15s" }}>
              {subtitle}
            </p>
          </header>

          {/* Navigation de la rubrique */}
          <nav
            aria-label={common.sectionPages(eyebrow)}
            className="mt-6 flex gap-2 overflow-x-auto pb-1 lg:flex-wrap lg:justify-center lg:overflow-visible"
          >
            {pages.map((page) => {
              const active = page.to === pathname;
              return (
                <Link
                  key={page.to}
                  to={page.to}
                  aria-current={active ? "page" : undefined}
                  className={`whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold transition duration-300 ${
                    active ? "bg-gray-900 text-white shadow-lg" : "bg-gray-100 text-gray-700 hover:-translate-y-0.5 hover:bg-gray-200"
                  }`}
                >
                  {page.label}
                </Link>
              );
            })}
          </nav>

          <div className="mt-12 space-y-16">{children}</div>

          {/* Explorer les autres pages */}
          <section className="mt-16 border-t border-gray-200 pt-10" aria-label={common.exploreAlso}>
            <SectionTitle title={common.exploreAlso} />
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.slice(0, 4).map((page, index) => (
                <Reveal as="li" key={page.to} delay={index * 80}>
                  <Link
                    to={page.to}
                    className="group relative flex h-full min-h-[9rem] flex-col justify-between overflow-hidden rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 origin-bottom scale-y-0 bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-y-100"
                    />
                    <span className="relative">
                      <span className="block font-display text-base font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                        {page.label}
                      </span>
                      <span className="mt-1 block text-xs leading-5 text-gray-600 transition-colors duration-500 group-hover:text-white/85">
                        {page.text}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="relative mt-4 flex h-8 w-8 items-center justify-center rounded-full bg-brand-red text-white transition duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-brand-red"
                    >
                      <ArrowUpRightIcon />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </section>
        </div>
      </main>
    </PublicLayout>
  );
}
