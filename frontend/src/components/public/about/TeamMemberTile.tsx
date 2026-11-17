import { Link } from "react-router-dom";
import { usePortalCommon } from "../../../content/public/common";
import type { TeamMember } from "../../../data/editorialTeam";

/** Fond du portrait : gris très clairs, légèrement différents d'un membre à l'autre (selon sa place dans l'équipe). */
const PORTRAIT_TONES = ["bg-gray-100", "bg-stone-100", "bg-slate-100", "bg-zinc-100"];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

/** Portrait d'un membre (ou ses initiales s'il n'a pas de photo), sur fond gris clair, avec sa fonction en étiquette. */
export function MemberPortrait({ member, className = "", large = false }: { member: TeamMember; className?: string; large?: boolean }) {
  const common = usePortalCommon();
  const tone = PORTRAIT_TONES[member.order % PORTRAIT_TONES.length];
  return (
    <div className={`relative overflow-hidden rounded-lg ${tone} ${className}`}>
      {member.photo ? (
        <img
          src={member.photo}
          alt={common.portraitOf(member.name)}
          loading="lazy"
          className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        <span
          aria-hidden="true"
          className={`flex h-full w-full items-center justify-center font-display font-bold text-gray-400 ${large ? "text-7xl" : "text-5xl"}`}
        >
          {initials(member.name)}
        </span>
      )}
      <span
        className={`absolute start-3 top-3 max-w-[85%] rounded-md bg-white/95 px-2.5 py-1 font-medium text-gray-800 shadow-sm ${
          large ? "text-xs" : "text-[0.6875rem]"
        }`}
      >
        {member.title}
      </span>
    </div>
  );
}

/**
 * Carte condensée d'un membre : portrait, nom, domaine d'expertise.
 * Sur la page Équipe, un clic met le membre en avant (`onSelect`) ; ailleurs, la carte mène à sa fiche (`to`).
 */
export default function TeamMemberTile({
  member,
  selected = false,
  onSelect,
  to,
  actionLabel,
}: {
  member: TeamMember;
  selected?: boolean;
  onSelect?: () => void;
  to?: string;
  actionLabel: string;
}) {
  const className = `group flex h-full w-full flex-col overflow-hidden rounded-lg bg-white text-start shadow-sm ring-1 transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${
    selected ? "ring-2 ring-gray-900" : "ring-gray-200"
  }`;
  const body = (
    <>
      <MemberPortrait member={member} className="aspect-[5/4] w-full rounded-none" />
      <span className="flex flex-1 flex-col p-5">
        <span className="font-display text-base font-bold text-gray-900">{member.name}</span>
        <span className="mt-1.5 line-clamp-2 text-sm leading-6 text-gray-600">{member.expertise}</span>
        <span
          className={`mt-auto inline-flex items-center gap-1.5 pt-4 text-xs font-bold ${
            selected ? "text-gray-900" : "text-gray-500 transition-colors group-hover:text-brand-red"
          }`}
        >
          <i className={`fa-solid ${selected ? "fa-circle-check" : "fa-arrow-up"} text-[0.625rem]`} aria-hidden="true" />
          {actionLabel}
        </span>
      </span>
    </>
  );
  if (to) {
    return (
      <Link to={to} className={className}>
        {body}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onSelect} aria-pressed={selected} className={className}>
      {body}
    </button>
  );
}
