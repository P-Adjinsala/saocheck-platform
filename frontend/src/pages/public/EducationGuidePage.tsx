import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { MEDIA_TONE } from "../../components/public/mediaTone";
import { Reveal } from "../../components/public/motion";
import NotFoundState from "../../components/public/NotFoundState";
import PublicLayout from "../../components/public/PublicLayout";
import ReadingProgress from "../../components/public/ReadingProgress";
import SubmitPromoCard from "../../components/public/SubmitPromoCard";
import usePageTitle from "../../components/public/usePageTitle";
import type { ContentBlock } from "../../components/public/ContentPageLayout";
import { stripNumber } from "../../components/public/section/BlockBody";
import SocialIcon from "../../components/ui/SocialIcon";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";
import { activeSocials } from "../../data/contactInfo";
import { usePortalCommon } from "../../content/public/common";
import { educationContent } from "../../content/public/education";
import { MEDIA_CATEGORY_LABELS, readingMinutes, resourcePath, useMediaResources, usePublishedGuide } from "../../data/mediaResources";
import { useLocalized } from "../../i18n/localized";
import PortalIcon from "../../components/ui/PortalIcon";

function blockWords(block: ContentBlock): number {
  const texts = [
    block.title,
    ...(block.paras ?? []),
    block.highlight ?? "",
    ...(block.after ?? []),
    block.list?.intro ?? "",
    ...(block.list?.items ?? []),
  ];
  const own = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return own + (block.subs ?? []).reduce((sum, sub) => sum + blockWords(sub), 0);
}

function blockPoints(block: ContentBlock): number {
  const own = (block.paras?.length ?? 0) + (block.highlight ? 1 : 0) + (block.list?.items.length ?? 0) + (block.after?.length ?? 0);
  return own + (block.subs ?? []).reduce((sum, sub) => sum + blockPoints(sub), 0);
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`h-5 w-5 shrink-0 text-gray-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

/* Contenu d'une partie : paragraphes, mise en évidence, liste en lignes grises, sous-parties */
function BlockBody({ block, nested = false }: { block: ContentBlock; nested?: boolean }) {
  return (
    <div className={nested ? "mt-5" : ""}>
      {nested && <p className="font-display text-base font-bold text-gray-900">{block.title}</p>}

      {block.paras?.map((text) => (
        <p key={text} className="mt-3 text-[0.9375rem] leading-7 text-gray-700 first:mt-0">
          {text}
        </p>
      ))}

      {block.highlight && (
        <p className="mt-4 rounded-xl bg-brand-light px-5 py-4 text-sm font-semibold leading-6 text-gray-900 ring-1 ring-brand-red/15">
          {block.highlight}
        </p>
      )}

      {block.list && (
        <div className="mt-4">
          {block.list.intro && <p className="text-[0.9375rem] leading-7 text-gray-700">{block.list.intro}</p>}
          <ul className="mt-3 space-y-2">
            {block.list.items.map((item) => (
              <li
                key={item}
                className="rounded-xl bg-gray-50 px-4 py-3 text-sm leading-6 text-gray-700 transition duration-200 hover:bg-white hover:text-gray-900 hover:shadow-md"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {block.after?.map((text) => (
        <p key={text} className="mt-4 text-[0.9375rem] leading-7 text-gray-700">
          {text}
        </p>
      ))}

      {block.subs?.map((sub) => (
        <BlockBody key={sub.title} block={sub} nested />
      ))}
    </div>
  );
}

/* Carte de partie, repliable */
function Chapter({ block, index }: { block: ContentBlock; index: number }) {
  const { guide } = useLocalized(educationContent);
  const [open, setOpen] = useState(true);
  const minutes = Math.max(1, Math.round(blockWords(block) / 200));
  const points = blockPoints(block);
  const id = `partie-${index + 1}`;

  return (
    <Reveal as="section" id={id} className="scroll-mt-28 rounded-lg border border-gray-200 bg-white p-5 shadow-sm hover:shadow-lg sm:p-6">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-contenu`}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-start justify-between gap-4 text-left"
      >
        <span>
          <span className="block font-display text-xl font-bold leading-7 text-brand-red">
            {guide.chapterTitle(index + 1, stripNumber(block.title))}
          </span>
          <span className="mt-2 block text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-500">
            {guide.points(points)} · {minutes} min
          </span>
        </span>
        <Chevron open={open} />
      </button>

      {/* Ouverture animée ; une partie fermée sort de la navigation au clavier */}
      <div
        id={`${id}-contenu`}
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className={`pt-5 ${open ? "" : "invisible"}`}>
            <BlockBody block={block} />
            {block.cta && (
              <Link
                to={block.cta.to}
                className="mt-5 inline-flex rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                {block.cta.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

function SideRow({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-gray-100 py-3 text-sm last:border-b-0">
      <dt className="text-gray-500">{label}</dt>
      <dd className="text-right font-medium text-gray-900">{value}</dd>
    </div>
  );
}

export default function EducationGuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const c = useLocalized(educationContent);
  const { guide } = c;
  const common = usePortalCommon();
  const categoryLabels = useLocalized(MEDIA_CATEGORY_LABELS);
  const mediaResources = useMediaResources();
  const own = mediaResources.find((item) => item.slug === slug && item.blocks.length > 0);
  // Guide publié depuis le tableau de bord : son contenu complet est lu dans l'API.
  const published = usePublishedGuide(own ? null : (slug ?? null));
  const resource = own ?? published.resource;

  // Le retour en haut de page à chaque navigation est géré par PublicLayout.
  usePageTitle(resource?.title);

  if (!resource && published.loading) {
    return (
      <PublicLayout>
        <main className="min-h-[60vh] bg-gray-100" aria-busy="true" />
      </PublicLayout>
    );
  }

  if (!resource) {
    return <NotFoundState title={guide.notFoundTitle} text={guide.notFoundText} backTo={ROUTES.education} backLabel={guide.backLabel} />;
  }

  const minutes = readingMinutes(resource);
  const index = Math.max(0, mediaResources.findIndex((item) => item.slug === resource.slug));
  const previous = mediaResources[(index - 1 + mediaResources.length) % mediaResources.length];
  const next = mediaResources[(index + 1) % mediaResources.length];
  const others = mediaResources.filter((item) => item.slug !== resource.slug).slice(0, 5);

  return (
    <PublicLayout>
      <ReadingProgress />
      <main className="bg-gray-100 px-5 py-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-[100rem] rounded-xl bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          <nav aria-label={common.breadcrumb} className="mb-5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">
              {common.home}
            </Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.education} className="hover:text-brand-red">
              {c.title}
            </Link>
          </nav>

          {/* Bandeau titre */}
          <header className="relative overflow-hidden rounded-xl bg-brand-light px-6 py-12 text-center sm:py-16">
            <span
              aria-hidden="true"
              className="pt-float-slow absolute -left-10 -top-10 h-40 w-40 rounded-full border-[1.125rem] border-white/70"
            />
            <span aria-hidden="true" className="pt-float absolute -bottom-12 right-8 h-44 w-44 rounded-full bg-white/60" />
            <p className="pt-rise relative inline-flex rounded-full bg-white px-4 py-1 text-xs font-semibold text-brand-red shadow-sm">
              {categoryLabels[resource.category]}
            </p>
            <h1 className="pt-rise relative mx-auto mt-4 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
              {resource.title}
            </h1>
            <p className="relative mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">{resource.description}</p>
          </header>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_21rem] lg:gap-12">
            {/* Contenu du guide */}
            <div className="min-w-0">
              {/* Visuel */}
              <div
                aria-hidden="true"
                className={`relative flex aspect-[16/7] items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br ${MEDIA_TONE[resource.category]} shadow-lg`}
              >
                <span className="pt-float absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10" />
                <span className="pt-float-slow absolute -bottom-16 left-10 h-48 w-48 rounded-full border-[1.375rem] border-white/15" />
                <PortalIcon name={resource.icon} className="pt-pop relative text-[6.875rem] text-white" />
              </div>

              {/* Introduction */}
              <div className="mt-8">
                {resource.intro.map((text) => (
                  <p key={text} className="text-base leading-8 text-gray-700">
                    {text}
                  </p>
                ))}
              </div>

              {/* Ce que vous allez apprendre */}
              <h2 className="mt-9 font-display text-xl font-bold text-gray-900">{guide.learnTitle}</h2>
              <ul className="mt-4 grid gap-x-8 gap-y-2.5 text-[0.9375rem] text-gray-700 sm:grid-cols-2">
                {resource.blocks.map((block, blockIndex) => (
                  <li key={block.title}>
                    <a href={`#partie-${blockIndex + 1}`} className="group flex items-start gap-3 transition-colors hover:text-brand-red">
                      <svg
                        viewBox="0 0 24 24"
                        className="mt-1 h-4 w-4 shrink-0 text-brand-red"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="m5 12 4 4L19 7" />
                      </svg>
                      <span className="group-hover:underline">{stripNumber(block.title)}</span>
                    </a>
                  </li>
                ))}
              </ul>

              {/* Contenu du guide */}
              <h2 className="mt-12 font-display text-xl font-bold text-gray-900">{guide.contentTitle}</h2>
              <div className="mt-5 space-y-5">
                {resource.blocks.map((block, blockIndex) => (
                  <Chapter key={block.title} block={block} index={blockIndex} />
                ))}
              </div>

              {/* Guide précédent et suivant */}
              <nav aria-label={guide.otherGuides} className="mt-12 grid gap-4 sm:grid-cols-2">
                {[
                  { item: previous, label: c.previous },
                  { item: next, label: c.next },
                ].map(({ item, label }) => (
                  <Link
                    key={label}
                    to={resourcePath(item.slug)}
                    className="group rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
                  >
                    <span className="text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-500">{label}</span>
                    <span className="mt-2 block font-display text-lg font-bold leading-6 text-gray-900 group-hover:text-brand-red">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {categoryLabels[item.category]} · {c.shortTime(readingMinutes(item))}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Colonne latérale */}
            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" aria-label={guide.infoLabel}>
              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-xl font-bold text-gray-900">{guide.includes}</h2>
                <dl className="mt-3">
                  <SideRow label={guide.rows.category} value={categoryLabels[resource.category]} />
                  <SideRow label={guide.rows.parts} value={resource.blocks.length} />
                  <SideRow label={guide.rows.reading} value={c.shortTime(minutes)} />
                  <SideRow label={guide.rows.format} value={c.practicalGuide} />
                  <SideRow label={guide.rows.language} value={guide.languageName} />
                </dl>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-light p-2">
                    <img src={LOGO_URL} alt="SaoCheck" className="h-full w-full object-contain" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold leading-6 text-gray-900">{guide.team}</p>
                    <p className="mt-0.5 text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-500">{guide.teamRole}</p>
                  </div>
                </div>
                {activeSocials.length > 0 && (
                  <ul className="mt-4 flex gap-2">
                    {activeSocials.slice(0, 4).map((social) => (
                      <li key={social.platform}>
                        <a
                          href={social.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={guide.socialLabel(social.label)}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 transition hover:bg-brand-red hover:text-white"
                        >
                          <SocialIcon platform={social.platform} className="h-4 w-4" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <Link to={ROUTES.equipe} className="mt-4 inline-block text-sm font-semibold text-brand-red hover:underline">
                  {guide.seeTeam}
                </Link>
              </div>

              <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-gray-900">{guide.otherGuides}</h2>
                <ul className="mt-3 divide-y divide-gray-100">
                  {others.map((item) => (
                    <li key={item.slug}>
                      <Link to={resourcePath(item.slug)} className="group block py-3">
                        <span className="block text-sm font-semibold leading-5 text-gray-900 transition-colors group-hover:text-brand-red">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-[0.6875rem] text-gray-500">
                          {categoryLabels[item.category]} · {c.shortTime(readingMinutes(item))}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link to={ROUTES.education} className="mt-2 inline-block text-sm font-semibold text-brand-red hover:underline">
                  {guide.allResources}
                </Link>
              </div>

              <SubmitPromoCard />
            </aside>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
