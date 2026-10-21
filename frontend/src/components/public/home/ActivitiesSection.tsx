import { Link } from "react-router-dom";
import SectionHeading from "./SectionHeading";
import { ROUTES } from "../../../constants/editorial";
import { activityCategories, activityPath } from "../../../data/activities";

export default function ActivitiesSection() {
  return (
    <section className="relative overflow-hidden bg-brand-light px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      {/* Anneaux décoratifs */}
      <span aria-hidden="true" className="absolute -left-10 top-12 h-36 w-36 rounded-full border-[16px] border-white/70" />
      <span aria-hidden="true" className="absolute -bottom-16 right-10 h-52 w-52 rounded-full bg-white/50" />

      <div className="relative mx-auto max-w-7xl">
        <SectionHeading
          eyebrow="Ce que nous faisons"
          title="Nos activités"
          subtitle="Au-delà des vérifications, SaoCheck agit auprès du public et des organisations pour renforcer l'esprit critique."
        />

        <ul className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {activityCategories.map((activity, index) => (
            <li key={activity.slug}>
              <Link
                to={activityPath(activity.slug)}
                className="group relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-3xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                {/* Remplissage rouge qui monte au survol */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-gradient-to-b from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:translate-y-0"
                />

                <span className="relative flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-light text-brand-red transition duration-500 group-hover:rotate-6 group-hover:bg-white"
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "28px" }}>
                      {activity.icon}
                    </span>
                  </span>
                  <span className="font-display text-sm font-bold text-gray-300 transition-colors duration-500 group-hover:text-white/60">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </span>

                <span className="relative mt-6 block font-display text-lg font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white">
                  {activity.title}
                </span>
                <span className="relative mt-2 block flex-1 text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                  {activity.description}
                </span>

                <span className="relative mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-red transition-colors duration-500 group-hover:text-white">
                  {activity.items.length > 0
                    ? `${activity.items.length} activité${activity.items.length > 1 ? "s" : ""}`
                    : "En savoir plus"}
                  <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-12 text-center">
          <Link
            to={ROUTES.activites}
            className="group inline-flex items-center gap-3 rounded-full bg-gray-900 py-1.5 pl-7 pr-1.5 text-sm font-semibold text-white shadow-lg transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
          >
            Toutes nos activités
            <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red transition-transform duration-300 group-hover:translate-x-1">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </Link>
        </p>
      </div>
    </section>
  );
}
