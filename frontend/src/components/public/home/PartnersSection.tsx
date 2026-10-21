import { partners } from "../../../data/partners";

export default function PartnersSection() {
  if (partners.length === 0) return null;

  return (
    <section className="border-t border-gray-100 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-center text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Partenaires
        </h2>
        <ul className="mt-8 flex flex-wrap items-center justify-center gap-8">
          {partners.map((partner) => (
            <li key={partner.name}>
              <img
                alt={partner.name}
                className="h-12 w-auto object-contain"
                loading="lazy"
                src={partner.logo}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
