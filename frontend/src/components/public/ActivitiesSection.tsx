import { Link } from "react-router-dom";
import ArrowRight from "../../ui/ArrowRight";
import { ROUTES } from "../../../constants/editorial";
import { activityCategories, activityPath } from "../../../data/activities";

export default function ActivitiesSection() {
  return (
    <section className="bg-brand-light py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Nos activités
            </h2>
            <p className="mt-3 text-lg leading-8 text-gray-600">
              Au-delà des vérifications, SaoCheck agit sur le terrain pour
              renforcer l'esprit critique.
            </p>
          </div>

          <Link
            to={ROUTES.activites}
            className="inline-flex shrink-0 items-center font-medium text-brand-red hover:text-red-700"
          >
            Toutes nos activités
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {activityCategories.slice(0, 4).map((activity) => (
            <li key={activity.slug}>
              <Link
                to={activityPath(activity.slug)}
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span
                  className="absolute inset-x-0 top-0 h-1 bg-brand-red"
                  aria-hidden="true"
                />

                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-red text-white"
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-[26px]">
                    {activity.icon}
                  </span>
                </span>

                <h3 className="mt-5 font-display text-lg font-bold text-gray-900">
                  {activity.title}
                </h3>
                <p className="mt-2 flex-grow text-sm leading-6 text-gray-600">
                  {activity.description}
                </p>

                <span className="mt-5 inline-flex items-center text-sm font-semibold text-brand-red">
                  En savoir plus
                  <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
