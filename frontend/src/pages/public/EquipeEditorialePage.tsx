import { useState } from "react";
import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import { ROUTES } from "../../constants/editorial";
import {
  TEAM_ROLE_LABELS,
  TEAM_ROLE_ORDER,
  teamMembers,
  type TeamMember,
  type TeamRole,
} from "../../data/editorialTeam";

const avatarTones = ["bg-brand-red", "bg-gray-800", "bg-red-900", "bg-gray-600"];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function MemberCard({ member, index }: { member: TeamMember; index: number }) {
  return (
    <article className="group relative h-full overflow-hidden rounded-2xl border border-gray-200 bg-white px-6 pb-8 pt-12 text-center shadow-sm transition duration-300 hover:-translate-y-2 hover:shadow-2xl">
      {/* Liseré supérieur : gris, rouge au survol */}
      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-2.5 bg-gray-100 transition-colors duration-300 group-hover:bg-brand-red" />

      {member.photo ? (
        <img
          src={member.photo}
          alt={`Portrait de ${member.name}`}
          className="mx-auto h-28 w-28 rounded-full object-cover shadow-md transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      ) : (
        <div
          aria-hidden="true"
          className={`mx-auto flex h-28 w-28 items-center justify-center rounded-full text-3xl font-bold text-white shadow-md transition-transform duration-500 group-hover:scale-105 ${
            avatarTones[index % avatarTones.length]
          }`}
        >
          {initials(member.name)}
        </div>
      )}

      <h3 className="mt-6 font-display text-lg font-bold text-brand-red">{member.name}</h3>
      <p className="mt-2 text-sm font-bold italic text-gray-900">{member.expertise}</p>
      <p className="mt-0.5 text-sm text-gray-900">{member.title}</p>
      <p className="mx-auto mt-5 max-w-[16rem] text-xs leading-5 text-gray-500">{member.bio}</p>
    </article>
  );
}

export default function EquipeEditorialePage() {
  const [role, setRole] = useState<TeamRole | "all">("all");

  const visible =
    role === "all" ? teamMembers : teamMembers.filter((member) => member.role === role);

  const stats = [
    { value: teamMembers.length, label: "membres" },
    { value: teamMembers.filter((m) => m.role === "fact-checker").length, label: "fact-checkers" },
    { value: teamMembers.filter((m) => m.role === "editeur").length, label: "éditeurs" },
    { value: teamMembers.filter((m) => m.role === "redacteur-en-chef").length, label: "rédaction en chef" },
  ];

  const tabs: { key: TeamRole | "all"; label: string }[] = [
    { key: "all", label: "Toute l'équipe" },
    ...TEAM_ROLE_ORDER.map((key) => ({ key, label: TEAM_ROLE_LABELS[key] })),
  ];

  return (
    <AboutShell
      title="Équipe éditoriale"
      subtitle="Les personnes qui jouent un rôle significatif dans la production éditoriale de SaoCheck."
    >
      {teamMembers.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-10 text-center text-sm leading-6 text-gray-600">
          La présentation de l'équipe éditoriale sera publiée prochainement. En
          attendant, consultez notre{" "}
          <Link to={ROUTES.saocheckWenaklabs} className="font-semibold text-brand-red hover:underline">
            organisation éditoriale
          </Link>
          .
        </p>
      ) : (
        <>
          {/* Chiffres */}
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="group relative overflow-hidden rounded-2xl bg-gray-50 px-5 py-6 text-center ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <span aria-hidden="true" className="absolute inset-0 origin-bottom scale-y-0 bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-y-100" />
                <dd className="relative font-display text-4xl font-extrabold text-gray-900 transition-colors duration-500 group-hover:text-white">
                  {stat.value}
                </dd>
                <dt className="relative mt-1 text-xs font-medium text-gray-500 transition-colors duration-500 group-hover:text-white/85">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>

          {/* Membres */}
          <section>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <SectionTitle title="Notre équipe" />
              <div role="group" aria-label="Filtrer par rôle" className="flex flex-wrap gap-2">
                {tabs.map((tab) => {
                  const active = tab.key === role;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRole(tab.key)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${
                        active
                          ? "bg-gray-900 text-white shadow-lg"
                          : "bg-gray-100 text-gray-700 hover:-translate-y-0.5 hover:bg-gray-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {visible.map((member, index) => (
                <li key={member.name}>
                  <MemberCard member={member} index={index} />
                </li>
              ))}
            </ul>
          </section>

          {/* Du fact-checker à la publication */}
          <section>
            <SectionTitle
              title="De la vérification à la publication"
              subtitle="Chaque vérification passe par trois niveaux de responsabilité avant d'être mise en ligne."
            />
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {TEAM_ROLE_ORDER.slice().reverse().map((key, index) => (
                <li key={key}>
                  <div className="group relative h-full overflow-hidden rounded-2xl bg-gray-50 p-6 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                    <span aria-hidden="true" className="absolute inset-0 translate-y-full bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:translate-y-0" />
                    <span className="relative font-display text-4xl font-extrabold text-gray-300 transition-colors duration-500 group-hover:text-white/50">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="relative mt-2 font-display text-lg font-bold text-gray-900 transition-colors duration-500 group-hover:text-white">
                      {TEAM_ROLE_LABELS[key]}
                    </h3>
                    <p className="relative mt-1 text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                      {key === "fact-checker" && "Recherche les preuves, consulte les sources et vérifie l'affirmation."}
                      {key === "editeur" && "Relit la vérification, contrôle les sources et valide les conclusions."}
                      {key === "redacteur-en-chef" && "Garantit la rigueur, l'équité et l'indépendance éditoriale avant publication."}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* Contact */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-8 text-white shadow-xl sm:p-10">
            <span aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold">Une question à la rédaction ?</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">
                  Journalistes, médias ou lecteurs : écrivez à l'équipe éditoriale.
                </p>
              </div>
              <Link
                to={`${ROUTES.contact}?motif=editorial`}
                className="group inline-flex w-fit items-center gap-3 rounded-full bg-white py-1.5 pl-7 pr-1.5 text-sm font-semibold text-brand-red shadow-lg transition duration-300 hover:-translate-y-0.5"
              >
                Contacter la rédaction
                <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-red text-white transition-transform duration-300 group-hover:translate-x-1">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </div>
          </section>
        </>
      )}
    </AboutShell>
  );
}
