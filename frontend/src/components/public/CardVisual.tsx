import { useEditorialVocabulary } from "../../constants/editorial";
import VerdictStamp from "./VerdictStamp";

/* ================================================================== */
/* Image d'une carte de vérification                                   */
/* ------------------------------------------------------------------ */
/* Affiche l'image de l'article, avec le tampon du verdict posé en     */
/* haut à droite, ou, à défaut, un visuel gris sobre (tampon du        */
/* verdict, ou icône de la thématique et nom du site).                 */
/* Le parent fixe la taille (aspect-*, h-*, w-*) et l'arrondi.          */
/* ================================================================== */

const THEMATIQUE_ICONS: Record<string, string> = {
  "politique-gouvernance": "fa-landmark",
  sante: "fa-heart-pulse",
  economie: "fa-chart-line",
  education: "fa-graduation-cap",
  securite: "fa-shield-halved",
  "environnement-climat": "fa-leaf",
  societe: "fa-people-group",
  "droits-humains": "fa-scale-balanced",
  conflits: "fa-dove",
  elections: "fa-check-to-slot",
  genre: "fa-venus-mars",
};

function thematiqueIcon(key?: string): string {
  return (key && THEMATIQUE_ICONS[key]) || "fa-magnifying-glass";
}

export default function CardVisual({
  image,
  alt = "",
  lang,
  thematique,
  verdict,
  compact = false,
  imageClassName = "",
}: {
  image?: string | null;
  alt?: string;
  lang?: string;
  thematique?: string;
  /** Clé du verdict : son tampon s'affiche sur l'image, ou seul sans image. */
  verdict?: string;
  /** Petite vignette : icône seule, sans le nom du site. */
  compact?: boolean;
  /** Effet de survol de l'image (zoom), transmis tel quel. */
  imageClassName?: string;
}) {
  const { verdictsByKey } = useEditorialVocabulary();
  const stamp = !compact && verdict ? verdictsByKey[verdict] : undefined;
  if (image) {
    return (
      <span className="relative block h-full w-full overflow-hidden">
        <img src={image} alt={alt} lang={lang} loading="lazy" className={`h-full w-full object-cover ${imageClassName}`} />
        {/* Le tampon du verdict reste visible, posé sur l'image */}
        {stamp && (
          <VerdictStamp
            verdict={stamp.key}
            label={stamp.label}
            title=""
            className="pointer-events-none absolute right-3 top-3 h-[40%] max-h-32 w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,0.35)] transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
          />
        )}
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="relative flex h-full w-full flex-col items-center justify-center gap-2 overflow-hidden bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300"
    >
      <span className="absolute -right-8 -top-8 h-32 w-32 rounded-full border-[1.25rem] border-white/40" />
      <span className="absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-white/30" />
      {stamp ? (
        <VerdictStamp
          verdict={stamp.key}
          label={stamp.label}
          title=""
          className="relative h-[62%] max-h-36 w-auto transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-105"
        />
      ) : (
        <>
          <i
            className={`fa-solid ${thematiqueIcon(thematique)} relative text-gray-500 transition-transform duration-500 group-hover:scale-110 ${
              compact ? "text-xl" : "text-4xl"
            }`}
          />
          {!compact && (
            <span className="relative font-display text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">SaoCheck</span>
          )}
        </>
      )}
    </span>
  );
}
