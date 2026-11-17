import CardVisual from "../CardVisual";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES, useEditorialVocabulary } from "../../../constants/editorial";
import { useFormatDate } from "../../../i18n/localized";
import { useLatestFactChecks } from "../../../services/factChecks";
import type { FactCheckCard } from "../../../types/factCheck";
import { CardSkeletons, LoadError } from "../DataState";
import { useTr } from "../../editor/useTr";
import { Reveal } from "../motion";
import SectionHeading from "./SectionHeading";
import { ArrowUpRightIcon, PillLink } from "../ui";

const ALL = "all";

// Carte : le bas se remplit de gris foncé au survol, la carte se soulève, l'image zoome.
function VerificationCard({ item }: { item: FactCheckCard }) {
  const { verdictsByKey, thematiquesByKey } = useEditorialVocabulary();
  const formatDate = useFormatDate();
  const verdict = verdictsByKey[item.verdict];

  return (
    <Link
      to={`${ROUTES.verifications}/${item.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-gray-200 transition duration-300 hover:-translate-y-2 hover:shadow-2xl"
    >
      <span className="relative block aspect-[16/10] overflow-hidden bg-brand-light">
        <CardVisual
          image={item.image}
          alt={item.imageAlt}
          lang={item.lang}
          thematique={item.thematique}
          verdict={item.verdict}
          imageClassName="transition-transform duration-700 group-hover:scale-110"
        />
        {verdict && (
          <span className={`absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold shadow-sm ${verdict.className}`}>
            {verdict.label}
          </span>
        )}
      </span>

      <span className="relative flex flex-1 flex-col overflow-hidden px-6 pb-5 pt-5">
        <span
          aria-hidden="true"
          className="absolute inset-0 translate-y-full bg-gradient-to-br from-gray-800 to-gray-900 transition-transform duration-500 ease-out group-hover:translate-y-0"
        />
        <span className="relative text-xs font-medium text-gray-500 transition-colors duration-500 group-hover:text-white/80">
          {thematiquesByKey[item.thematique]?.label}
        </span>
        <span
          lang={item.lang}
          className="relative mt-2 line-clamp-2 font-display text-lg font-bold leading-6 text-gray-900 transition-colors duration-500 group-hover:text-white"
        >
          {item.title}
        </span>
        <span
          lang={item.lang}
          className="relative mt-2 line-clamp-3 text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90"
        >
          {item.excerpt}
        </span>
        <span className="relative mt-auto flex items-center justify-between pt-5">
          <time dateTime={item.publishedAt} className="text-xs text-gray-500 transition-colors duration-500 group-hover:text-white/80">
            {formatDate(item.publishedAt)}
          </time>
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white transition duration-500 group-hover:rotate-45 group-hover:bg-white group-hover:text-brand-red"
          >
            <ArrowUpRightIcon />
          </span>
        </span>
      </span>
    </Link>
  );
}

export default function LatestVerificationsSection() {
  const tr = useTr();
  const { verdicts } = useEditorialVocabulary();
  const { items: latest, loading, error, reload } = useLatestFactChecks(6);
  const [active, setActive] = useState<string>(ALL);

  // Onglets : « Toutes » puis uniquement les verdicts présents parmi les dernières vérifications.
  const countFor = (key: string) => latest.filter((item) => item.verdict === key).length;
  const tabs = [
    { key: ALL, label: tr("portal.home.latest.all", "Toutes"), count: latest.length },
    ...verdicts
      .filter((verdict) => countFor(verdict.key) > 0)
      .map((verdict) => ({
        key: verdict.key,
        label: verdict.label,
        count: countFor(verdict.key),
      })),
  ];
  const visible = active === ALL ? latest : latest.filter((item) => item.verdict === active);

  return (
    <section className="relative overflow-hidden bg-white px-5 py-16 sm:py-24 lg:px-[2.375rem]">
      <span aria-hidden="true" className="absolute -right-24 top-10 h-72 w-72 rounded-full border-[1.75rem] border-brand-red/5" />

      <div className="relative mx-auto max-w-[100rem]">
        <SectionHeading
          eyebrow={tr("portal.home.latest.eyebrow", "À la une")}
          title={tr("portal.home.latest.title", "Dernières vérifications")}
          subtitle={tr(
            "portal.home.latest.subtitle",
            "Les informations que nous avons examinées récemment, avec le verdict, les sources et la démarche suivie.",
          )}
        />

        {latest.length > 0 && (
          <Reveal delay={100}>
            <div
              role="group"
              aria-label={tr("portal.home.latest.filter", "Filtrer par verdict")}
              className="mt-10 flex flex-wrap items-center justify-center gap-2"
            >
              {tabs.map((tab) => {
                const isActive = tab.key === active;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActive(tab.key)}
                    className={`inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition duration-300 ${
                      isActive ? "bg-gray-900 text-white shadow-lg" : "bg-gray-100 text-gray-700 hover:-translate-y-0.5 hover:bg-gray-200"
                    }`}
                  >
                    {tab.label}
                    <span className={`rounded-full px-2 py-0.5 text-[0.6875rem] ${isActive ? "bg-white/20" : "bg-white text-gray-500"}`}>
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>
        )}

        {error ? (
          <LoadError onRetry={reload} className="mt-12" />
        ) : loading ? (
          <CardSkeletons count={6} className="mt-12" />
        ) : visible.length > 0 ? (
          <ul className="mt-12 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((item, index) => (
              <Reveal as="li" key={item.slug} delay={(index % 3) * 100}>
                <VerificationCard item={item} />
              </Reveal>
            ))}
          </ul>
        ) : (
          <p className="mt-12 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center text-sm text-gray-500">
            {tr("portal.home.latest.empty", "Aucune vérification n'est encore publiée.")}
          </p>
        )}

        <p className="mt-12 text-center">
          <PillLink to={ROUTES.verifications}>{tr("portal.home.latest.cta", "Voir toutes les vérifications")}</PillLink>
        </p>
      </div>
    </section>
  );
}
