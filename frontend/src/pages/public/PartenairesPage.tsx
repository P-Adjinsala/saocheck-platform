import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import FillCard from "../../components/public/about/FillCard";
import { Reveal } from "../../components/public/motion";
import { PillLink } from "../../components/public/ui";
import { ROUTES } from "../../constants/editorial";
import { partenairesContent } from "../../content/public/partenaires";
import { activityPath, useActivityCategories } from "../../data/activities";
import { partners } from "../../data/partners";
import { PAGE_PHOTOS, usePhotos } from "../../data/activityPhotos";
import PhotoGallery from "../../components/public/PhotoGallery";
import { useLocalized } from "../../i18n/localized";
import PortalIcon from "../../components/ui/PortalIcon";

// La liste se renseigne dans data/partners.ts, uniquement avec des partenaires validés
// (cahier, sections 26.2 et 55). Les textes de la page sont dans content/public/partenaires.ts.
export default function PartenairesPage() {
  const c = useLocalized(partenairesContent);
  const activityCategories = useActivityCategories();
  const photos = usePhotos(PAGE_PHOTOS.partenaires);

  return (
    <AboutShell title={c.title} subtitle={c.subtitle} image={photos[0]?.src}>
      {/* Liste des partenaires */}
      <section>
        <SectionTitle title={c.listTitle} subtitle={c.listSubtitle} />

        {partners.length > 0 ? (
          <ul className="mt-8 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
            {partners.map((partner, index) => (
              <Reveal as="li" key={partner.name} delay={(index % 4) * 80}>
                {(() => {
                  const box =
                    "group flex h-32 items-center justify-center rounded-lg bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:bg-white hover:shadow-xl";
                  const logo = (
                    <img
                      src={partner.logo}
                      alt={partner.name}
                      className="max-h-full w-auto object-contain opacity-70 grayscale transition duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                      loading="lazy"
                    />
                  );
                  return partner.url ? (
                    <a href={partner.url} target="_blank" rel="noopener noreferrer" title={partner.name} className={box}>
                      {logo}
                    </a>
                  ) : (
                    <div className={box} title={partner.name}>
                      {logo}
                    </div>
                  );
                })()}
              </Reveal>
            ))}
          </ul>
        ) : (
          <Reveal className="relative mt-8 overflow-hidden rounded-xl border border-dashed border-gray-300 bg-gray-50 px-6 py-14 text-center">
            <span
              aria-hidden="true"
              className="pt-float-slow absolute -left-10 -top-10 h-36 w-36 rounded-full border-[1rem] border-brand-red/10"
            />
            <span aria-hidden="true" className="pt-float absolute -bottom-12 -right-8 h-40 w-40 rounded-full bg-brand-red/5" />
            <span
              aria-hidden="true"
              className="relative mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-lg bg-white text-brand-red shadow-md ring-1 ring-gray-200"
            >
              <span className="pt-pulse-ring absolute inset-0 rounded-lg border-2 border-brand-red/30" />
              <PortalIcon name="handshake" className="text-[1.875rem]" />
            </span>
            <p className="relative font-display text-xl font-bold text-gray-900">{c.emptyTitle}</p>
            <p className="relative mx-auto mt-2 max-w-md text-sm leading-6 text-gray-600">{c.emptyText}</p>
            <Link
              to={`${ROUTES.contact}?motif=partenariat`}
              className="relative mt-6 inline-flex rounded-full bg-brand-red px-7 py-2.5 text-sm font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
            >
              {c.proposeCta}
            </Link>
          </Reveal>
        )}
      </section>

      {/* Collaborations en images */}
      <PhotoGallery photos={photos} title={c.photosTitle} />

      {/* Domaines de collaboration */}
      <section>
        <SectionTitle title={c.domainsTitle} subtitle={c.domainsSubtitle} />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activityCategories.slice(0, 4).map((category, index) => (
            <Reveal as="li" key={category.slug} delay={index * 90}>
              <FillCard
                icon={category.icon}
                badge={String(index + 1).padStart(2, "0")}
                title={category.title}
                text={category.description}
                to={activityPath(category.slug)}
              />
            </Reveal>
          ))}
        </ul>
      </section>

      {/* Indépendance */}
      <Reveal
        as="section"
        className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-12"
      >
        <span
          aria-hidden="true"
          className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[1.75rem] border-white/10 motion-safe:animate-spin [animation-duration:60s]"
        />
        <span aria-hidden="true" className="pt-float absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-white/10 blur-xl" />
        <div className="relative max-w-3xl">
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/70">{c.independenceEyebrow}</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold leading-tight sm:text-4xl">{c.independenceTitle}</h2>
          <p className="mt-4 text-base leading-8 text-white/90">{c.independenceText}</p>
          <div className="mt-7">
            <PillLink to={ROUTES.financement} variant="light">
              {c.fundingCta}
            </PillLink>
          </div>
        </div>
      </Reveal>

      {/* Appel à partenariat */}
      <Reveal as="section" className="grid gap-5 md:grid-cols-2">
        <FillCard
          icon="handshake"
          title={c.proposeCard.title}
          text={c.proposeCard.text}
          to={`${ROUTES.contact}?motif=partenariat`}
          direction="left"
        />
        <FillCard icon="newspaper" title={c.pressCard.title} text={c.pressCard.text} to={ROUTES.presse} direction="left" />
      </Reveal>
    </AboutShell>
  );
}
