import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import DownloadList from "../../components/public/DownloadList";
import { MEDIA_TONE } from "../../components/public/mediaTone";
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
import { useCourseProgress } from "../../data/courseProgress";
import { educationContent } from "../../content/public/education";
import RichText from "../../components/public/RichText";
import CourseVisual from "../../components/public/CourseVisual";
import CourseQuiz from "../../components/public/course/CourseQuiz";
import {
  MEDIA_CATEGORY_LABELS,
  blockTexts,
  readingMinutes,
  resourcePath,
  useMediaResources,
  moduleCount,
  useCourse,
  type MediaResource,
} from "../../data/mediaResources";
import { useLocalized } from "../../i18n/localized";
import PortalIcon from "../../components/ui/PortalIcon";

/*
 * Page d'un cours de l'espace EMI, présentée comme les cours en ligne de l'IFEF (Moodle) :
 * bandeau du cours, sommaire latéral avec la progression, section « Présentation », puis un module
 * par partie du guide, repliable, avec le bouton « Marquer comme terminé ».
 */

function blockWords(block: ContentBlock): number {
  const texts = [...blockTexts(block), block.list?.intro ?? "", ...(block.list?.items ?? [])];
  const own = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return own + (block.subs ?? []).reduce((sum, sub) => sum + blockWords(sub), 0);
}

/** Ce que contient la leçon : images, tableaux, graphiques et vidéos, affichés sous le titre du module. */
function blockMedia(block: ContentBlock) {
  const html = `${block.html ?? ""}${block.afterHtml ?? ""}`;
  const count = (pattern: RegExp) => (html.match(pattern) ?? []).length;
  const charts = count(/class="is-chart/g);
  return {
    video: count(/class="is-video/g),
    chart: charts,
    table: count(/<table/g) - charts,
    image: count(/<img/g),
  };
}

const moduleId = (index: number) => `module-${index + 1}`;
const MEDIA_KINDS = ["video", "chart", "table", "image"] as const;
const MEDIA_ICONS: Record<(typeof MEDIA_KINDS)[number], string> = {
  video: "fa-circle-play",
  chart: "fa-chart-column",
  table: "fa-table",
  image: "fa-image",
};
const OVERVIEW_ID = "presentation";
const EVALUATION_ID = "evaluation";
const CONCLUSION_ID = "conclusion";
const TRAINER_ID = "formateurs";

/** Sections du parcours qui suivent les modules (évaluation, conclusion, guide du formateur), si le cours en a. */
function extraSections(resource: MediaResource): string[] {
  const course = resource.course;
  if (!course) return [];
  return [
    ...((course.quiz?.length ?? 0) > 0 || course.practical ? [EVALUATION_ID] : []),
    ...(course.conclusion ? [CONCLUSION_ID] : []),
    ...(course.trainerGuide ? [TRAINER_ID] : []),
  ];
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

function Check({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12 4 4L19 7" />
    </svg>
  );
}

/** Pastille d'un module : numéro, ou coche quand il est terminé. */
function ModuleBadge({ index, done, size = "md" }: { index: number; done: boolean; size?: "sm" | "md" }) {
  const box = size === "sm" ? "h-6 w-6 text-[0.6875rem]" : "h-10 w-10 text-sm";
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-bold transition duration-300 ${box} ${
        done ? "bg-gray-900 text-white" : "bg-white text-gray-700 ring-2 ring-gray-200"
      }`}
    >
      {done ? <Check className={size === "sm" ? "h-3 w-3" : "h-4 w-4"} /> : index + 1}
    </span>
  );
}

function ProgressBar({ percent, dark = false }: { percent: number; dark?: boolean }) {
  return (
    <span aria-hidden="true" className={`block h-1.5 overflow-hidden rounded-full ${dark ? "bg-white/20" : "bg-gray-200"}`}>
      <span
        className={`block h-full rounded-full transition-[width] duration-500 ${dark ? "bg-white" : "bg-brand-red"}`}
        style={{ width: `${percent}%` }}
      />
    </span>
  );
}

/* Encadré « À retenir » d'un module de parcours */
function KeyPoint({ text }: { text: string }) {
  const { parcours } = useLocalized(educationContent);
  return (
    <div className="mt-8 flex gap-4 rounded-xl bg-gray-900 p-5 text-white">
      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-red">
        <i className="fa-solid fa-lightbulb" />
      </span>
      <div>
        <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-white/70">{parcours.keyPoint}</p>
        <p className="mt-1 text-[0.9375rem] font-semibold leading-6">{text}</p>
      </div>
    </div>
  );
}

/*
 * Contenu d'un module : paragraphes, mise en évidence, liste en lignes grises, sous-parties.
 * Dans un parcours, les sous-parties sont les leçons, numérotées (1.1, 1.2…), et la mise en évidence
 * du module devient l'encadré « À retenir », placé après les leçons.
 */
function BlockBody({ block, nested = false, moduleNumber, label }: { block: ContentBlock; nested?: boolean; moduleNumber?: number; label?: string }) {
  const lessonsFirst = !nested && Boolean(block.subs?.length);
  return (
    <div className={nested ? (label ? "mt-8 border-t border-gray-100 pt-6" : "mt-5") : ""}>
      {nested &&
        (label ? (
          <h4 className="mb-3 flex items-baseline gap-3 font-display text-lg font-bold leading-7 text-gray-900">
            <span className="shrink-0 text-brand-red">{label}</span>
            {block.title}
          </h4>
        ) : (
          <p className="font-display text-base font-bold text-gray-900">{block.title}</p>
        ))}

      {block.html !== undefined ? (
        <RichText html={block.html} className="text-[0.9375rem] leading-7 text-gray-700 sm:text-justify sm:hyphens-auto" />
      ) : block.paras?.map((text) => (
        <p key={text} className="mt-3 text-[0.9375rem] leading-7 text-gray-700 first:mt-0">
          {text}
        </p>
      ))}

      {block.highlight && !lessonsFirst && (
        <p className="mt-4 border-s-4 border-brand-red bg-gray-50 px-5 py-4 text-sm font-semibold leading-6 text-gray-900">{block.highlight}</p>
      )}

      {block.list && (
        <div className="mt-4">
          {block.list.intro && <p className="text-[0.9375rem] leading-7 text-gray-700">{block.list.intro}</p>}
          <ul className="mt-3 space-y-2">
            {block.list.items.map((item) => (
              <li
                key={item}
                className="rounded-lg bg-gray-50 px-4 py-3 text-sm leading-6 text-gray-700 transition duration-200 hover:bg-white hover:text-gray-900 hover:shadow-md"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}

      {block.afterHtml !== undefined ? (
        <RichText html={block.afterHtml} className="mt-4 text-[0.9375rem] leading-7 text-gray-700 sm:text-justify sm:hyphens-auto" />
      ) : (
        block.after?.map((text) => (
          <p key={text} className="mt-4 text-[0.9375rem] leading-7 text-gray-700">
            {text}
          </p>
        ))
      )}

      {block.subs?.map((sub, subIndex) => (
        <BlockBody key={sub.title} block={sub} nested label={moduleNumber ? `${moduleNumber}.${subIndex + 1}` : undefined} />
      ))}

      {block.highlight && lessonsFirst && <KeyPoint text={block.highlight} />}
    </div>
  );
}

type ModuleProps = {
  block: ContentBlock;
  index: number;
  open: boolean;
  done: boolean;
  hasNext: boolean;
  onToggleOpen: () => void;
  onToggleDone: () => void;
  onNext: () => void;
};

/* Un module du cours (section Moodle) : en-tête repliable, leçon, achèvement */
function CourseModule({ block, index, open, done, hasNext, onToggleOpen, onToggleDone, onNext }: ModuleProps) {
  const c = useLocalized(educationContent);
  const { courses, parcours } = c;
  const minutes = Math.max(1, Math.round(blockWords(block) / 200));
  const lessonCount = block.subs?.length ?? 0;
  const media = blockMedia(block);
  const id = moduleId(index);
  const title = stripNumber(block.title);

  return (
    <section
      id={id}
      aria-labelledby={`${id}-titre`}
      className={`scroll-mt-28 rounded-lg border bg-white shadow-sm transition duration-300 hover:shadow-lg ${
        done ? "border-gray-300" : "border-gray-200"
      }`}
    >
      <h3 id={`${id}-titre`}>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={`${id}-contenu`}
          onClick={onToggleOpen}
          className="flex w-full items-center gap-4 p-5 text-start sm:p-6"
        >
          <ModuleBadge index={index} done={done} />
          <span className="min-w-0 flex-1">
            <span className="block text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">
              {courses.moduleLabel(index + 1)}
            </span>
            <span className="mt-1 block font-display text-lg font-bold leading-6 text-gray-900 sm:text-xl">{title}</span>
            <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              {block.duration ? (
                <span>
                  <i className="fa-regular fa-clock me-1" aria-hidden="true" />
                  {block.duration}
                  {lessonCount > 0 && ` · ${parcours.lessons(lessonCount)}`}
                </span>
              ) : (
                <span>
                  {courses.lesson} · {c.shortTime(minutes)}
                </span>
              )}
              {MEDIA_KINDS.filter((kind) => media[kind] > 0).map((kind) => (
                <span key={kind} className="inline-flex items-center gap-1" title={courses.media[kind]}>
                  <i className={`fa-solid ${MEDIA_ICONS[kind]}`} aria-hidden="true" />
                  {courses.media[kind]}
                </span>
              ))}
            </span>
          </span>
          {done && (
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-700 sm:inline-flex">
              <Check className="h-3 w-3" />
              {courses.markedDone}
            </span>
          )}
          <Chevron open={open} />
        </button>
      </h3>

      {/* Ouverture animée ; un module fermé sort de la navigation au clavier */}
      <div
        id={`${id}-contenu`}
        aria-hidden={!open}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="overflow-hidden">
          <div className={`border-t border-gray-100 px-5 pb-5 pt-5 sm:px-6 sm:pb-6 ${open ? "" : "invisible"}`}>
            {/* Activité « Leçon », comme dans un cours Moodle */}
            <p className="mb-5 flex items-center gap-3">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-md bg-gray-100 text-gray-700">
                <i className="fa-solid fa-book-open text-sm" />
              </span>
              <span className="text-sm">
                <span className="block text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-500">{courses.lesson}</span>
                <span className="block font-semibold text-gray-900">{title}</span>
              </span>
            </p>

            <BlockBody block={block} moduleNumber={lessonCount > 0 ? index + 1 : undefined} />
            {block.cta && (
              <Link
                to={block.cta.to}
                className="mt-5 inline-flex rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                {block.cta.label}
              </Link>
            )}

            {/* Achèvement du module */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-5">
              <button
                type="button"
                aria-pressed={done}
                onClick={onToggleDone}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition duration-300 ${
                  done
                    ? "bg-gray-900 text-white hover:bg-gray-800"
                    : "bg-white text-gray-800 ring-1 ring-gray-300 hover:-translate-y-0.5 hover:ring-gray-900"
                }`}
              >
                {done ? <Check /> : <span aria-hidden="true" className="h-3.5 w-3.5 rounded-full ring-2 ring-gray-400" />}
                {done ? courses.markedDone : courses.markDone}
              </button>
              {hasNext && (
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-gray-700 transition hover:text-brand-red"
                >
                  {courses.nextModule}
                  <i className="fa-solid fa-arrow-right text-xs rtl:rotate-180" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Sommaire du cours (index latéral Moodle) avec la progression */
function CourseIndex({
  resource,
  progress,
  active,
  onGo,
}: {
  resource: MediaResource;
  progress: ReturnType<typeof useCourseProgress>;
  active: string;
  onGo: (id: string) => void;
}) {
  const { courses, parcours } = useLocalized(educationContent);
  const [mobileOpen, setMobileOpen] = useState(false);
  const extras = extraSections(resource);
  const extraLabel: Record<string, [string, string]> = {
    [EVALUATION_ID]: [parcours.evaluationTitle, "fa-list-check"],
    [CONCLUSION_ID]: [parcours.conclusionTitle, "fa-flag-checkered"],
    [TRAINER_ID]: [parcours.trainerTitle, "fa-person-chalkboard"],
  };

  const item = (id: string, label: string, badge: ReactNode) => (
    <li key={id}>
      <a
        href={`#${id}`}
        aria-current={active === id ? "location" : undefined}
        onClick={(event) => {
          event.preventDefault();
          setMobileOpen(false);
          onGo(id);
        }}
        className={`flex items-start gap-3 border-s-2 px-3 py-2.5 text-sm leading-5 transition-colors ${
          active === id ? "border-brand-red bg-gray-50 font-semibold text-gray-900" : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900"
        }`}
      >
        {badge}
        <span className="min-w-0 flex-1">{label}</span>
      </a>
    </li>
  );

  return (
    <nav aria-label={courses.indexTitle} className="rounded-lg border border-gray-200 bg-white shadow-sm">
      {/* Progression */}
      <div className="hidden border-b border-gray-100 p-5 lg:block">
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{courses.progressTitle}</p>
        <p className="mt-2 flex items-baseline justify-between gap-3">
          <span className="font-display text-2xl font-extrabold text-gray-900">{progress.percent} %</span>
          <span className="text-xs text-gray-500">{courses.status[progress.status]}</span>
        </p>
        <div className="mt-2">
          <ProgressBar percent={progress.percent} />
        </div>
        <p className="mt-2 text-xs text-gray-500">{courses.progress(progress.count, progress.total)}</p>
      </div>

      <div className="p-2">
        <button
          type="button"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((value) => !value)}
          className="flex w-full items-center justify-between px-3 py-2 text-sm font-bold text-gray-900 lg:hidden"
        >
          {courses.indexToggle}
          <Chevron open={mobileOpen} />
        </button>
        <p className="hidden px-3 pb-1 pt-2 font-display text-sm font-bold text-gray-900 lg:block">{courses.indexTitle}</p>
        <ol className={`${mobileOpen ? "block" : "hidden"} pb-1 lg:block`}>
          {item(
            OVERVIEW_ID,
            courses.overviewTitle,
            <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
              <i className="fa-solid fa-circle-info text-[0.6875rem]" />
            </span>,
          )}
          {resource.blocks.map((block, index) =>
            item(moduleId(index), stripNumber(block.title), <ModuleBadge index={index} done={progress.isDone(index)} size="sm" />),
          )}
          {extras.map((id) =>
            item(
              id,
              extraLabel[id][0],
              <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                <i className={`fa-solid ${extraLabel[id][1]} text-[0.6875rem]`} />
              </span>,
            ),
          )}
        </ol>
      </div>
    </nav>
  );
}

function InfoTile({ icon, label, value }: { icon: string; label: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-lg bg-gray-50 p-4 ring-1 ring-gray-200">
      <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-white text-gray-700 shadow-sm">
        <i className={`${icon.includes(" ") ? icon : `fa-solid ${icon}`} text-sm`} />
      </span>
      <span className="min-w-0">
        <dt className="text-[0.6875rem] font-semibold uppercase tracking-wider text-gray-500">{label}</dt>
        <dd className="mt-0.5 text-sm font-semibold leading-5 text-gray-900">{value}</dd>
      </span>
    </div>
  );
}

export default function EducationGuidePage() {
  const { slug } = useParams<{ slug: string }>();
  const c = useLocalized(educationContent);
  const { guide, courses, parcours } = c;
  const [trainerOpen, setTrainerOpen] = useState(false);
  const categoryLabels = useLocalized(MEDIA_CATEGORY_LABELS);
  const mediaResources = useMediaResources();
  // Version de la base (modifiable dans le tableau de bord) ; celle du site en attendant la réponse de l'API.
  const { resource, loading } = useCourse(slug);
  const total = resource?.blocks.length ?? 0;
  const progress = useCourseProgress(resource?.slug ?? slug ?? "", total);

  // Modules ouverts : au départ, le premier module non terminé (comme « reprendre là où on s'est arrêté »).
  const firstTodo = useMemo(() => {
    const index = Array.from({ length: total }, (_, i) => i).find((i) => !progress.isDone(i));
    return index ?? 0;
  }, [resource?.slug, total]);
  const [opened, setOpened] = useState<Set<number>>(() => new Set([firstTodo]));
  const [active, setActive] = useState(OVERVIEW_ID);

  useEffect(() => {
    setOpened(new Set([firstTodo]));
    setActive(OVERVIEW_ID);
  }, [resource?.slug, firstTodo]);

  // Sections après les modules (évaluation, conclusion, formateurs), en texte pour les dépendances de l'effet.
  const extraIds = resource ? extraSections(resource).join(",") : "";

  // Sommaire : met en évidence la dernière section dont le haut a passé l'en-tête du site.
  useEffect(() => {
    if (!total) return;
    const ids = [OVERVIEW_ID, ...Array.from({ length: total }, (_, index) => moduleId(index)), ...extraIds.split(",").filter(Boolean)];
    let frame = 0;
    const update = () => {
      frame = 0;
      let current = OVERVIEW_ID;
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= 160) current = id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [resource?.slug, total, extraIds]);

  usePageTitle(resource?.title);

  if (!resource && loading) {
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
  const course = resource.course;
  const sheet = course?.sheet;
  const quiz = course?.quiz ?? [];
  const index = Math.max(0, mediaResources.findIndex((item) => item.slug === resource.slug));
  const previous = mediaResources[(index - 1 + mediaResources.length) % mediaResources.length];
  const next = mediaResources[(index + 1) % mediaResources.length];
  const others = mediaResources.filter((item) => item.slug !== resource.slug).slice(0, 3);

  const goTo = (id: string) => {
    const moduleIndex = resource.blocks.findIndex((_, i) => moduleId(i) === id);
    if (moduleIndex >= 0) setOpened((current) => new Set(current).add(moduleIndex));
    if (id === TRAINER_ID) setTrainerOpen(true);
    setActive(id);
    // Laisse le module s'ouvrir avant de défiler jusqu'à lui.
    window.requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const toggleOpen = (moduleIndex: number) =>
    setOpened((current) => {
      const nextSet = new Set(current);
      if (nextSet.has(moduleIndex)) nextSet.delete(moduleIndex);
      else nextSet.add(moduleIndex);
      return nextSet;
    });
  const startLabel = progress.status === "done" ? courses.review : progress.status === "started" ? courses.resume : courses.start;

  return (
    <PublicLayout>
      <ReadingProgress />
      <main className="bg-gray-100 px-5 py-6 sm:py-10 lg:px-[2.375rem]">
        <div className="mx-auto w-full max-w-[100rem] rounded-xl bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          {/* Bandeau du cours */}
          <header className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-gray-800 to-gray-700 text-white">
            {/* Image à la une, sous un voile sombre pour la lisibilité du titre */}
            {resource.image?.url && (
              <>
                <img src={resource.image.url} alt="" className="pt-fade absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
                <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-gray-950/90 via-gray-950/70 to-gray-950/35" />
              </>
            )}
            <span aria-hidden="true" className="pt-float-slow absolute -right-16 -top-16 h-64 w-64 rounded-full border-[1.5rem] border-white/5" />
            <div className="relative grid gap-8 p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_16rem] lg:items-center">
              <div>
                <p className="pt-rise flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-white/90 ring-1 ring-white/20">{courses.courseNumber(index + 1)}</span>
                  <span className="rounded-full bg-white px-3 py-1 text-gray-900">{categoryLabels[resource.category]}</span>
                </p>
                <h1 className="pt-rise mt-4 max-w-3xl font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
                  {resource.title}
                </h1>
                <p className="pt-rise mt-4 max-w-2xl text-base leading-7 text-white/80" style={{ animationDelay: ".1s" }}>
                  {resource.description}
                </p>
                <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-xs text-white/75">
                  <span className="inline-flex items-center gap-2">
                    <i className="fa-solid fa-layer-group" aria-hidden="true" />
                    {courses.modules(total)}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <i className="fa-regular fa-clock" aria-hidden="true" />
                    {sheet?.duration || c.shortTime(minutes)}
                  </span>
                  {sheet?.level && (
                    <span className="inline-flex items-center gap-2">
                      <i className="fa-solid fa-signal" aria-hidden="true" />
                      {sheet.level}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-2">
                    <i className="fa-solid fa-language" aria-hidden="true" />
                    {guide.languageName}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <i className="fa-solid fa-unlock" aria-hidden="true" />
                    {courses.rows.accessValue}
                  </span>
                </p>
              </div>

              {/* Progression et reprise */}
              <div className="rounded-lg bg-white/10 p-5 ring-1 ring-white/15 backdrop-blur-sm">
                <span
                  aria-hidden="true"
                  className={`mb-4 hidden h-14 w-14 items-center justify-center rounded-lg bg-gradient-to-br ${MEDIA_TONE[resource.category]} shadow-md lg:flex`}
                >
                  <PortalIcon name={resource.icon} className="text-[1.625rem] text-white" />
                </span>
                <p className="text-xs font-semibold text-white/80">{courses.progressTitle}</p>
                <p className="mt-1 font-display text-2xl font-extrabold">{progress.percent} %</p>
                <div className="mt-2">
                  <ProgressBar percent={progress.percent} dark />
                </div>
                <p className="mt-2 text-xs text-white/70">{courses.progress(progress.count, total)}</p>
                <button
                  type="button"
                  onClick={() => goTo(progress.status === "done" ? OVERVIEW_ID : moduleId(firstTodoNow(progress, total)))}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
                >
                  {startLabel}
                  <i className="fa-solid fa-arrow-right text-xs rtl:rotate-180" aria-hidden="true" />
                </button>
              </div>
            </div>
          </header>

          <div className="mt-10 grid gap-8 lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-12">
            {/* Sommaire du cours */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <CourseIndex resource={resource} progress={progress} active={active} onGo={goTo} />
              <p className="mt-3 px-1 text-[0.6875rem] leading-5 text-gray-500">{courses.savedOnDevice}</p>
            </aside>

            <div className="min-w-0 space-y-5">
              {/* Présentation du cours (section « Généralités » de Moodle) */}
              <section id={OVERVIEW_ID} aria-labelledby={`${OVERVIEW_ID}-titre`} className="scroll-mt-28 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                <h2 id={`${OVERVIEW_ID}-titre`} className="font-display text-xl font-bold text-gray-900">
                  {courses.overviewTitle}
                </h2>
                {resource.introHtml ? (
                  <RichText html={resource.introHtml} className="mt-4 text-base leading-8 text-gray-700" />
                ) : (
                  <div className="mt-4 space-y-3">
                    {resource.intro.map((text) => (
                      <p key={text} className="text-base leading-8 text-gray-700">
                        {text}
                      </p>
                    ))}
                  </div>
                )}

{course ? (
                  <>
                    {/* Fiche pédagogique */}
                    <h3 className="mt-8 font-display text-base font-bold text-gray-900">{parcours.sheetTitle}</h3>
                    <dl className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                      {sheet?.domain && <InfoTile icon="fa-folder-open" label={parcours.sheet.domain} value={sheet.domain} />}
                      {sheet?.level && <InfoTile icon="fa-signal" label={parcours.sheet.level} value={sheet.level} />}
                      {sheet?.duration && <InfoTile icon="fa-regular fa-clock" label={parcours.sheet.duration} value={sheet.duration} />}
                      {sheet?.modality && <InfoTile icon="fa-person-chalkboard" label={parcours.sheet.modality} value={sheet.modality} />}
                      <InfoTile icon="fa-language" label={parcours.sheet.language} value={guide.languageName} />
                      {sheet?.audience && <InfoTile icon="fa-users" label={parcours.sheet.audience} value={sheet.audience} />}
                    </dl>
                    {sheet?.competence && (
                      <div className="mt-4 rounded-lg border-s-4 border-brand-red bg-gray-50 p-5">
                        <p className="text-[0.6875rem] font-bold uppercase tracking-[0.18em] text-gray-500">{parcours.competenceTitle}</p>
                        <p className="mt-2 text-[0.9375rem] font-semibold leading-7 text-gray-900">{sheet.competence}</p>
                      </div>
                    )}

                    {/* Objectifs pédagogiques */}
                    {(course.objectives?.length ?? 0) > 0 && (
                      <>
                        <h3 className="mt-8 font-display text-base font-bold text-gray-900">{courses.objectivesTitle}</h3>
                        <p className="mt-2 text-sm text-gray-600">{parcours.objectivesIntro}</p>
                        <ol className="mt-3 grid gap-2.5 text-[0.9375rem] text-gray-700 sm:grid-cols-2">
                          {course.objectives!.map((objective, objectiveIndex) => (
                            <li key={objective} className="flex items-start gap-3 rounded-lg bg-gray-50 px-4 py-3">
                              <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-900 text-[0.6875rem] font-bold text-white">
                                {objectiveIndex + 1}
                              </span>
                              <span className="leading-6">{objective}</span>
                            </li>
                          ))}
                        </ol>
                      </>
                    )}

                    {/* Programme : modules, durées et leçons */}
                    <h3 className="mt-8 font-display text-base font-bold text-gray-900">{parcours.programmeTitle}</h3>
                    <ol className="mt-3 space-y-3">
                      {resource.blocks.map((block, blockIndex) => (
                        <li key={block.title} className="rounded-lg ring-1 ring-gray-200">
                          <a
                            href={`#${moduleId(blockIndex)}`}
                            onClick={(event) => {
                              event.preventDefault();
                              goTo(moduleId(blockIndex));
                            }}
                            className="group flex items-start gap-4 p-4 transition hover:bg-gray-50"
                          >
                            <ModuleBadge index={blockIndex} done={progress.isDone(blockIndex)} />
                            <span className="min-w-0 flex-1">
                              <span className="block font-display font-bold text-gray-900 group-hover:text-brand-red">
                                {courses.moduleLabel(blockIndex + 1)} — {stripNumber(block.title)}
                              </span>
                              {(block.duration || block.subs?.length) && (
                                <span className="mt-0.5 block text-xs text-gray-500">
                                  {[block.duration, block.subs?.length ? parcours.lessons(block.subs.length) : ""].filter(Boolean).join(" · ")}
                                </span>
                              )}
                              {block.subs && block.subs.length > 0 && (
                                <span className="mt-2 flex flex-wrap gap-1.5">
                                  {block.subs.map((sub, subIndex) => (
                                    <span key={sub.title} className="rounded-full bg-gray-100 px-2.5 py-1 text-[0.6875rem] text-gray-600">
                                      {parcours.lessonLabel(blockIndex + 1, subIndex + 1)} {sub.title}
                                    </span>
                                  ))}
                                </span>
                              )}
                            </span>
                          </a>
                        </li>
                      ))}
                      {quiz.length > 0 && (
                        <li className="flex items-center gap-4 rounded-lg bg-gray-900 p-4 text-white">
                          <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-red">
                            <i className="fa-solid fa-award" />
                          </span>
                          <span className="text-sm">
                            <span className="block font-display font-bold">{parcours.evaluationTitle}</span>
                            <span className="text-white/75">{parcours.evaluationIntro(quiz.length, course.passScore ?? 80)}</span>
                          </span>
                        </li>
                      )}
                    </ol>
                  </>
                ) : (
                  <>
                <h3 className="mt-7 font-display text-base font-bold text-gray-900">{courses.objectivesTitle}</h3>
                  <ul className="mt-3 grid gap-x-8 gap-y-2.5 text-[0.9375rem] text-gray-700 sm:grid-cols-2">
                    {resource.blocks.map((block, blockIndex) => (
                      <li key={block.title}>
                        <a
                          href={`#${moduleId(blockIndex)}`}
                          onClick={(event) => {
                            event.preventDefault();
                            goTo(moduleId(blockIndex));
                          }}
                          className="group flex items-start gap-3 transition-colors hover:text-gray-900"
                        >
                          <span className="mt-1 text-brand-red">
                            <Check className="h-4 w-4" />
                          </span>
                          <span className="group-hover:underline">{stripNumber(block.title)}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
  
                  <dl className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <InfoTile icon="fa-folder-open" label={guide.rows.category} value={categoryLabels[resource.category]} />
                    <InfoTile icon="fa-layer-group" label={guide.rows.parts} value={total} />
                    <InfoTile icon="fa-regular fa-clock" label={guide.rows.reading} value={c.shortTime(minutes)} />
                    <InfoTile icon="fa-person-chalkboard" label={courses.rows.format} value={courses.rows.formatValue} />
                    <InfoTile icon="fa-users" label={courses.rows.level} value={courses.rows.levelValue} />
                    <InfoTile icon="fa-language" label={guide.rows.language} value={guide.languageName} />
                  </dl>
  </>
                )}
              </section>

              {/* Documents à télécharger (PDF, Word) joints au cours */}
              <DownloadList items={resource.attachments} className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7" />

              {/* Modules */}
              {resource.blocks.map((block, blockIndex) => (
                <CourseModule
                  key={block.title}
                  block={block}
                  index={blockIndex}
                  open={opened.has(blockIndex)}
                  done={progress.isDone(blockIndex)}
                  hasNext={blockIndex < total - 1}
                  onToggleOpen={() => toggleOpen(blockIndex)}
                  onToggleDone={() => progress.toggle(blockIndex)}
                  onNext={() => goTo(moduleId(blockIndex + 1))}
                />
              ))}

              {/* Évaluation finale : quiz noté (attestation) puis évaluation pratique */}
              {extraSections(resource).includes(EVALUATION_ID) && (
                <section id={EVALUATION_ID} aria-labelledby={`${EVALUATION_ID}-titre`} className="scroll-mt-28 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <p className="flex items-center gap-3">
                    <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-red text-white shadow-md shadow-brand-red/25">
                      <i className="fa-solid fa-list-check" />
                    </span>
                    <span id={`${EVALUATION_ID}-titre`} className="font-display text-xl font-bold text-gray-900">
                      {parcours.evaluationTitle}
                    </span>
                  </p>
                  {quiz.length > 0 && (
                    <>
                      <p className="mt-3 text-[0.9375rem] leading-7 text-gray-600">{parcours.evaluationIntro(quiz.length, course?.passScore ?? 80)}</p>
                      <div className="mt-6">
                        <CourseQuiz slug={resource.slug} title={resource.title} duration={sheet?.duration} quiz={quiz} passScore={course?.passScore ?? 80} />
                      </div>
                    </>
                  )}
                  {course?.practical && (
                    <div className="mt-10 border-t border-gray-100 pt-8">
                      <h3 className="font-display text-lg font-bold text-gray-900">{parcours.practicalTitle}</h3>
                      <RichText html={course.practical} className="mt-4 text-[0.9375rem] leading-7 text-gray-700" />
                    </div>
                  )}
                </section>
              )}

              {/* Conclusion */}
              {course?.conclusion && (
                <section id={CONCLUSION_ID} aria-labelledby={`${CONCLUSION_ID}-titre`} className="scroll-mt-28 rounded-lg border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
                  <h2 id={`${CONCLUSION_ID}-titre`} className="font-display text-xl font-bold text-gray-900">
                    {parcours.conclusionTitle}
                  </h2>
                  <RichText html={course.conclusion} className="mt-4 text-base leading-8 text-gray-700" />
                </section>
              )}

              {/* Guide du formateur, replié par défaut */}
              {course?.trainerGuide && (
                <section id={TRAINER_ID} aria-labelledby={`${TRAINER_ID}-titre`} className="scroll-mt-28 rounded-lg border border-gray-200 bg-gray-50 shadow-sm">
                  <h2 id={`${TRAINER_ID}-titre`}>
                    <button
                      type="button"
                      aria-expanded={trainerOpen}
                      aria-controls={`${TRAINER_ID}-contenu`}
                      onClick={() => setTrainerOpen((value) => !value)}
                      className="flex w-full items-center gap-4 p-5 text-start sm:p-6"
                    >
                      <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">
                        <i className="fa-solid fa-person-chalkboard" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-display text-lg font-bold text-gray-900">{parcours.trainerTitle}</span>
                        <span className="mt-0.5 block text-sm text-gray-500">{parcours.trainerIntro}</span>
                      </span>
                      <span className="hidden text-xs font-semibold text-gray-600 sm:inline">{trainerOpen ? parcours.hideTrainer : parcours.showTrainer}</span>
                      <Chevron open={trainerOpen} />
                    </button>
                  </h2>
                  {trainerOpen && (
                    <div id={`${TRAINER_ID}-contenu`} className="border-t border-gray-200 bg-white px-5 pb-6 pt-5 sm:px-7">
                      <RichText html={course.trainerGuide} className="text-[0.9375rem] leading-7 text-gray-700" />
                    </div>
                  )}
                </section>
              )}

              {/* Cours terminé */}
              {progress.status === "done" && (
                <div className="pt-rise flex flex-col gap-5 rounded-lg bg-gray-900 p-6 text-white sm:flex-row sm:items-center sm:p-8">
                  <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white text-gray-900">
                    <i className="fa-solid fa-award text-2xl" />
                  </span>
                  <div className="flex-1">
                    <p className="font-display text-xl font-bold">{courses.finishTitle}</p>
                    <p className="mt-1 text-sm leading-6 text-white/80">{courses.finishText}</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link
                      to={resourcePath(next.slug)}
                      className="inline-flex rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 transition hover:-translate-y-0.5"
                    >
                      {c.next}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        progress.reset();
                        goTo(moduleId(0));
                      }}
                      className="inline-flex rounded-full px-5 py-2.5 text-sm font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10"
                    >
                      {courses.restart}
                    </button>
                  </div>
                </div>
              )}

              {/* Cours précédent et suivant */}
              <nav aria-label={guide.otherGuides} className="grid gap-4 pt-5 sm:grid-cols-2">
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
                      {categoryLabels[item.category]} · {courses.modules(moduleCount(item))} · {c.shortTime(readingMinutes(item))}
                    </span>
                  </Link>
                ))}
              </nav>
            </div>
          </div>

          {/* Autres cours, équipe et signalement */}
          <div className="mt-14 grid gap-6 border-t border-gray-200 pt-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
            <section aria-label={guide.otherGuides}>
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-gray-900">{guide.otherGuides}</h2>
                <Link to={ROUTES.education} className="text-sm font-semibold text-brand-red hover:underline">
                  {guide.allResources}
                </Link>
              </div>
              <ul className="mt-5 grid gap-4 sm:grid-cols-3">
                {others.map((item) => (
                  <li key={item.slug}>
                    <Link
                      to={resourcePath(item.slug)}
                      className="group flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                      <CourseVisual resource={item} badge="sm" zoom className="h-28 w-full text-[2.25rem]" />
                      <span className="flex flex-1 flex-col p-4">
                        <span className="text-[0.6875rem] text-gray-500">{categoryLabels[item.category]}</span>
                        <span className="mt-1 block font-display text-sm font-bold leading-5 text-gray-900 group-hover:text-brand-red">{item.title}</span>
                        <span className="mt-auto pt-3 text-[0.6875rem] text-gray-500">
                          {courses.modules(moduleCount(item))} · {c.shortTime(readingMinutes(item))}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>

            <div className="space-y-5">
              <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex items-center gap-4">
                  <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-gray-100 p-2">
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
                          className="flex h-9 w-9 items-center justify-center rounded-full text-gray-700 transition hover:bg-gray-900 hover:text-white"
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
              <SubmitPromoCard />
            </div>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}

/** Premier module encore à faire, au moment du clic sur « Continuer ». */
function firstTodoNow(progress: ReturnType<typeof useCourseProgress>, total: number): number {
  for (let index = 0; index < total; index += 1) if (!progress.isDone(index)) return index;
  return 0;
}
