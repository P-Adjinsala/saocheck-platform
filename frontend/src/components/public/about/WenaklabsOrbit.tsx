import { LOGO_URL } from "../../../constants/brand";
import { usePortalCommon } from "../../../content/public/common";

const SIZES = {
  md: { ring: "h-72 w-72 sm:h-80 sm:w-80", label: "top-7", core: "h-36 w-36 sm:h-40 sm:w-40", logo: "h-8 max-w-[7rem]" },
  lg: {
    ring: "h-[19rem] w-[19rem] sm:h-[22rem] sm:w-[22rem]",
    label: "top-8",
    core: "h-40 w-40 sm:h-44 sm:w-44",
    logo: "h-9 max-w-[8rem]",
  },
} as const;

/**
 * Visuel « SaoCheck, une initiative de WenakLabs » : le logo SaoCheck au centre,
 * dans le cercle WenakLabs, avec une orbite qui tourne lentement.
 * Utilisé sur l'accueil et sur la page « SaoCheck et WenakLabs ».
 */
export default function WenaklabsOrbit({ size = "md", initiativeLabel }: { size?: keyof typeof SIZES; initiativeLabel?: string }) {
  const common = usePortalCommon();
  const s = SIZES[size];
  return (
    <div className={`relative flex items-center justify-center rounded-full border border-white/30 bg-white/10 backdrop-blur-sm ${s.ring}`}>
      {/* Orbite avec point */}
      <span
        aria-hidden="true"
        className="absolute inset-3 rounded-full border border-dashed border-white/25 motion-safe:animate-spin [animation-duration:30s]"
      >
        <span className="absolute -top-1.5 left-1/2 h-3 w-3 -translate-x-1/2 rounded-full bg-white shadow-lg" />
      </span>
      <span className={`absolute rounded-full bg-white/15 px-4 py-1 text-xs font-semibold tracking-wide text-white ${s.label}`}>
        WenakLabs
      </span>

      {/* Petit cercle : SaoCheck */}
      <div
        className={`relative flex flex-col items-center justify-center rounded-full bg-white shadow-2xl ring-8 ring-white/20 transition-transform duration-500 hover:scale-105 ${s.core}`}
      >
        <span aria-hidden="true" className="pt-pulse-ring absolute inset-0 rounded-full border-2 border-white/40" />
        <img src={LOGO_URL} alt="SaoCheck" className={`w-auto object-contain ${s.logo}`} />
        <span className="mt-2 text-[0.6875rem] font-semibold text-gray-500">{initiativeLabel ?? common.initiative}</span>
      </div>
    </div>
  );
}
