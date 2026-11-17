import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { equipeContent } from "../../content/public/equipe";
import TeamMemberTile from "../../components/public/about/TeamMemberTile";
import { Reveal } from "../../components/public/motion";
import PublicLayout from "../../components/public/PublicLayout";
import { cleanItem } from "../../components/public/section/BlockBody";
import { ArrowRightIcon } from "../../components/public/ui";
import usePageTitle from "../../components/public/usePageTitle";
import { ROUTES, useEditorialVocabulary } from "../../constants/editorial";
import { aboutContent } from "../../content/public/about";
import { useTeamMembers } from "../../data/editorialTeam";
import { useLocalized } from "../../i18n/localized";
import formationPhoto1 from "../../assets/apropos/formation-1.jpg";
import formationPhoto2 from "../../assets/apropos/formation-2.jpg";

// Les textes de la page sont dans content/public/about.ts.

function Svg({ children, className = "h-8 w-8" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

/* Icônes des valeurs, dans l'ordre des libellés de content/public/about.ts. */
const VALUE_ICONS = [
  <Svg>
    <path d="M12 3v18M6 21h12M5 7h14" />
    <path d="m5 7-3 7a3 3 0 0 0 6 0L5 7ZM19 7l-3 7a3 3 0 0 0 6 0l-3-7Z" />
  </Svg>,
  <Svg>
    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
    <circle cx="12" cy="12" r="3" />
  </Svg>,
  <Svg>
    <path d="M12 3 4 6v5c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-3Z" />
    <path d="m9 12 2 2 4-4" />
  </Svg>,
  <Svg>
    <circle cx="12" cy="12" r="9" />
    <path d="m8 12 3 3 5-6" />
  </Svg>,
];

function SectionTitle({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <Reveal className="text-center">
      {eyebrow && <p className="text-sm font-medium tracking-wide text-gray-600">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">{children}</h2>
      <span aria-hidden="true" className="mx-auto mt-3 block h-0.5 w-24 bg-brand-red" />
    </Reveal>
  );
}

export default function AboutPage() {
  const c = useLocalized(aboutContent);
  const { thematiques } = useEditorialVocabulary();
  const team = useTeamMembers().slice(0, 3);
  const teamText = useLocalized(equipeContent);
  usePageTitle(c.title);

  return (
    <PublicLayout>
      <main className="flex flex-grow flex-col">
        {/* En-tête */}
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-red to-red-900 px-4 py-20 text-center text-white sm:py-28">
          <span aria-hidden="true" className="pt-float-slow absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
          <span aria-hidden="true" className="pt-float absolute -bottom-28 right-0 h-80 w-80 rounded-full bg-black/10" />
          <div className="relative mx-auto max-w-4xl">
            <h1 className="pt-rise font-display text-4xl font-extrabold tracking-tight sm:text-5xl">{c.title}</h1>
            <p className="pt-rise mt-5 font-display text-xl font-semibold text-white/95 sm:text-2xl" style={{ animationDelay: ".15s" }}>
              <span className="block">{c.taglines[0]}</span>
              <span className="block">{c.taglines[1]}</span>
            </p>
          </div>
        </section>

        {/* Raison d'être : deux photos d'ateliers à gauche, présentation à droite */}
        <section className="bg-white px-5 py-16 sm:py-24 lg:px-[2.375rem]">
          <div className="mx-auto grid max-w-[100rem] items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal className="relative pb-14 sm:pb-20">
              <img
                src={formationPhoto2}
                alt={c.photoAlts[1]}
                className="aspect-[4/3] w-[88%] rounded-lg object-cover shadow-lg"
                loading="lazy"
              />
              <img
                src={formationPhoto1}
                alt={c.photoAlts[0]}
                className="pt-float-slow absolute bottom-0 right-0 aspect-[4/3] w-[56%] rounded-lg object-cover shadow-2xl ring-8 ring-white"
                loading="lazy"
              />
            </Reveal>

            <Reveal delay={120}>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-red">{c.purposeTitle}</p>
              <h2 className="mt-3 font-display text-2xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-3xl lg:text-[2.1rem]">
                {c.purposeHeading}
              </h2>
              {c.purposeParagraphs.map((paragraph) => (
                <p key={paragraph} className="mt-5 text-base leading-7 text-gray-600">
                  {paragraph}
                </p>
              ))}
              <p className="mt-6 rounded-md border-l-4 border-brand-red bg-gray-50 p-5 text-sm leading-7 text-gray-800">
                {c.purposeHighlight}
              </p>
              <Link
                to={ROUTES.methodologie}
                className="pt-shine mt-8 inline-flex rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white shadow-sm transition duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                {c.purposeCta}
              </Link>
            </Reveal>
          </div>
        </section>

        {/* Identité, vision et mission */}
        <section className="bg-gray-100 px-5 pb-16 pt-16 sm:pb-24 sm:pt-24 lg:px-[2.375rem]">
          <div className="mx-auto max-w-[100rem]">
            <SectionTitle eyebrow={c.identityEyebrow}>{c.identityTitle}</SectionTitle>

            {/* Bandeau des valeurs */}
            <ul className="relative z-10 mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-6 rounded-xl bg-brand-red px-6 pb-14 pt-8 text-center text-white shadow-lg sm:grid-cols-4">
              {c.values.map((value, index) => (
                <li key={value} className="flex flex-col items-center gap-2">
                  {VALUE_ICONS[index]}
                  <span className="text-sm font-medium">{value}</span>
                </li>
              ))}
            </ul>

            {/* Vision et mission */}
            <div className="relative -mt-8 grid gap-10 rounded-xl border border-gray-200 bg-white px-6 pb-12 pt-16 shadow-sm sm:px-12 md:grid-cols-2 md:gap-0">
              <div className="md:pr-10">
                <h3 className="flex items-center gap-3 font-display text-2xl font-bold text-gray-900">
                  <Svg className="h-7 w-7 text-brand-red">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </Svg>
                  {c.visionTitle}
                </h3>
                <p className="mt-4 text-sm leading-7 text-gray-600">{c.visionText}</p>
              </div>

              <div className="border-gray-300 md:border-l md:pl-10">
                <h3 className="flex items-center gap-3 font-display text-2xl font-bold text-gray-900">
                  <Svg className="h-7 w-7 text-brand-red">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="12" cy="12" r="1" />
                  </Svg>
                  {c.missionTitle}
                </h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-gray-600">
                  {c.missions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Ce que nous vérifions */}
        <section className="relative overflow-hidden bg-gradient-to-br from-red-900 via-red-800 to-brand-red px-5 py-20 text-white sm:py-28 lg:px-[2.375rem]">
          {/* Formes décoratives */}
          <span aria-hidden="true" className="pt-float absolute -left-16 top-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <span aria-hidden="true" className="pt-float-slow absolute bottom-10 right-1/3 h-48 w-48 rounded-full bg-black/20 blur-2xl" />
          <span
            aria-hidden="true"
            className="absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full border border-white/15 motion-safe:animate-spin [animation-duration:70s]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-24 -top-24 h-[22rem] w-[22rem] rounded-full border border-dashed border-white/20 motion-safe:animate-spin [animation-direction:reverse] [animation-duration:50s]"
          />

          <div className="relative mx-auto grid max-w-[100rem] gap-14 lg:grid-cols-12">
            {/* Critères */}
            <div className="lg:col-span-5">
              <p className="text-sm font-medium tracking-wide text-white/70">{c.scopeEyebrow}</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">{c.scopeTitle}</h2>
              <span aria-hidden="true" className="mt-3 block h-0.5 w-24 bg-white" />
              <p className="mt-6 text-base leading-8 text-white/85">{c.scopeIntro}</p>

              <ol className="mt-6 space-y-3">
                {c.criteria.map((item, index) => (
                  <li
                    key={item}
                    className="group flex items-start gap-4 rounded-lg border border-white/15 bg-white/10 p-4 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white/20"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-brand-red transition-transform duration-300 group-hover:scale-110">
                      {index + 1}
                    </span>
                    <span className="pt-1.5 text-sm leading-6 text-white/95">{cleanItem(item)}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Thématiques */}
            <div className="lg:col-span-7">
              <h3 className="font-display text-xl font-bold">{c.themesTitle}</h3>
              <p className="mt-2 text-sm text-white/75">{c.themesText}</p>

              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {thematiques.map((thematique, index) => (
                  <li key={thematique.key}>
                    <Link
                      to={`${ROUTES.verifications}?thematique=${thematique.key}`}
                      className="group relative flex h-full min-h-[7.5rem] flex-col justify-between overflow-hidden rounded-lg border border-white/20 bg-white/10 p-4 backdrop-blur-sm transition duration-300 hover:-translate-y-1.5 hover:border-white hover:bg-white hover:shadow-2xl"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -bottom-8 -right-8 h-20 w-20 rounded-full bg-white/10 transition-all duration-500 group-hover:scale-[3] group-hover:bg-brand-red/10"
                      />
                      <span className="relative text-xs font-bold tracking-widest text-white/60 transition-colors group-hover:text-brand-red/70">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="relative mt-4 text-sm font-semibold leading-5 transition-colors group-hover:text-brand-red">
                        {thematique.label}
                      </span>
                    </Link>
                  </li>
                ))}

                {/* Tuile d'accès à toutes les vérifications */}
                <li>
                  <Link
                    to={ROUTES.verifications}
                    className="group relative flex h-full min-h-[7.5rem] flex-col justify-between overflow-hidden rounded-lg bg-white p-4 text-brand-red shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
                  >
                    <span className="text-xs font-bold tracking-widest text-brand-red/60">{c.allLabel}</span>
                    <span className="mt-4 flex items-center gap-2 text-sm font-bold">
                      {c.allVerifications}
                      <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                    </span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Équipe */}
        {team.length > 0 && (
          <section className="bg-gray-100 px-5 py-16 sm:py-24 lg:px-[2.375rem]">
            <div className="mx-auto max-w-[100rem]">
              <h2 className="text-center font-display text-4xl font-medium tracking-tight text-gray-900 sm:text-5xl">
                {c.teamTitle} <span className="text-brand-red">{c.teamTitleAccent}</span>
              </h2>

              <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {team.map((member, index) => (
                  <Reveal as="li" key={member.id} delay={index * 90}>
                    <TeamMemberTile member={member} to={`${ROUTES.equipe}?membre=${member.id}`} actionLabel={teamText.showProfile} />
                  </Reveal>
                ))}
              </ul>

              <p className="mt-12 text-center">
                <Link
                  to={ROUTES.equipe}
                  className="inline-flex rounded-full border border-brand-red px-7 py-2.5 text-sm font-semibold text-brand-red transition-colors hover:bg-brand-red hover:text-white"
                >
                  {c.teamCta}
                </Link>
              </p>
            </div>
          </section>
        )}

        {/* Comment nous travaillons : cinq cartes carrées sur une ligne, remplissage au survol */}
        <section className="bg-white px-5 py-16 sm:py-24 lg:px-[2.375rem]">
          <div className="mx-auto max-w-[100rem]">
            <SectionTitle>{c.howTitle}</SectionTitle>
            <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {c.how.map((item, index) => (
                <Reveal as="li" key={item.title} delay={index * 80}>
                  <Link
                    to={item.to}
                    className="group relative flex aspect-square flex-col justify-between overflow-hidden rounded-lg border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-300 hover:shadow-xl"
                  >
                    {/* Remplissage qui monte au survol */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 translate-y-full bg-brand-red transition-transform duration-500 ease-out group-hover:translate-y-0"
                    />

                    <span className="relative text-3xl font-extrabold text-gray-200 transition-colors duration-500 group-hover:text-white/40">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="relative">
                      <span className="block font-display text-base font-bold leading-5 text-gray-900 transition-colors duration-500 group-hover:text-white">
                        {item.title}
                      </span>
                      <span className="mt-2 block text-xs leading-5 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                        {item.text}
                      </span>
                      <ArrowRightIcon className="mt-3 h-5 w-5 text-brand-red transition duration-500 group-hover:translate-x-1 group-hover:text-white" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
