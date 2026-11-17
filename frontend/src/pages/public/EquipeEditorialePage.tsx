import { useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import AboutShell, { SectionTitle } from "../../components/public/about/AboutShell";
import { ROUTES } from "../../constants/editorial";
import TeamMemberTile, { MemberPortrait } from "../../components/public/about/TeamMemberTile";
import { Reveal } from "../../components/public/motion";
import { PillLink } from "../../components/public/ui";
import { equipeContent } from "../../content/public/equipe";
import { TEAM_ROLE_LABELS, TEAM_ROLE_ORDER, useTeamMembers, type TeamMember } from "../../data/editorialTeam";
import { useLocalized } from "../../i18n/localized";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Membre mis en avant : grand portrait à gauche, présentation complète et points clés à droite. */
function FeaturedMember({ member, highlightsTitle }: { member: TeamMember; highlightsTitle: string }) {
  const paragraphs = member.bio.split(/\n\s*\n/).filter(Boolean);
  return (
    <div key={member.id} className="pt-fade grid items-start gap-8 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
      <MemberPortrait member={member} large className="mx-auto aspect-[4/5] w-full max-w-md lg:max-w-none" />
      <div className="lg:py-4">
        <h2 className="font-display text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">{member.name}</h2>
        <p className="mt-2 text-sm font-semibold text-brand-red">{member.title}</p>
        <div className="mt-6 space-y-4 text-[0.95rem] leading-7 text-gray-600">
          {paragraphs.map((paragraph) => (
            <p key={paragraph.slice(0, 40)}>{paragraph}</p>
          ))}
        </div>
        {member.highlights && member.highlights.length > 0 && (
          <>
            <hr className="my-8 border-gray-200" />
            <h3 className="font-display text-xl font-bold text-gray-900">{highlightsTitle}</h3>
            <ul className="mt-4 space-y-3">
              {member.highlights.map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm leading-6 text-gray-700">
                  <i className="fa-solid fa-circle-check mt-1 text-gray-900" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export default function EquipeEditorialePage() {
  const c = useLocalized(equipeContent);
  const roleLabels = useLocalized(TEAM_ROLE_LABELS);
  const teamMembers = useTeamMembers();
  const [params, setParams] = useSearchParams();
  const profileRef = useRef<HTMLElement>(null);

  // Membre mis en avant : celui de l'adresse (?membre=…), sinon le premier de l'équipe.
  const selected = teamMembers.find((member) => member.id === params.get("membre")) ?? teamMembers[0];

  function select(member: TeamMember) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        next.set("membre", member.id);
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
    profileRef.current?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  }

  return (
    <AboutShell title={c.title} subtitle={c.subtitle} sectionNav={false} banner="dark">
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
          {/* Membre mis en avant */}
          <section ref={profileRef} aria-live="polite" aria-label={selected.name} className="scroll-mt-28">
            <p className="mx-auto mb-10 max-w-2xl text-center text-sm leading-6 text-gray-600">{c.teamIntro}</p>
            <FeaturedMember member={selected} highlightsTitle={c.highlightsTitle} />
          </section>

          {/* Toute l'équipe : cartes condensées ; un clic met le membre en avant */}
          <section className="rounded-xl bg-gray-50 p-5 ring-1 ring-gray-100 sm:p-8">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <h2 className="font-display text-2xl font-bold text-gray-900 sm:text-3xl">
                <span className="border-b-2 border-brand-red pb-1">{c.allTeam}</span>
              </h2>
              <p className="max-w-md text-sm leading-6 text-gray-500">{c.membersSubtitle}</p>
            </div>
            <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {teamMembers.map((member, index) => (
                <Reveal as="li" key={member.id} delay={(index % 3) * 80}>
                  <TeamMemberTile
                    member={member}
                    selected={member.id === selected.id}
                    onSelect={() => select(member)}
                    actionLabel={member.id === selected.id ? c.profileShown : c.showProfile}
                  />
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
