import { usePortalCommon } from "../../../content/public/common";
import type { TeamMember } from "../../../data/editorialTeam";

const AVATAR_TONES = ["bg-brand-red", "bg-gray-800", "bg-red-900", "bg-gray-600"];

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");
}

/**
 * Carte d'un membre de l'équipe éditoriale (page « Qui sommes-nous ? » et page « Équipe éditoriale »).
 * La couleur de l'avatar dépend de la place du membre dans l'équipe, pas de sa position à l'écran :
 * elle ne change donc pas quand la liste est filtrée.
 */
export default function TeamMemberCard({ member }: { member: TeamMember }) {
  const common = usePortalCommon();
  const tone = AVATAR_TONES[member.order % AVATAR_TONES.length];

  return (
    <article className="group relative h-full overflow-hidden rounded-lg border border-gray-200 bg-white px-6 pb-8 pt-12 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl">
      {/* Liseré supérieur : gris, rouge au survol */}
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-2.5 bg-gray-100 transition-colors duration-300 group-hover:bg-brand-red"
      />

      {member.photo ? (
        <img
          src={member.photo}
          alt={common.portraitOf(member.name)}
          className="mx-auto h-32 w-32 rounded-full object-cover object-top shadow-md ring-4 ring-gray-100 transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div
          aria-hidden="true"
          className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full text-3xl font-bold text-white shadow-md transition-transform duration-500 group-hover:scale-105 ${tone}`}
        >
          {initials(member.name)}
        </div>
      )}

      <h3 className="mt-6 font-display text-lg font-bold text-brand-red">{member.name}</h3>
      <p className="mt-2 text-sm font-bold italic text-gray-900">{member.expertise}</p>
      <p className="mt-0.5 text-sm text-gray-900">{member.title}</p>
      <p className="mx-auto mt-5 max-w-[24rem] text-sm leading-6 text-gray-600">{member.bio}</p>
    </article>
  );
}
