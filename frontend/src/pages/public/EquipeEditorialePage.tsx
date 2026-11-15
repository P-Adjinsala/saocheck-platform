import { useState } from "react";
import { Link } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import { ROUTES } from "../../constants/editorial";
import TeamMemberCard from "../../components/public/about/TeamMemberCard";
import { Reveal } from "../../components/public/motion";
import StatTiles from "../../components/public/section/StatTiles";
import { PillLink } from "../../components/public/ui";
import { equipeContent } from "../../content/public/equipe";
import { TEAM_FILTER_ORDER, TEAM_ROLE_LABELS, TEAM_ROLE_ORDER, useTeamMembers, type TeamRole } from "../../data/editorialTeam";
import { useLocalized } from "../../i18n/localized";

const ALL = "all";

export default function EquipeEditorialePage() {
  const c = useLocalized(equipeContent);
  const roleLabels = useLocalized(TEAM_ROLE_LABELS);
  const teamMembers = useTeamMembers();
  const [role, setRole] = useState<TeamRole | typeof ALL>(ALL);

  const visible = role === ALL ? teamMembers : teamMembers.filter((member) => member.role === role);
  const countRole = (key: TeamRole) => teamMembers.filter((member) => member.role === key).length;

  // Seuls les rôles réellement occupés apparaissent dans les chiffres et les filtres.
  const presentRoles = TEAM_FILTER_ORDER.filter((key) => countRole(key) > 0);
  const stats = [
    { value: teamMembers.length, label: c.stats.members },
    ...presentRoles.map((key) => ({ value: countRole(key), label: roleLabels[key] })),
  ];

  const tabs: { key: TeamRole | typeof ALL; label: string }[] = [
    { key: ALL, label: c.allTeam },
    ...presentRoles.map((key) => ({ key, label: roleLabels[key] })),
  ];

  return (
    <AboutShell title={c.title} subtitle={c.subtitle}>
      {teamMembers.length === 0 ? (
        <p className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-10 text-center text-sm leading-6 text-gray-600">
          {c.emptyBefore}
          <Link to={ROUTES.saocheckWenaklabs} className="font-semibold text-brand-red hover:underline">
            {c.emptyLink}
          </Link>
          {c.emptyAfter}
        </p>
      ) : (
        <>
          {/* Chiffres */}
          <StatTiles stats={stats} />

          {/* Membres */}
          <section>
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <SectionTitle title={c.teamTitle} />
              <div role="group" aria-label={c.filterLabel} className="flex flex-wrap gap-2">
                {tabs.map((tab) => {
                  const active = tab.key === role;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRole(tab.key)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition duration-300 ${
                        active ? "bg-gray-900 text-white shadow-lg" : "bg-gray-100 text-gray-700 hover:-translate-y-0.5 hover:bg-gray-200"
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {visible.map((member, index) => (
                <Reveal as="li" key={member.id} delay={(index % 3) * 80}>
                  <TeamMemberCard member={member} />
                </Reveal>
              ))}
            </ul>
          </section>

          {/* Du fact-checker à la publication */}
          <section>
            <SectionTitle title={c.processTitle} subtitle={c.processSubtitle} />
            <ol className="mt-8 grid gap-4 md:grid-cols-3">
              {[...TEAM_ROLE_ORDER].reverse().map((key, index) => (
                <Reveal as="li" key={key} delay={index * 100}>
                  <div className="group relative h-full overflow-hidden rounded-lg bg-gray-50 p-6 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1.5 hover:shadow-xl">
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 translate-y-full bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:translate-y-0"
                    />
                    <span className="relative font-display text-4xl font-extrabold text-gray-300 transition-colors duration-500 group-hover:text-white/50">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="relative mt-2 font-display text-lg font-bold text-gray-900 transition-colors duration-500 group-hover:text-white">
                      {roleLabels[key]}
                    </h3>
                    <p className="relative mt-1 text-sm leading-6 text-gray-600 transition-colors duration-500 group-hover:text-white/90">
                      {c.roleDescriptions[key]}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </section>

          {/* Contact */}
          <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 to-gray-700 p-8 text-white shadow-xl sm:p-10">
            <span aria-hidden="true" className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[1.5rem] border-white/10" />
            <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h2 className="font-display text-2xl font-extrabold">{c.contactTitle}</h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-white/85">{c.contactText}</p>
              </div>
              <PillLink to={`${ROUTES.contact}?motif=editorial`} variant="light">
                {c.contactCta}
              </PillLink>
            </div>
          </section>
        </>
      )}
    </AboutShell>
  );
}
