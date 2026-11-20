import type { MediaResource } from "../../data/mediaResources";
import PortalIcon from "../ui/PortalIcon";
import { MEDIA_TONE } from "./mediaTone";

/*
 * Visuel d'un cours de l'espace EMI (cartes, bandeaux, listes).
 * Avec une image à la une : la photo, et une pastille aux couleurs de la rubrique avec l'icône du cours.
 * Sans image : le dégradé de la rubrique et l'icône, comme avant.
 * Décoratif : le titre du cours, à côté, porte l'information.
 */
export default function CourseVisual({
  resource,
  className = "",
  badge = "md",
  zoom = false,
}: {
  resource: MediaResource;
  className?: string;
  /** Taille de la pastille sur la photo ; « none » pour les vignettes. */
  badge?: "md" | "sm" | "none";
  /** Léger zoom de la photo au survol de la carte (classe group). */
  zoom?: boolean;
}) {
  const tone = MEDIA_TONE[resource.category];
  if (!resource.image?.url) {
    return (
      <span aria-hidden="true" className={`relative flex items-center justify-center overflow-hidden bg-gradient-to-br ${tone} ${className}`}>
        <span className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-white/10" />
        <PortalIcon name={resource.icon} className="relative text-white" style={{ fontSize: "inherit" }} />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={`relative block overflow-hidden bg-gray-200 ${className}`}>
      <img
        src={resource.image.url}
        alt=""
        loading="lazy"
        className={`absolute inset-0 h-full w-full object-cover ${zoom ? "transition-transform duration-500 group-hover:scale-105" : ""}`}
      />
      {badge !== "none" && (
        <span
          className={`absolute bottom-3 start-3 flex items-center justify-center rounded-lg bg-gradient-to-br text-white shadow-lg ring-2 ring-white/80 ${tone} ${
            badge === "sm" ? "h-8 w-8" : "h-11 w-11"
          }`}
        >
          <PortalIcon name={resource.icon} style={{ fontSize: badge === "sm" ? 18 : 24 }} />
        </span>
      )}
    </span>
  );
}
