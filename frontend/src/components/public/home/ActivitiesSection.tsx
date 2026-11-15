import { Link } from "react-router-dom";
import { ROUTES } from "../../../constants/editorial";
import { activityPath, useActivityCategories, type ActivityCategory } from "../../../data/activities";
import { useTr } from "../../editor/useTr";
import { Reveal } from "../motion";
import SectionHeading from "./SectionHeading";
import { ArrowRightIcon, PillLink } from "../ui";
import PortalIcon from "../../ui/PortalIcon";

type Tr = (key: string, fallback: string) => string;

// Lien de bas de carte : nombre d'activités publiées, sinon « En savoir plus ».
function activityLinkLabel(activity: ActivityCategory, tr: Tr): string {
  const count = activity.items.length;
  if (count === 0) return tr("portal.home.activities.more", "En savoir plus");
  return `${count} ${count > 1 ? tr("portal.home.activities.many", "activités") : tr("portal.home.activities.one", "activité")}`;
}

export default function ActivitiesSection() {
  const tr = useTr();
  const activityCategories = useActivityCategories();

  return (
    <section className="relative overflow-hidden bg-brand-light px-5 py-16 sm:py-24 lg:px-[2.375rem]">
      {/* Anneaux décoratifs */}
      <span aria-hidden="true" className="pt-float-slow absolute -left-10 top-12 h-36 w-36 rounded-full border-[1rem] border-white/70" />
      <span aria-hidden="true" className="pt-float absolute -bottom-16 right-10 h-52 w-52 rounded-full bg-white/50" />

      <div className="relative mx-auto max-w-[100rem]">
        <SectionHeading
          eyebrow={tr("portal.home.activities.eyebrow", "Ce que nous faisons")}
          title={tr("portal.home.activities.title", "Nos activités")}
          subtitle={tr(
            "portal.home.activities.subtitle",
            "Au-delà des vérifications, SaoCheck agit auprès du public et des organisations pour renforcer l'esprit critique.",
          )}
        />

        <ul className="mt-14 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-5">
          {activityCategories.map((activity, index) => (
            <Reveal as="li" key={activity.slug} delay={index * 80}>
              <Link
                to={activityPath(activity.slug)}
                className="group relative flex h-full min-h-[19rem] flex-col overflow-hidden rounded-xl bg-white p-5 shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
              >
                {/* Remplissage rouge qui monte au survol */}
                <span
                  aria-hidden="true"
                  className="absolute inset-0 translate-y-full bg-gradient-to-b from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:translate-y-0"
                />
                <span className="relative flex items-start justify-between">
                  <span
                    aria-hidden="true"
                    className="flex h-14 w-14 items-center justify-center rounded-lg bg-brand-light text-brand-red transition duration-500 group-hover:rotate-6 group-hover:bg-white"
                  >
                    <PortalIcon name={activity.icon} className="text-[1.75rem]" />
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
                  {activityLinkLabel(activity, tr)}
                  <ArrowRightIcon className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1.5" />
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>

        <p className="mt-12 text-center">
          <PillLink to={ROUTES.activites}>{tr("portal.home.activities.cta", "Toutes nos activités")}</PillLink>
        </p>
      </div>
    </section>
  );
}
