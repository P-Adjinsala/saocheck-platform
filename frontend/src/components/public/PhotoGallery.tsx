import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { galleryContent, type Photo } from "../../data/activityPhotos";
import { useLocalized } from "../../i18n/localized";
import { Reveal } from "./motion";

/**
 * Galerie de photos. À partir de cinq photos : une grande à gauche et des vignettes autour ; en dessous,
 * des colonnes égales. Un clic ouvre la visionneuse
 * (flèches du clavier pour passer d'une photo à l'autre, Échap pour fermer).
 */
export default function PhotoGallery({ photos, title, max }: { photos: Photo[]; title?: string; max?: number }) {
  const c = useLocalized(galleryContent);
  const [open, setOpen] = useState<number | null>(null);
  if (photos.length === 0) return null;
  const shown = max ? photos.slice(0, max) : photos;
  const hidden = photos.length - shown.length;
  const mosaic = shown.length >= 5;
  const columns = mosaic
    ? "lg:grid-cols-4 lg:[grid-auto-rows:11rem]"
    : ["", "lg:grid-cols-1", "lg:grid-cols-2", "lg:grid-cols-3", "lg:grid-cols-4"][shown.length];

  return (
    <section aria-label={title ?? c.title}>
      <div className="flex items-end justify-between gap-4 border-b border-gray-200 pb-3">
        <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900">{title ?? c.title}</h2>
        <span className="text-xs font-semibold text-gray-500">{c.count(photos.length)}</span>
      </div>
      <ul className={`mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 ${columns}`}>
        {shown.map((photo, index) => {
          const big = mosaic && index === 0;
          const last = index === shown.length - 1 && hidden > 0;
          return (
            <Reveal as="li" key={photo.name} delay={(index % 4) * 60} className={big ? "col-span-2 row-span-2" : ""}>
              <button
                type="button"
                onClick={() => setOpen(index)}
                aria-label={c.open(photo.alt)}
                className={`group relative block w-full overflow-hidden bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 aspect-[4/3] ${mosaic ? "lg:aspect-auto lg:h-full" : ""}`}
              >
                <img
                  src={big ? photo.src : photo.thumb}
                  alt=""
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <span aria-hidden="true" className="absolute inset-0 bg-gray-900/0 transition duration-300 group-hover:bg-gray-900/20" />
                <span
                  aria-hidden="true"
                  className="absolute bottom-3 end-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-gray-900 opacity-0 shadow transition duration-300 group-hover:opacity-100"
                >
                  <i className="fa-solid fa-expand text-xs" />
                </span>
                {last && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 flex items-center justify-center bg-gray-900/60 font-display text-2xl font-bold text-white"
                  >
                    +{hidden}
                  </span>
                )}
              </button>
            </Reveal>
          );
        })}
      </ul>
      {open !== null && <Lightbox photos={photos} index={open} onChange={setOpen} onClose={() => setOpen(null)} />}
    </section>
  );
}

function Lightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: Photo[];
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
}) {
  const c = useLocalized(galleryContent);
  const closeRef = useRef<HTMLButtonElement>(null);
  const photo = photos[index];
  const go = useCallback((step: number) => onChange((index + step + photos.length) % photos.length), [index, photos.length, onChange]);

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      else if (event.key === "ArrowRight") go(document.dir === "rtl" ? -1 : 1);
      else if (event.key === "ArrowLeft") go(document.dir === "rtl" ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  const control =
    "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white hover:text-gray-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={photo.alt}
      className="pt-fade fixed inset-0 z-[100] flex flex-col bg-gray-950/95 p-4 sm:p-8"
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <div className="flex items-center justify-between text-sm text-white/70">
        <span>{c.position(index + 1, photos.length)}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label={c.close} className={control}>
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center gap-3"
        onClick={(event) => event.target === event.currentTarget && onClose()}
      >
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => go(-1)}
            aria-label={c.previous}
            className={`${control} shrink-0 max-sm:absolute max-sm:start-0 max-sm:z-10`}
          >
            <i className="fa-solid fa-chevron-left rtl:rotate-180" aria-hidden="true" />
          </button>
        )}
        <figure className="flex max-h-full min-h-0 min-w-0 flex-col items-center">
          <img
            key={photo.name}
            src={photo.src}
            alt={photo.alt}
            className="pt-fade max-h-[78vh] min-h-0 max-w-full object-contain shadow-2xl"
          />
          <figcaption className="mt-3 max-w-2xl text-center text-sm leading-6 text-white/80">{photo.alt}</figcaption>
        </figure>
        {photos.length > 1 && (
          <button
            type="button"
            onClick={() => go(1)}
            aria-label={c.next}
            className={`${control} shrink-0 max-sm:absolute max-sm:end-0 max-sm:z-10`}
          >
            <i className="fa-solid fa-chevron-right rtl:rotate-180" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>,
    document.body,
  );
}
