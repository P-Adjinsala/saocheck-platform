import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import FillCard from "../../components/public/about/FillCard";
import { ROUTES } from "../../constants/editorial";
import { activityCategories, activityPath } from "../../data/activities";
import { partners } from "../../data/partners";

// La liste se renseigne dans data/partners.ts, uniquement avec des partenaires validés
// (cahier, sections 26.2 et 55).
export default function PartenairesPage() {
  return (
    <AboutShell
      title="Partenaires"
      subtitle="SaoCheck travaille avec des institutions, des organisations et des médias, dans le respect de son indépendance éditoriale."
    >
      {/* Liste des partenaires */}
      <section>
        <SectionTitle
          title="Nos partenaires"
          subtitle="Institutions, organisations et médias qui collaborent avec SaoCheck, une initiative de WenakLabs."
        />

        {partners.length > 0 ? (
          <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {partners.map((partner) => (
              <li key={partner.name}>
                <div className="group flex h-32 items-center justify-center rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-xl">
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    className="max-h-full w-auto object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                    loading="lazy"
                  />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="relative mt-8 overflow-hidden rounded-3xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
            <span aria-hidden="true" className="absolute -left-10 -top-10 h-36 w-36 rounded-full border-[16px] border-brand-red/10" />
            <span aria-hidden="true" className="absolute -bottom-12 -right-8 h-40 w-40 rounded-full bg-brand-red/5" />
            <p className="relative font-display text-xl font-bold text-gray-900">
              La liste de nos partenaires sera publiée prochainement.
            </p>
            <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">
              Vous souhaitez collaborer avec SaoCheck ? Parlez-nous de votre
              organisation et de votre projet.
            </p>
            <Link
              to={`${ROUTES.contact}?motif=partenariat`}
              className="relative mt-6 inline-flex rounded-full bg-brand-red px-7 py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Proposer un partenariat
            </Link>
          </div>
        )}
      </section>

      {/* Domaines de collaboration */}
      <section>
        <SectionTitle
          title="Domaines de collaboration"
          subtitle="Nous collaborons dans le cadre d'activités de formation, de sensibilisation, de campagnes et de projets."
        />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activityCategories.slice(0, 4).map((category, index) => (
            <li key={category.slug}>
              <FillCard
                icon={category.icon}
                badge={String(index + 1).padStart(2, "0")}
                title={category.title}
                text={category.description}
                to={activityPath(category.slug)}
              />
            </li>
          ))}
        </ul>
      </section>

      {/* Indépendance */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-12">
        <span aria-hidden="true" className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[28px] border-white/10" />
        <span aria-hidden="true" className="absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-white/10 blur-xl" />
        <div className="relative max-w-3xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Indépendance éditoriale</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">
            Nos partenaires ne déterminent pas nos verdicts
          </h2>
          <p className="mt-4 text-base leading-8 text-white/90">
            Aucun partenaire financier ou institutionnel ne peut imposer à
            SaoCheck la conclusion d'une vérification. Un partenariat peut
            soutenir une activité, un programme ou un projet, mais il ne donne
            aucun droit d'intervenir dans la décision éditoriale.
          </p>
          <Link
            to={ROUTES.financement}
            className="group mt-7 inline-flex items-center gap-3 rounded-full bg-white py-1.5 pl-7 pr-1.5 text-sm font-semibold text-brand-red shadow-lg transition duration-300 hover:-translate-y-0.5"
          >
            Financement et transparence
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover:translate-x-1">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </div>
      </section>

      {/* Appel à partenariat */}
      <section className="grid gap-5 md:grid-cols-2">
        <FillCard
          icon="handshake"
          title="Proposer un partenariat"
          text="Institution, organisation ou média : décrivez-nous votre projet et vos objectifs."
          to={`${ROUTES.contact}?motif=partenariat`}
          direction="left"
        />
        <FillCard
          icon="newspaper"
          title="Presse et partenariats"
          text="Journalistes, médias et institutions : toutes les informations pour nous contacter."
          to={ROUTES.presse}
          direction="left"
        />
      </section>
    </AboutShell>
  );
}
