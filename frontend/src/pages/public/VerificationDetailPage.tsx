import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import {
  ROUTES,
  VERDICTS_BY_KEY,
  THEMATIQUES_BY_KEY,
} from "../../constants/editorial";
import { factChecks, getFactCheckBySlug } from "../../data/factChecks";
import { formatDate } from "../../utils/formatDate";

const SOURCE_TYPE_LABELS = {
  primaire: "Source primaire",
  secondaire: "Source secondaire",
  expert: "Avis d'expert",
} as const;

const card =
  "rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:shadow-md";

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} data-toc="true" className="scroll-mt-28">
      <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900 sm:text-[1.7rem]">
        {children}
      </h2>
      <span aria-hidden="true" className="mt-2 block h-0.5 w-12 bg-brand-red" />
    </div>
  );
}

function ExternalIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export default function VerificationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const factCheck = getFactCheckBySlug(id);
  const verdict = factCheck ? VERDICTS_BY_KEY[factCheck.verdict] : undefined;

  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("");

  // Titre de l'onglet : le verdict n'est jamais modifié pour attirer des clics (cahier, section 46).
  useEffect(() => {
    if (factCheck) document.title = `${factCheck.title} | SaoCheck`;
    window.scrollTo({ top: 0 });
  }, [factCheck]);

  // Barre de progression de lecture
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [factCheck]);

  // Section active du sommaire
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-toc]"));
    if (targets.length === 0 || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActiveSection(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [factCheck]);

  if (!factCheck || !verdict) {
    return (
      <PublicLayout>
        <main className="min-h-[70vh] bg-gray-100 px-4 py-24">
          <div className="mx-auto max-w-4xl text-center">
            <h1 className="font-display text-3xl font-bold text-gray-900">
              Vérification introuvable
            </h1>
            <p className="mx-auto mt-3 max-w-lg text-gray-600">
              Cette vérification n'existe pas ou n'est plus disponible.
            </p>
            <Link
              to={ROUTES.verifications}
              className="mt-7 inline-flex items-center rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Retour aux vérifications
            </Link>
          </div>
        </main>
      </PublicLayout>
    );
  }

  // Autres vérifications : même thématique d'abord, puis les plus récentes.
  const others = factChecks
    .filter((item) => item.slug !== factCheck.slug)
    .sort((a, b) => {
      const sameA = a.thematique === factCheck.thematique ? 1 : 0;
      const sameB = b.thematique === factCheck.thematique ? 1 : 0;
      return sameB - sameA || b.publishedAt.localeCompare(a.publishedAt);
    })
    .slice(0, 4);

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedTitle = encodeURIComponent(factCheck.title);

  const shareLinks = [
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
  ];

  // Données structurées ClaimReview (cahier, section 39).
  const claimReview = {
    "@context": "https://schema.org",
    "@type": "ClaimReview",
    url: pageUrl,
    datePublished: factCheck.publishedAt,
    claimReviewed: factCheck.claim,
    author: { "@type": "Organization", name: "SaoCheck" },
    reviewRating: { "@type": "Rating", alternateName: verdict.label },
  };

  const thematique = THEMATIQUES_BY_KEY[factCheck.thematique];
  const post = factCheck.originalPost;

  const words = [
    factCheck.claim,
    factCheck.context,
    factCheck.conclusion,
    ...factCheck.process,
  ]
    .join(" ")
    .split(/\s+/)
    .filter(Boolean).length;
  const readingMinutes = Math.max(1, Math.round(words / 200));

  // Sommaire
  const toc = [
    { id: "affirmation", label: "Ce qui est affirmé" },
    { id: "contexte", label: "Le contexte" },
    { id: "verification", label: "Comment nous avons vérifié" },
    ...(factCheck.evidence && factCheck.evidence.length > 0 ? [{ id: "preuves", label: "Les preuves" }] : []),
    ...(factCheck.contact ? [{ id: "reponse", label: "Réponse de la personne concernée" }] : []),
    { id: "sources", label: "Sources utilisées" },
    { id: "conclusion", label: "Conclusion" },
  ];

  const team = [
    { role: "Vérifié par", name: factCheck.verifiedBy },
    { role: "Édité par", name: factCheck.editedBy },
    { role: "Validé par", name: factCheck.approvedBy },
  ];

  return (
    <PublicLayout>
      {/* Barre de progression de lecture */}
      <div aria-hidden="true" className="fixed left-0 top-0 z-[60] h-1 w-full bg-transparent">
        <div className="h-full bg-brand-red transition-[width] duration-150" style={{ width: `${progress}%` }} />
      </div>

      <main className="bg-gray-100 px-4 py-6 sm:px-6 sm:py-10 lg:px-[1cm]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(claimReview) }}
        />

        <article className="mx-auto w-full max-w-7xl rounded-[2rem] bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          {/* Fil d'Ariane */}
          <nav aria-label="Fil d'Ariane" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">Accueil</Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.verifications} className="hover:text-brand-red">Vérifications</Link>
          </nav>

          {/* En-tête : texte à gauche, image à droite */}
          <header className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={ROUTES.verdicts}
                  title="Comprendre nos verdicts"
                  className={`inline-flex rounded-full px-3.5 py-1 text-xs font-bold transition hover:opacity-80 ${verdict.className}`}
                >
                  Verdict : {verdict.label}
                </Link>
                {thematique && (
                  <Link
                    to={`${ROUTES.verifications}?thematique=${factCheck.thematique}`}
                    className="inline-flex rounded-full bg-gray-100 px-3.5 py-1 text-xs font-medium text-gray-700 transition hover:bg-gray-900 hover:text-white"
                  >
                    {thematique.label}
                  </Link>
                )}
              </div>

              <h1 className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-[2.7rem] lg:leading-[1.12]">
                {factCheck.title}
              </h1>
              <p className="mt-4 max-w-2xl text-lg leading-8 text-gray-600">
                {factCheck.excerpt}
              </p>

              <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                <span>Par <span className="font-semibold text-gray-800">{factCheck.verifiedBy}</span></span>
                <span aria-hidden="true">•</span>
                <time dateTime={factCheck.publishedAt}>{formatDate(factCheck.publishedAt)}</time>
                {factCheck.updatedAt && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>
                      Mis à jour le <time dateTime={factCheck.updatedAt}>{formatDate(factCheck.updatedAt)}</time>
                    </span>
                  </>
                )}
                <span aria-hidden="true">•</span>
                <span>{readingMinutes} min de lecture</span>
              </p>
            </div>

            {factCheck.image && (
              <figure>
                <div className="overflow-hidden rounded-3xl bg-brand-light shadow-lg ring-1 ring-gray-200">
                  <img
                    src={factCheck.image}
                    alt={factCheck.imageAlt}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                {(factCheck.imageCaption || factCheck.imageCredit) && (
                  <figcaption className="mt-2 text-xs text-gray-500">
                    {factCheck.imageCaption}
                    {factCheck.imageCredit && ` — Crédit : ${factCheck.imageCredit}`}
                  </figcaption>
                )}
              </figure>
            )}
          </header>

          {/* Corrections (cahier, sections 24 et 28) : visibles en haut de l'article */}
          {factCheck.corrections?.map((correction) => (
            <section
              key={correction.date}
              role="note"
              className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-5"
            >
              <h2 className="text-sm font-bold text-amber-900">
                {correction.kind === "mise-a-jour" ? "MISE À JOUR" : "CORRECTION"} —{" "}
                {formatDate(correction.date)}
              </h2>
              <p className="mt-2 text-sm leading-7 text-amber-900">{correction.text}</p>
              <Link
                to={ROUTES.politiqueCorrection}
                className="mt-2 inline-block text-sm font-semibold text-amber-900 underline"
              >
                Notre politique de correction
              </Link>
            </section>
          ))}

          {/* En bref */}
          <section
            aria-label="En bref"
            className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-6 text-white sm:p-8"
          >
            <span aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[24px] border-white/10" />
            <div className="relative grid gap-6 md:grid-cols-[1fr_1fr_auto] md:items-center md:gap-10">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Ce qui est affirmé</p>
                <p className="mt-2 text-sm leading-6 text-white/95">{factCheck.claim}</p>
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Ce que montrent les preuves</p>
                <p className="mt-2 text-sm leading-6 text-white/95">{factCheck.conclusion}</p>
              </div>
              <div className="md:text-center">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/70">Verdict</p>
                <span className={`mt-2 inline-flex rounded-full px-5 py-2 text-base font-bold shadow-lg ${verdict.className}`}>
                  {verdict.label}
                </span>
              </div>
            </div>
          </section>

          {/* Corps : article et colonne latérale */}
          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-12">
            <div className="min-w-0 space-y-12">
              {/* Ce qui est affirmé */}
              <section>
                <Heading id="affirmation">Ce qui est affirmé</Heading>
                <div className="relative mt-6 overflow-hidden rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 sm:p-9">
                  <span aria-hidden="true" className="absolute -top-6 right-6 select-none font-serif text-[9rem] leading-none text-brand-red/10">
                    “
                  </span>
                  <p className="relative font-display text-xl font-medium leading-8 text-gray-900">
                    {factCheck.claim}
                  </p>

                  {post && (
                    <ul className="relative mt-6 flex flex-wrap gap-2 text-xs">
                      <li className="rounded-full bg-white px-3 py-1.5 font-medium text-gray-700 ring-1 ring-gray-200">
                        {post.platform}
                      </li>
                      {post.author && (
                        <li className="rounded-full bg-white px-3 py-1.5 text-gray-700 ring-1 ring-gray-200">
                          {post.author}
                        </li>
                      )}
                      {post.publishedAt && (
                        <li className="rounded-full bg-white px-3 py-1.5 text-gray-700 ring-1 ring-gray-200">
                          {formatDate(post.publishedAt)}
                        </li>
                      )}
                      {post.deleted && (
                        <li className="rounded-full bg-amber-100 px-3 py-1.5 font-medium text-amber-900">
                          Publication supprimée
                        </li>
                      )}
                      {post.url && !post.deleted && (
                        <li>
                          <a href={post.url} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5 font-semibold text-white transition hover:bg-brand-red">
                            Voir la publication <ExternalIcon />
                          </a>
                        </li>
                      )}
                      {post.archiveUrl && (
                        <li>
                          <a href={post.archiveUrl} target="_blank" rel="noopener noreferrer" className="group inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-semibold text-brand-red ring-1 ring-brand-red/40 transition hover:bg-brand-red hover:text-white">
                            Archive{post.archivedAt ? ` du ${formatDate(post.archivedAt)}` : ""} <ExternalIcon />
                          </a>
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              </section>

              {/* Contexte */}
              <section>
                <Heading id="contexte">Le contexte</Heading>
                <p className="mt-5 text-base leading-8 text-gray-700 first-letter:float-left first-letter:mr-3 first-letter:font-display first-letter:text-6xl first-letter:font-extrabold first-letter:leading-[0.85] first-letter:text-brand-red">
                  {factCheck.context}
                </p>
              </section>

              {/* Démarche de vérification */}
              <section>
                <Heading id="verification">Comment nous avons vérifié</Heading>
                <ol className="mt-6 grid gap-4 sm:grid-cols-2">
                  {factCheck.process.map((step, index) => (
                    <li key={step} className={`group ${card} hover:-translate-y-1 hover:bg-white hover:shadow-lg`}>
                      <span className="font-display text-4xl font-extrabold text-gray-300 transition-colors duration-300 group-hover:text-brand-red">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="mt-2 text-sm leading-6 text-gray-700">{step}</p>
                    </li>
                  ))}
                </ol>
              </section>

              {/* Preuves */}
              {factCheck.evidence && factCheck.evidence.length > 0 && (
                <section>
                  <Heading id="preuves">Les preuves</Heading>
                  <div className="mt-6 grid gap-5 sm:grid-cols-2">
                    {factCheck.evidence.map((item) => (
                      <figure key={item.caption} className="group overflow-hidden rounded-2xl bg-gray-50 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg">
                        {item.image && (
                          <img src={item.image} alt={item.alt} className="aspect-video w-full object-cover" loading="lazy" />
                        )}
                        <figcaption className="p-4 text-xs leading-5 text-gray-600">
                          <span className="font-semibold text-gray-900">{item.caption}</span>
                          <span className="block">Source : {item.source}</span>
                          {item.credit && <span className="block">Crédit : {item.credit}</span>}
                          {item.date && <span className="block">{formatDate(item.date)}</span>}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* Contact avec l'auteur de l'affirmation (cahier, section 22) */}
              {factCheck.contact && (
                <section>
                  <Heading id="reponse">Réponse de la personne concernée</Heading>
                  <p className={`mt-6 text-sm leading-7 text-gray-700 ${card}`}>
                    {factCheck.contact.response
                      ? `${factCheck.contact.party} nous a répondu que ${factCheck.contact.response}`
                      : `SaoCheck a sollicité ${factCheck.contact.party}${
                          factCheck.contact.contactedAt
                            ? ` le ${formatDate(factCheck.contact.contactedAt)}`
                            : ""
                        }, mais n'a pas reçu de réponse au moment de la publication.`}
                  </p>
                </section>
              )}

              {/* Sources utilisées */}
              <section>
                <Heading id="sources">Sources utilisées</Heading>
                <ul className="mt-6 divide-y divide-gray-200 overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200">
                  {factCheck.sources.map((source) => {
                    const content = (
                      <>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-gray-900 group-hover:text-brand-red">
                            {source.label}
                          </span>
                          {source.interest && (
                            <span className="mt-0.5 block text-xs text-gray-500">
                              Intérêt à signaler : {source.interest}
                            </span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-3 text-xs text-gray-500">
                          {source.type && (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-700">
                              {SOURCE_TYPE_LABELS[source.type]}
                            </span>
                          )}
                          {source.url && <ExternalIcon />}
                        </span>
                      </>
                    );
                    return (
                      <li key={source.label}>
                        {source.url ? (
                          <a
                            href={source.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-gray-50"
                          >
                            {content}
                          </a>
                        ) : (
                          <div className="group flex items-center justify-between gap-4 px-5 py-4">{content}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
                <Link to={ROUTES.sources} className="mt-4 inline-block text-sm font-semibold text-brand-red hover:underline">
                  Comment nous choisissons nos sources
                </Link>
              </section>

              {/* Conclusion */}
              <section>
                <Heading id="conclusion">Conclusion</Heading>
                <div className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-red-900 p-7 text-white shadow-lg sm:p-9">
                  <span aria-hidden="true" className="absolute -bottom-16 -right-10 h-52 w-52 rounded-full border-[22px] border-white/10" />
                  <p className="relative text-lg leading-8 text-white/95">{factCheck.conclusion}</p>
                  <p className="relative mt-6 flex flex-wrap items-center gap-3">
                    <span className={`inline-flex rounded-full px-5 py-2 text-sm font-bold ${verdict.className}`}>
                      Verdict : {verdict.label}
                    </span>
                    <Link to={ROUTES.verdicts} className="text-sm font-semibold text-white underline underline-offset-4 hover:opacity-80">
                      Comprendre nos verdicts
                    </Link>
                  </p>
                </div>
              </section>
            </div>

            {/* Colonne latérale */}
            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" aria-label="Informations complémentaires">
              <div className={card}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Verdict</p>
                <span className={`mt-3 inline-flex rounded-full px-5 py-2 text-base font-bold ${verdict.className}`}>
                  {verdict.label}
                </span>
                <p className="mt-3 text-sm leading-6 text-gray-600">{verdict.description}</p>
              </div>

              <nav className={card} aria-label="Sommaire">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Sommaire</p>
                <ul className="mt-3 space-y-1">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={`block rounded-lg px-3 py-2 text-sm transition-all duration-200 ${
                          activeSection === item.id
                            ? "bg-white font-semibold text-brand-red shadow-sm"
                            : "text-gray-600 hover:bg-white hover:text-gray-900"
                        }`}
                      >
                        {item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className={card}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">L'équipe de cette vérification</p>
                <dl className="mt-3 space-y-3">
                  {team.map((member) => (
                    <div key={member.role} className="flex items-center justify-between gap-3 text-sm">
                      <dt className="text-gray-500">{member.role}</dt>
                      <dd className="font-semibold text-gray-900">{member.name}</dd>
                    </div>
                  ))}
                </dl>
                <Link to={ROUTES.equipe} className="mt-4 inline-block text-sm font-semibold text-brand-red hover:underline">
                  Voir l'équipe éditoriale
                </Link>
              </div>

              <div className={card}>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-gray-500">Partager</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {shareLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-white px-3 py-2 text-center text-sm font-medium text-gray-700 ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:bg-gray-900 hover:text-white hover:shadow-md"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>

              <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-red to-red-900 p-5 text-white shadow-md">
                <span aria-hidden="true" className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
                <p className="relative font-display text-lg font-semibold leading-6">Une erreur dans cet article ?</p>
                <p className="relative mt-2 text-sm leading-6 text-white/85">
                  Signalez-la-nous, avec des sources vérifiables.
                </p>
                <Link
                  to={`${ROUTES.signalerErreur}?url=${encodedUrl}`}
                  className="relative mt-4 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-brand-red transition hover:opacity-90"
                >
                  Signaler une erreur
                </Link>
              </div>
            </aside>
          </div>

          {/* Autres vérifications */}
          {others.length > 0 && (
            <section className="mt-16 border-t border-gray-200 pt-10" aria-label="Lire les autres vérifications">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
                  Lire les autres vérifications
                </h2>
                <Link to={ROUTES.verifications} className="text-sm font-semibold text-brand-red hover:underline">
                  Toutes les vérifications
                </Link>
              </div>

              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {others.map((item) => {
                  const itemVerdict = VERDICTS_BY_KEY[item.verdict];
                  return (
                    <li key={item.slug}>
                      <Link
                        to={`${ROUTES.verifications}/${item.slug}`}
                        className="group flex h-full flex-col rounded-2xl bg-gray-50 p-3 ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
                      >
                        <span className="relative block aspect-[16/10] overflow-hidden rounded-xl bg-brand-light">
                          {item.image && (
                            <img
                              src={item.image}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          )}
                          {itemVerdict && (
                            <span className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${itemVerdict.className}`}>
                              {itemVerdict.label}
                            </span>
                          )}
                        </span>
                        <span className="mt-3 line-clamp-2 px-1 font-display text-base font-bold leading-6 text-gray-900 group-hover:text-brand-red">
                          {item.title}
                        </span>
                        <span className="mt-auto px-1 pb-1 pt-2 text-xs text-gray-500">
                          {formatDate(item.publishedAt)}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </article>
      </main>
    </PublicLayout>
  );
}
