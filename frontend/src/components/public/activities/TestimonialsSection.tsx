import { Link } from "react-router-dom";
import { ROUTES } from "../../../constants/editorial";
import { activitesContent } from "../../../content/public/activites";
import type { ActivitySlug } from "../../../data/activities";
import type { Photo } from "../../../data/activityPhotos";
import { TESTIMONIALS } from "../../../data/testimonials";
import { useLocalized } from "../../../i18n/localized";
import { Reveal } from "../motion";

/*
 * Section « Témoignages » : une arche de photos d'activités, un titre en deux tons, puis les témoignages
 * réels des participants (data/testimonials.ts). Sans témoignage publié, la section invite à en partager un.
 */

/** Décalage vertical de chaque colonne de l'arche (en rem) : le centre est plus haut que les bords. */
function archOffset(index: number, count: number): number {
  const center = (count - 1) / 2;
  const distance = Math.abs(index - center) / center;
  return Math.round(distance * distance * 7 * 4) / 4;
}

const ARCH_COLUMNS = 10;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

export default function TestimonialsSection({
  photos,
  activity,
  fade = "white",
}: {
  photos: Photo[];
  activity?: ActivitySlug;
  /** Couleur du fond sur lequel l'arche se fond (fond de la carte qui contient la section). */
  fade?: "white" | "gray";
}) {
  const c = useLocalized(activitesContent).testimonials;
  const items = TESTIMONIALS.filter((item) => !activity || !item.activity || item.activity === activity).slice(0, 3);
  // Colonnes de l'arche : deux vignettes chacune, symétriques autour du centre (bords plus bas que le centre).
  let cursor = 0;
  const columns = photos.length
    ? Array.from({ length: ARCH_COLUMNS }, (_, index) => {
        const distance = Math.round(Math.abs(index - (ARCH_COLUMNS - 1) / 2) - 0.5);
        const tiles = [photos[cursor++ % photos.length], photos[cursor++ % photos.length]];
        return { tiles, tall: distance % 2 === 0, offset: archOffset(index, ARCH_COLUMNS) };
      })
    : [];

  return (
    <section aria-label={c.pill} className="overflow-hidden">
      {columns.length > 0 && (
        <div aria-hidden="true" className="relative mx-auto flex max-w-6xl items-start justify-center gap-2.5 sm:gap-3">
          {/* Fondu du bas de l'arche dans le fond de la section */}
          <span
            className={`pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/5 bg-gradient-to-t to-transparent ${
              fade === "white" ? "from-white via-white/80" : "from-gray-50 via-gray-50/80"
            }`}
          />
          {columns.map((column, index) => (
            <Reveal
              key={index}
              delay={Math.abs(index - (ARCH_COLUMNS - 1) / 2) * 60}
              className={`w-[18%] shrink-0 space-y-2.5 sm:w-[9%] sm:space-y-3 ${index < 3 || index > 6 ? "max-sm:hidden" : ""}`}
            >
              <div style={{ marginTop: `${column.offset}rem` }} className="space-y-2.5 sm:space-y-3">
                {column.tiles.map((photo, tileIndex) => (
                  <div
                    key={tileIndex}
                    className={`overflow-hidden rounded-lg bg-gray-100 shadow-sm ${column.tall ? "aspect-[3/4]" : "aspect-square"}`}
                  >
                    <img src={photo.thumb} alt="" loading="lazy" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </Reveal>
          ))}
        </div>
      )}

      <Reveal className="relative z-20 mx-auto -mt-16 max-w-3xl px-5 text-center sm:-mt-24">
        <span className="inline-flex rounded-full bg-white px-4 py-1 text-xs font-semibold text-gray-700 shadow-sm ring-1 ring-gray-200">
          {c.pill}
        </span>
        <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-tight text-gray-900 sm:text-5xl">
          {c.title}
          <span className="block text-gray-400">{c.titleMuted}</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-gray-600">{c.intro}</p>
      </Reveal>

      {items.length > 0 ? (
        <ul className="mx-auto mt-12 grid max-w-6xl gap-10 px-5 md:grid-cols-3">
          {items.map((item, index) => (
            <Reveal as="li" key={item.name} delay={index * 100}>
              <figure>
                <i className="fa-solid fa-quote-left text-xl text-gray-300" aria-hidden="true" />
                <blockquote lang={item.lang} className="mt-3 text-base leading-7 text-gray-700">
                  « {item.quote} »
                </blockquote>
                <figcaption className="mt-5 flex items-center gap-3">
                  {item.photo ? (
                    <img src={item.photo} alt="" className="h-11 w-11 rounded-full object-cover" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-gray-100 text-sm font-bold text-gray-500"
                    >
                      {initials(item.name)}
                    </span>
                  )}
                  <span>
                    <span className="block text-sm font-bold text-gray-900">{item.name}</span>
                    <span className="block text-xs text-gray-500">{item.role}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      ) : (
        <Reveal className="mx-auto mt-8 max-w-xl px-5 text-center">
          <p className="text-sm leading-6 text-gray-500">{c.emptyText}</p>
          <Link
            to={`${ROUTES.contact}?motif=formation`}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-gray-800 hover:shadow-lg"
          >
            {c.cta}
            <i className="fa-solid fa-arrow-right text-xs rtl:rotate-180" aria-hidden="true" />
          </Link>
        </Reveal>
      )}
    </section>
  );
}
