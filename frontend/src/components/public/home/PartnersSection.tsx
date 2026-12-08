import { partners, type Partner } from "../../../data/partners";
import { useTr } from "../../editor/useTr";
import { Reveal } from "../motion";

// Logos des partenaires. La section ne s'affiche que si data/partners.ts n'est pas vide.
export default function PartnersSection() {
  const tr = useTr();
  if (partners.length === 0) return null;

  return (
    <section className="border-t border-gray-100 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-[100rem] px-5 lg:px-[2.375rem]">
        <Reveal as="h2" className="text-center font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">
          {tr("portal.home.partners.title", "Partenaires")}
        </Reveal>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-8">
          {partners.map((partner, index) => (
            <Reveal as="li" key={partner.name} delay={index * 80}>
              {partner.url ? (
                <a href={partner.url} target="_blank" rel="noopener noreferrer" title={partner.name} className="block">
                  <PartnerLogo partner={partner} />
                </a>
              ) : (
                <PartnerLogo partner={partner} />
              )}
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

function PartnerLogo({ partner }: { partner: Partner }) {
  return (
    <img
      alt={partner.name}
      className="h-12 w-auto object-contain grayscale transition duration-300 hover:grayscale-0"
      loading="lazy"
      src={partner.logo}
    />
  );
}
