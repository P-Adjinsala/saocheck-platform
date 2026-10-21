import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import type { ContentBlock } from "../../components/public/ContentPageLayout";
import SocialIcon from "../../components/ui/SocialIcon";
import { LOGO_URL } from "../../constants/brand";
import { ROUTES } from "../../constants/editorial";
import { activeSocials } from "../../data/contactInfo";
import {
  getResourceBySlug,
  mediaResources,
  readingMinutes,
  resourcePath,
  type MediaCategory,
} from "../../data/mediaResources";

// Visuels : dégradés aux couleurs du design system selon la rubrique.
const tone: Record<MediaCategory, string> = {
  Comprendre: "from-brand-red to-red-900",
  Vérifier: "from-gray-700 to-gray-900",
  "Se protéger": "from-red-800 to-gray-900",
};

const stripNumber = (title: string) => title.replace(/^\d+\.\s*/, "");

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
  const own =
    (block.paras?.length ?? 0) +
    (block.highlight ? 1 : 0) +
    (block.list?.items.length ?? 0) +
    (block.after?.length ?? 0);
  return own + (block.subs ?? []).reduce((sum, sub) => sum + blockPoints(sub), 0);
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className={`h-5 w-5 shrink-0 text-gray-500 transition-transform duration-300 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
        <p key={text} className="mt-3 text-[15px] leading-7 text-gray-700 first:mt-0">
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
          {block.list.intro && <p className="text-[15px] leading-7 text-gray-700">{block.list.intro}</p>}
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
        <p key={text} className="mt-4 text-[15px] leading-7 text-gray-700">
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
  const [open, setOpen] = useState(true);
  const minutes = Math.max(1, Math.round(blockWords(block) / 200));
  const points = blockPoints(block);
  const id = `partie-${index + 1}`;

  return (
    <section id={id} className="scroll-mt-28 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-300 hover:shadow-lg sm:p-6">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={`${id}-contenu`}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-start justify-between gap-4 text-left"
      >
        <span>
          <span className="block font-display text-xl font-bold leading-7 text-brand-red">
            Partie {index + 1} : {stripNumber(block.title)}
          </span>
          <span className="mt-2 block text-[11px] font-semibold uppercase tracking-wider text-gray-500">
            {points} point{points > 1 ? "s" : ""} · {minutes} min
          </span>
        </span>
        <Chevron open={open} />
      </button>

      {open && (
        <div id={`${id}-contenu`} className="mt-5">
          <BlockBody block={block} />
          {block.cta && (
            <Link
              to={block.cta.to}
              className="mt-5 inline-flex rounded-full bg-brand-red px-6 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              {block.cta.label}
            </Link>
          )}
        </div>
      )}
    </section>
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
  const resource = getResourceBySlug(slug);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    if (resource) document.title = `${resource.title} | SaoCheck`;
  }, [resource]);

  if (!resource) {
    return (
      <PublicLayout>
        <main className="min-h-[60vh] bg-gray-100 px-4 py-24 text-center">
          <h1 className="font-display text-3xl font-bold text-gray-900">Guide introuvable</h1>
          <p className="mt-3 text-gray-600">Ce guide n'existe pas ou n'est plus disponible.</p>
          <Link
            to={ROUTES.education}
            className="mt-7 inline-flex rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white hover:opacity-90"
          >
            Retour aux ressources
          </Link>
        </main>
      </PublicLayout>
    );
  }

  const minutes = readingMinutes(resource);
  const index = mediaResources.findIndex((item) => item.slug === resource.slug);
  const previous = mediaResources[(index - 1 + mediaResources.length) % mediaResources.length];
  const next = mediaResources[(index + 1) % mediaResources.length];
  const others = mediaResources.filter((item) => item.slug !== resource.slug).slice(0, 5);

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-4 py-6 sm:px-6 sm:py-10 lg:px-[1cm]">
        <div className="mx-auto w-full max-w-7xl rounded-[2rem] bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          <nav aria-label="Fil d'Ariane" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">Accueil</Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.education} className="hover:text-brand-red">Éducation aux médias</Link>
          </nav>

          {/* Bandeau titre */}
          <header className="relative overflow-hidden rounded-3xl bg-brand-light px-6 py-12 text-center sm:py-16">
            <span aria-hidden="true" className="absolute -left-10 -top-10 h-40 w-40 rounded-full border-[18px] border-white/70" />
            <span aria-hidden="true" className="absolute -bottom-12 right-8 h-44 w-44 rounded-full bg-white/60" />
            <p className="relative inline-flex rounded-full bg-white px-4 py-1 text-xs font-semibold text-brand-red shadow-sm">
              {resource.category}
            </p>
            <h1 className="relative mx-auto mt-4 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-5xl">
              {resource.title}
            </h1>
            <p className="relative mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
              {resource.description}
            </p>
          </header>

          <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_21rem] lg:gap-12">
            {/* Contenu du guide */}
            <div className="min-w-0">
              {/* Visuel */}
              <div
                aria-hidden="true"
                className={`relative flex aspect-[16/7] items-center justify-center overflow-hidden rounded-3xl bg-gradient-to-br ${tone[resource.category]} shadow-lg`}
              >
                <span className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/10" />
                <span className="absolute -bottom-16 left-10 h-48 w-48 rounded-full border-[22px] border-white/15" />
                <span className="material-symbols-outlined relative text-white" style={{ fontSize: "110px" }}>
                  {resource.icon}
                </span>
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
              <h2 className="mt-9 font-display text-xl font-bold text-gray-900">
                Ce que vous allez apprendre
              </h2>
              <ul className="mt-4 grid gap-x-8 gap-y-2.5 text-[15px] text-gray-700 sm:grid-cols-2">
                {resource.blocks.map((block) => (
                  <li key={block.title} className="flex items-start gap-3">
                    <svg viewBox="0 0 24 24" className="mt-1 h-4 w-4 shrink-0 text-brand-red" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m5 12 4 4L19 7" />
                    </svg>
                    {stripNumber(block.title)}
                  </li>
                ))}
              </ul>

              {/* Contenu du guide */}
              <h2 className="mt-12 font-display text-xl font-bold text-gray-900">
                Contenu du guide
              </h2>
              <div className="mt-5 space-y-5">
                {resource.blocks.map((block, blockIndex) => (
                  <Chapter key={block.title} block={block} index={blockIndex} />
                ))}
              </div>

              {/* Guide précédent et suivant */}
              <nav aria-label="Autres guides" className="mt-12 grid gap-4 sm:grid-cols-2">
                {[
                  { guide: previous, label: "Guide précédent" },
                  { guide: next, label: "Guide suivant" },
                ].map(({ guide, label }) => (
                  <Link
                    key={label}
                    to={resourcePath(guide.slug)}
                    className="group rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
                  >
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">{label}</span>
                    <span className="mt-2 block font-display text-lg font-bold leading-6 text-gray-900 group-hover:text-brand-red">
                      {guide.title}
                    </span>
                    <span className="mt-1 block text-xs text-gray-500">
                      {guide.category} · {readingMinutes(guide)} min
                    </span>
                  </Link>
                ))}
              </nav>
            </div>

            {/* Colonne latérale */}
            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" aria-label="Informations sur le guide">
              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-xl font-bold text-gray-900">Ce guide comprend :</h2>
                <dl className="mt-3">
                  <SideRow label="Rubrique" value={resource.category} />
                  <SideRow label="Parties" value={resource.blocks.length} />
                  <SideRow label="Lecture" value={`${minutes} min`} />
                  <SideRow label="Format" value="Guide pratique" />
                  <SideRow label="Langue" value="Français" />
                </dl>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-brand-light p-2">
                    <img src={LOGO_URL} alt="SaoCheck" className="h-full w-full object-contain" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-bold leading-6 text-gray-900">Équipe SaoCheck</p>
                    <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                      Éducation aux médias
                    </p>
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
                          aria-label={`SaoCheck sur ${social.label}`}
                          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 transition hover:bg-brand-red hover:text-white"
                        >
                          <SocialIcon platform={social.platform} className="h-4 w-4" />
                        </a>
                      </li>
                    ))}
                  </ul>
                )}
                <Link to={ROUTES.equipe} className="mt-4 inline-block text-sm font-semibold text-brand-red hover:underline">
                  Voir l'équipe éditoriale
                </Link>
              </div>

              <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
                <h2 className="font-display text-lg font-bold text-gray-900">Autres guides</h2>
                <ul className="mt-3 divide-y divide-gray-100">
                  {others.map((item) => (
                    <li key={item.slug}>
                      <Link to={resourcePath(item.slug)} className="group block py-3">
                        <span className="block text-sm font-semibold leading-5 text-gray-900 transition-colors group-hover:text-brand-red">
                          {item.title}
                        </span>
                        <span className="mt-1 block text-[11px] text-gray-500">
                          {item.category} · {readingMinutes(item)} min
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link to={ROUTES.education} className="mt-2 inline-block text-sm font-semibold text-brand-red hover:underline">
                  Toutes les ressources
                </Link>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-red-900 p-6 text-white shadow-md">
                <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
                <p className="relative font-display text-lg font-semibold leading-6">
                  Un doute sur une information ?
                </p>
                <p className="relative mt-2 text-sm leading-6 text-white/80">
                  Transmettez-la à l'équipe SaoCheck. La soumission ne garantit
                  pas qu'elle fera l'objet d'une vérification.
                </p>
                <Link
                  to={ROUTES.soumettre}
                  className="relative mt-4 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-brand-red transition hover:opacity-90"
                >
                  Soumettre une information
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
