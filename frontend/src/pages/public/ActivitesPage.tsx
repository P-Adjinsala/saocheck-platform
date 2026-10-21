import { Link } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { ROUTES, THEMATIQUES } from "../../constants/editorial";
import { activityCategories, activityPath } from "../../data/activities";
import { mediaResources } from "../../data/mediaResources";

function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

// Chiffres réels du site : catégories d'activités, guides pratiques et thématiques couvertes.
const figures = [
  { value: activityCategories.length, label: "Catégories d'activités" },
  { value: mediaResources.length, label: "Guides pratiques" },
  { value: THEMATIQUES.length, label: "Thématiques couvertes" },
];

export default function ActivitesPage() {
  // Les cartes : les catégories d'activités, puis une carte d'invitation à collaborer.
  const highlighted = 1; // deuxième carte mise en avant, comme dans le modèle

  return (
    <PublicLayout>
      <main className="bg-gray-100 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          {/* Introduction */}
          <header className="text-center">
            <span className="inline-block rounded-md rounded-tl-none bg-brand-red/10 px-4 py-1 text-xs font-semibold text-brand-red">
              Ce que nous faisons
            </span>
            <h1 className="mx-auto mt-4 max-w-3xl font-display text-4xl font-extrabold leading-[1.1] tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
              Nos activités
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-gray-600">
              Au-delà des vérifications, SaoCheck agit auprès du public et des
              organisations pour renforcer l'esprit critique et l'accès à une
              information de qualité.
            </p>
          </header>

          {/* Cartes d'activités */}
          <ul className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {activityCategories.map((category, index) => {
              const isHighlight = index === highlighted;
              return (
                <li key={category.slug}>
                  <Link
                    to={activityPath(category.slug)}
                    className={`group flex h-full min-h-[22rem] flex-col rounded-3xl p-6 shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${
                      isHighlight ? "bg-brand-red text-white" : "bg-white text-gray-900"
                    }`}
                  >
                    <span className="flex items-start justify-between gap-4">
                      <span>
                        <span className="block font-display text-xl font-bold leading-6">
                          {category.title}
                        </span>
                        <span
                          className={`mt-2 block text-sm leading-6 ${
                            isHighlight ? "text-white/85" : "text-gray-600"
                          }`}
                        >
                          {category.description}
                        </span>
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-transform duration-300 group-hover:rotate-45 ${
                          isHighlight ? "bg-white text-brand-red" : "bg-brand-red text-white"
                        }`}
                      >
                        <ArrowIcon />
                      </span>
                    </span>

                    {/* Visuel */}
                    <span
                      aria-hidden="true"
                      className={`relative mt-6 flex flex-1 items-center justify-center overflow-hidden rounded-2xl ${
                        isHighlight ? "bg-white/15" : "bg-gradient-to-br from-gray-100 to-gray-200"
                      }`}
                    >
                      <span
                        className={`absolute -right-6 -top-6 h-28 w-28 rounded-full ${
                          isHighlight ? "bg-white/15" : "bg-brand-red/10"
                        }`}
                      />
                      <span
                        className={`material-symbols-outlined relative transition-transform duration-500 group-hover:scale-110 ${
                          isHighlight ? "text-white" : "text-brand-red"
                        }`}
                        style={{ fontSize: "72px" }}
                      >
                        {category.icon}
                      </span>
                    </span>

                    <span
                      className={`mt-4 text-xs font-semibold ${
                        isHighlight ? "text-white/90" : "text-gray-500"
                      }`}
                    >
                      {category.items.length > 0
                        ? `${category.items.length} activité${category.items.length > 1 ? "s" : ""}`
                        : "Bientôt disponible"}
                    </span>
                  </Link>
                </li>
              );
            })}

            {/* Carte d'invitation */}
            <li>
              <Link
                to={`${ROUTES.contact}?motif=formation`}
                className="group flex h-full min-h-[22rem] flex-col justify-between rounded-3xl bg-gray-900 p-6 text-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
              >
                <span className="flex items-start justify-between gap-4">
                  <span>
                    <span className="block font-display text-xl font-bold leading-6">
                      Une formation, une collaboration ?
                    </span>
                    <span className="mt-2 block text-sm leading-6 text-white/75">
                      Parlez-nous de votre organisation et de vos besoins.
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover:rotate-45"
                  >
                    <ArrowIcon />
                  </span>
                </span>
                <span className="mt-6 inline-flex w-fit rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-brand-red">
                  Nous contacter
                </span>
              </Link>
            </li>
          </ul>

          {/* Chiffres */}
          <section
            aria-label="Nos activités en chiffres"
            className="mt-16 rounded-[2rem] bg-white px-6 py-12 shadow-sm sm:px-12 lg:px-16 lg:py-16"
          >
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                  Chaque chiffre compte
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-gray-600">
                  Des guides, des thématiques et des activités pour mieux
                  s'informer et agir face à la désinformation.
                </p>
              </div>

              <Link
                to={ROUTES.verifications}
                className="group inline-flex w-fit items-center gap-3 rounded-full bg-gray-900 py-1.5 pl-6 pr-1.5 text-sm font-semibold text-white transition-opacity hover:opacity-90"
              >
                Voir les vérifications
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </div>

            <dl className="mt-12 grid gap-10 sm:grid-cols-3 sm:gap-0">
              {figures.map((figure, index) => (
                <div
                  key={figure.label}
                  className={`relative flex min-h-[7rem] items-center justify-center text-center ${
                    index > 0 ? "sm:border-l sm:border-brand-red/40" : ""
                  }`}
                >
                  <dd
                    aria-hidden="true"
                    className="select-none font-display text-[clamp(5rem,11vw,9rem)] font-extrabold leading-none text-brand-red/10"
                  >
                    {figure.value}
                  </dd>
                  <dt className="absolute inset-0 flex flex-col items-center justify-center font-display text-lg font-bold leading-6 text-gray-900">
                    <span className="sr-only">{figure.value}</span>
                    {figure.label}
                  </dt>
                </div>
              ))}
            </dl>
          </section>

          {/* Collaborer */}
          <section className="mt-20 text-center" aria-label="Collaborer avec SaoCheck">
            <span className="inline-block rounded-md rounded-tl-none bg-brand-red/10 px-4 py-1 text-xs font-semibold text-brand-red">
              Collaborer
            </span>
            <h2 className="mx-auto mt-4 max-w-2xl font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl">
              Ensemble, renforçons l'accès à une information fiable
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-gray-600">
              Institutions, médias, organisations et citoyens : il existe
              plusieurs façons de participer.
            </p>

            <div className="mt-10 grid items-center gap-5 md:grid-cols-[1fr_1.35fr_1fr]">
              <Link
                to={ROUTES.proposerSujet}
                className="hidden rounded-2xl bg-white/60 p-6 text-left text-gray-500 transition-colors hover:bg-white md:block"
              >
                <span className="block font-display text-base font-semibold text-gray-700">Proposer un sujet</span>
                <span className="mt-1 block text-sm leading-6">
                  Un thème mérite l'attention de l'équipe éditoriale.
                </span>
              </Link>

              <div className="rounded-2xl bg-white p-8 shadow-[8px_8px_0_0_theme(colors.gray.900)] ring-1 ring-gray-200">
                <p className="font-display text-xl font-semibold leading-8 text-gray-900">
                  Proposez un partenariat, une formation ou une action de
                  sensibilisation avec SaoCheck.
                </p>
                <Link
                  to={`${ROUTES.contact}?motif=partenariat`}
                  className="mt-6 inline-flex rounded-full bg-brand-red px-7 py-2.5 text-sm font-semibold text-white hover:opacity-90"
                >
                  Proposer un partenariat
                </Link>
              </div>

              <Link
                to={ROUTES.presse}
                className="hidden rounded-2xl bg-white/60 p-6 text-left text-gray-500 transition-colors hover:bg-white md:block"
              >
                <span className="block font-display text-base font-semibold text-gray-700">Presse &amp; partenariats</span>
                <span className="mt-1 block text-sm leading-6">
                  Journalistes, médias et institutions : écrivez-nous.
                </span>
              </Link>
            </div>
          </section>
        </div>
      </main>
    </PublicLayout>
  );
}
