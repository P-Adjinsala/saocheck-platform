import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ROUTES, THEMATIQUES } from "../../constants/editorial";
import { teamMembers } from "../../data/editorialTeam";
import { verificationImages } from "./portailImages";

// Contenu : cahier de contenu, page « Qui sommes-nous ? ». À faire valider par SaoCheck et WenakLabs.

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

const values = [
  {
    title: "Impartialité",
    icon: (
      <Svg>
        <path d="M12 3v18M6 21h12M5 7h14" />
        <path d="m5 7-3 7a3 3 0 0 0 6 0L5 7ZM19 7l-3 7a3 3 0 0 0 6 0l-3-7Z" />
      </Svg>
    ),
  },
  {
    title: "Transparence",
    icon: (
      <Svg>
        <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </Svg>
    ),
  },
  {
    title: "Indépendance",
    icon: (
      <Svg>
        <path d="M12 3 4 6v5c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V6l-8-3Z" />
        <path d="m9 12 2 2 4-4" />
      </Svg>
    ),
  },
  {
    title: "Responsabilité",
    icon: (
      <Svg>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </Svg>
    ),
  },
];

const missions = [
  "Vérifier les faits qui circulent dans l'espace public tchadien ;",
  "Lutter contre la désinformation en expliquant comment nous parvenons à nos conclusions ;",
  "Renforcer l'éducation aux médias et à l'information.",
];

const criteria = [
  "présentent une information comme un fait vérifiable ;",
  "sont largement diffusées ou susceptibles d'avoir un impact important sur le public ;",
  "concernent un sujet d'intérêt public ;",
  "peuvent être vérifiées à partir de sources et d'éléments de preuve disponibles.",
];

const howWeWork = [
  { title: "Notre méthodologie", text: "Les étapes de chaque vérification.", to: ROUTES.methodologie },
  { title: "Nos verdicts", text: "Le sens des huit verdicts.", to: ROUTES.verdicts },
  { title: "Nos sources", text: "Comment nous citons nos sources.", to: ROUTES.sources },
  { title: "Nos principes", text: "Impartialité et indépendance.", to: ROUTES.principes },
  { title: "Politique de correction", text: "Comment nous corrigeons nos erreurs.", to: ROUTES.politiqueCorrection },
];

const avatarTones = ["bg-brand-red", "bg-gray-800", "bg-red-900", "bg-gray-600"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function SectionTitle({ eyebrow, children }: { eyebrow?: string; children: ReactNode }) {
  return (
    <div className="text-center">
      {eyebrow && <p className="text-sm font-medium tracking-wide text-gray-600">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">{children}</h2>
      <span aria-hidden="true" className="mx-auto mt-3 block h-0.5 w-24 bg-brand-red" />
    </div>
  );
}

export default function AboutPage() {
  const team = teamMembers.slice(0, 4);
  const tiles = verificationImages.slice(0, 3);

  return (
    <PublicLayout>
      <main className="flex flex-grow flex-col">
        {/* En-tête */}
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-red to-red-900 px-4 py-20 text-center text-white sm:py-28">
          <span aria-hidden="true" className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10" />
          <span aria-hidden="true" className="absolute -bottom-28 right-0 h-80 w-80 rounded-full bg-black/10" />
          <div className="relative mx-auto max-w-4xl">
            <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
              Qui sommes-nous ?
            </h1>
            <p className="mt-5 font-display text-xl font-semibold text-white/95 sm:text-2xl">
              <span className="block">Vérifier l'information.</span>
              <span className="block">Comprendre la désinformation.</span>
            </p>
          </div>
        </section>

        {/* Raison d'être */}
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <SectionTitle>Notre raison d'être</SectionTitle>

            <div className="mt-14 grid items-center gap-12 lg:grid-cols-2">
              <div className="text-center">
                <p className="mx-auto max-w-lg text-lg leading-9 text-gray-800">
                  SaoCheck est une initiative de WenakLabs dédiée à la
                  vérification des faits, à la lutte contre la désinformation et
                  à la promotion de l'éducation aux médias et à l'information au
                  Tchad. Face aux contenus qui circulent rapidement sur les
                  réseaux sociaux et les messageries, nous offrons au public des
                  informations documentées, accessibles et vérifiables.
                </p>
                <Link
                  to={ROUTES.methodologie}
                  className="mt-8 inline-flex rounded-full bg-brand-red px-7 py-3 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
                >
                  Découvrir notre méthodologie
                </Link>
              </div>

              {/* Trois vignettes en arches */}
              <div className="flex items-center justify-center gap-3 sm:gap-4" aria-hidden="true">
                {tiles.map((tile, index) => (
                  <div
                    key={tile}
                    className={`overflow-hidden rounded-[2rem] border border-gray-200 bg-brand-light shadow-md ${
                      index === 1 ? "h-64 w-32 sm:h-80 sm:w-40" : "mt-8 h-52 w-28 sm:h-64 sm:w-36"
                    }`}
                  >
                    <img src={tile} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Identité, vision et mission */}
        <section className="bg-gray-100 px-4 pb-16 pt-16 sm:px-6 sm:pb-24 sm:pt-24 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <p className="text-center text-sm font-medium tracking-wide text-gray-600">À propos</p>
            <h2 className="mt-1 text-center font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Notre identité, notre vision et nos valeurs
            </h2>

            {/* Bandeau des valeurs */}
            <ul className="relative z-10 mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-6 rounded-3xl bg-brand-red px-6 pb-14 pt-8 text-center text-white shadow-lg sm:grid-cols-4">
              {values.map((value) => (
                <li key={value.title} className="flex flex-col items-center gap-2">
                  {value.icon}
                  <span className="text-sm font-medium">{value.title}</span>
                </li>
              ))}
            </ul>

            {/* Vision et mission */}
            <div className="relative -mt-8 grid gap-10 rounded-3xl border border-gray-200 bg-white px-6 pb-12 pt-16 shadow-sm sm:px-12 md:grid-cols-2 md:gap-0">
              <div className="md:pr-10">
                <h3 className="flex items-center gap-3 font-display text-2xl font-bold text-gray-900">
                  <Svg className="h-7 w-7 text-brand-red">
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </Svg>
                  Vision
                </h3>
                <p className="mt-4 text-sm leading-7 text-gray-600">
                  Contribuer à un environnement informationnel tchadien dans
                  lequel les citoyens disposent des outils nécessaires pour
                  s'informer, vérifier et comprendre avant de partager, et
                  devenir une référence nationale du fact-checking et de
                  l'éducation aux médias et à l'information.
                </p>
              </div>

              <div className="border-gray-300 md:border-l md:pl-10">
                <h3 className="flex items-center gap-3 font-display text-2xl font-bold text-gray-900">
                  <Svg className="h-7 w-7 text-brand-red">
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="5" />
                    <circle cx="12" cy="12" r="1" />
                  </Svg>
                  Mission
                </h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-7 text-gray-600">
                  {missions.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Ce que nous vérifions */}
        <section className="relative overflow-hidden bg-gradient-to-br from-red-900 via-red-800 to-brand-red px-4 py-20 text-white sm:px-6 sm:py-28 lg:px-8">
          <style>{`
            @media (prefers-reduced-motion: no-preference) {
              @keyframes sc-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-18px); } }
              .sc-float { animation: sc-float 7s ease-in-out infinite; }
              .sc-float-slow { animation: sc-float 11s ease-in-out infinite; }
            }
          `}</style>

          {/* Formes décoratives */}
          <span aria-hidden="true" className="sc-float absolute -left-16 top-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <span aria-hidden="true" className="sc-float-slow absolute bottom-10 right-1/3 h-48 w-48 rounded-full bg-black/20 blur-2xl" />
          <span aria-hidden="true" className="absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full border border-white/15 motion-safe:animate-spin [animation-duration:70s]" />
          <span aria-hidden="true" className="absolute -right-24 -top-24 h-[22rem] w-[22rem] rounded-full border border-dashed border-white/20 motion-safe:animate-spin [animation-direction:reverse] [animation-duration:50s]" />

          <div className="relative mx-auto grid max-w-7xl gap-14 lg:grid-cols-12">
            {/* Critères */}
            <div className="lg:col-span-5">
              <p className="text-sm font-medium tracking-wide text-white/70">Notre périmètre</p>
              <h2 className="mt-1 font-display text-3xl font-extrabold sm:text-4xl">
                Ce que nous vérifions
              </h2>
              <span aria-hidden="true" className="mt-3 block h-0.5 w-24 bg-white" />
              <p className="mt-6 text-base leading-8 text-white/85">
                Nous nous intéressons principalement aux affirmations qui :
              </p>

              <ol className="mt-6 space-y-3">
                {criteria.map((item, index) => (
                  <li
                    key={item}
                    className="group flex items-start gap-4 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-white/20"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-brand-red transition-transform duration-300 group-hover:scale-110">
                      {index + 1}
                    </span>
                    <span className="pt-1.5 text-sm leading-6 text-white/95">{item.replace(/ ;$/, "").replace(/\.$/, "")}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Thématiques */}
            <div className="lg:col-span-7">
              <h3 className="font-display text-xl font-bold">Onze thématiques</h3>
              <p className="mt-2 text-sm text-white/75">
                Choisissez une thématique pour consulter les vérifications correspondantes.
              </p>

              <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {THEMATIQUES.map((thematique, index) => (
                  <li key={thematique.key}>
                    <Link
                      to={`${ROUTES.verifications}?thematique=${thematique.key}`}
                      className="group relative flex h-full min-h-[7.5rem] flex-col justify-between overflow-hidden rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm transition duration-300 hover:-translate-y-1.5 hover:border-white hover:bg-white hover:shadow-2xl"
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
                    className="group relative flex h-full min-h-[7.5rem] flex-col justify-between overflow-hidden rounded-2xl bg-white p-4 text-brand-red shadow-lg transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
                  >
                    <span className="text-xs font-bold tracking-widest text-brand-red/60">Tout</span>
                    <span className="mt-4 flex items-center gap-2 text-sm font-bold">
                      Toutes les vérifications
                      <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </section>

        {/* Équipe */}
        {team.length > 0 && (
          <section className="bg-gray-100 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="mx-auto max-w-6xl">
              <h2 className="text-center font-display text-4xl font-medium tracking-tight text-gray-900 sm:text-5xl">
                Notre équipe <span className="text-brand-red">éditoriale</span>
              </h2>

              <ul className="mt-14 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {team.map((member, index) => (
                  <li key={member.name}>
                    <article className="group relative h-full overflow-hidden rounded-xl border border-gray-200 bg-white px-6 pb-8 pt-12 text-center shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl">
                      {/* Liseré supérieur : gris, rouge au survol */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-2.5 bg-gray-100 transition-colors duration-300 group-hover:bg-brand-red"
                      />

                      {member.photo ? (
                        <img
                          src={member.photo}
                          alt={`Portrait de ${member.name}`}
                          className="mx-auto h-28 w-28 rounded-full object-cover shadow-md"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          aria-hidden="true"
                          className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full text-3xl font-bold text-white shadow-md ${
                            avatarTones[index % avatarTones.length]
                          }`}
                        >
                          {initials(member.name)}
                        </div>
                      )}

                      <h3 className="mt-6 font-display text-lg font-bold text-brand-red">
                        {member.name}
                      </h3>
                      <p className="mt-2 text-sm font-bold italic text-gray-900">
                        {member.expertise}
                      </p>
                      <p className="mt-0.5 text-sm text-gray-900">{member.title}</p>
                      <p className="mx-auto mt-5 max-w-[16rem] text-xs leading-5 text-gray-500">
                        {member.bio}
                      </p>
                    </article>
                  </li>
                ))}
              </ul>

              <p className="mt-12 text-center">
                <Link
                  to={ROUTES.equipe}
                  className="inline-flex rounded-full border border-brand-red px-7 py-2.5 text-sm font-semibold text-brand-red transition-colors hover:bg-brand-red hover:text-white"
                >
                  Voir l'équipe éditoriale
                </Link>
              </p>
            </div>
          </section>
        )}

        {/* Comment nous travaillons : cinq cartes carrées sur une ligne, remplissage au survol */}
        <section className="bg-white px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-7xl">
            <SectionTitle>Comment nous travaillons</SectionTitle>
            <ul className="mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
              {howWeWork.map((item, index) => (
                <li key={item.title}>
                  <Link
                    to={item.to}
                    className="group relative flex aspect-square flex-col justify-between overflow-hidden rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow duration-300 hover:shadow-xl"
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
                      <h3 className="font-display text-base font-bold leading-5 text-gray-900 transition-colors duration-500 group-hover:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-xs leading-5 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                        {item.text}
                      </p>
                      <svg
                        viewBox="0 0 24 24"
                        className="mt-3 h-5 w-5 text-brand-red transition duration-500 group-hover:translate-x-1 group-hover:text-white"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
    </PublicLayout>
  );
}
