import { Link } from "react-router-dom";
import ArrowRight from "../../ui/ArrowRight";
import { ROUTES } from "../../../constants/editorial";
import { mediaResources, resourcePath } from "../../../data/mediaResources";

export default function MediaEducationSection() {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            {/* Titre sur une seule ligne à partir de lg */}
            <h2 className="font-display text-2xl font-extrabold text-gray-900 sm:text-3xl lg:whitespace-nowrap lg:text-4xl">
              Éducation aux médias et à l'information
            </h2>
            <p className="mt-3 max-w-2xl text-lg leading-8 text-gray-600">
              Mieux s'informer, c'est aussi apprendre à vérifier : une
              information, une image, une vidéo ou une source.
            </p>
          </div>

          <Link
            to={ROUTES.education}
            className="inline-flex shrink-0 items-center font-medium text-brand-red hover:text-red-700"
          >
            Toutes les ressources
            <ArrowRight className="ml-1 h-4 w-4" />
          </Link>
        </div>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {mediaResources.slice(0, 6).map((resource) => (
            <li key={resource.slug}>
              <Link
                to={resourcePath(resource.slug)}
                className="group flex h-full flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-brand-red/40 hover:shadow-lg"
              >
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-light text-brand-red transition-colors group-hover:bg-brand-red group-hover:text-white"
                  aria-hidden="true"
                >
                  <span className="material-symbols-outlined text-[26px]">
                    {resource.icon}
                  </span>
                </span>

                <h3 className="mt-5 font-display text-lg font-bold text-gray-900">
                  {resource.title}
                </h3>
                <p className="mt-2 flex-grow text-sm leading-6 text-gray-600">
                  {resource.description}
                </p>

                <span className="mt-5 inline-flex items-center text-sm font-semibold text-brand-red">
                  Lire le guide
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
