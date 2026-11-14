import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { LoadError, LoadingBlock } from "../../components/public/DataState";
import NotFoundState from "../../components/public/NotFoundState";
import PublicLayout from "../../components/public/PublicLayout";
import { getEditorialVocabulary, ROUTES, useEditorialVocabulary } from "../../constants/editorial";
import { usePortalCommon } from "../../content/public/common";
import { verificationsContent } from "../../content/public/verifications";
import { useLanguage } from "../../context/LanguageContext";
import { useFormatDate, useLocalized } from "../../i18n/localized";
import { Reveal } from "../../components/public/motion";
import ReadingProgress from "../../components/public/ReadingProgress";
import RichText from "../../components/public/RichText";
import useActiveSection from "../../components/public/section/useActiveSection";
import usePageTitle from "../../components/public/usePageTitle";
import { useFactCheck, useRelatedFactChecks } from "../../services/factChecks";
import { countWords, htmlToText } from "../../utils/html";

const card = "rounded-2xl bg-gray-50 p-5 ring-1 ring-gray-200 transition duration-300 hover:shadow-md";

function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div id={id} data-toc="true" className="scroll-mt-28">
      <h2 className="font-display text-2xl font-bold tracking-tight text-gray-900 sm:text-[1.7rem]">{children}</h2>
      <span aria-hidden="true" className="mt-2 block h-0.5 w-12 bg-brand-red" />
    </div>
  );
}

function ExternalIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M7 17 17 7M8 7h9v9" />
    </svg>
  );
}

export default function VerificationDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { language } = useLanguage();
  const { detail: c, list } = useLocalized(verificationsContent);
  const common = usePortalCommon();
  const { verdictsByKey, thematiquesByKey } = useEditorialVocabulary();
  const formatDate = useFormatDate();
  const { factCheck, notFound, error, reload } = useFactCheck(id);
  const verdict = factCheck ? verdictsByKey[factCheck.verdict] : undefined;
  // Autres vérifications : même thématique d'abord, puis les plus récentes.
  const others = useRelatedFactChecks(factCheck);

  const [copied, setCopied] = useState(false);

  // Titre de l'onglet : le verdict n'est jamais modifié pour attirer des clics (cahier, section 46).
  // Le retour en haut de page à chaque navigation est géré par PublicLayout.
  usePageTitle(factCheck?.title);
  const activeSection = useActiveSection(factCheck?.slug);

  if (notFound || (factCheck && !verdict)) {
    return <NotFoundState title={c.notFoundTitle} text={c.notFoundText} backTo={ROUTES.verifications} backLabel={c.backLabel} />;
  }

  if (!factCheck || !verdict) {
    return (
      <PublicLayout>
        <main className="bg-gray-100 px-4 py-10 sm:px-6 lg:px-[2.375rem]">
          <div className="mx-auto max-w-4xl">
            {error ? <LoadError onRetry={reload} className="bg-white" /> : <LoadingBlock />}
          </div>
        </main>
      </PublicLayout>
    );
  }

  const pageUrl = typeof window !== "undefined" ? window.location.href : "";
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedTitle = encodeURIComponent(factCheck.title);

  const shareLinks = [
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
    { label: "X", href: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}` },
    { label: "WhatsApp", href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}` },
    { label: "LinkedIn", href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}` },
  ];

  // Données structurées ClaimReview (cahier, section 39), lues notamment par Google Fact Check Explorer.
  const post = factCheck.originalPost;
  const claimReview = {
    "@context": "https://schema.org",
    "@type": "ClaimReview",
    url: pageUrl,
    headline: factCheck.title,
    datePublished: factCheck.publishedAt,
    ...(factCheck.updatedAt && { dateModified: factCheck.updatedAt }),
    ...(factCheck.image && { image: factCheck.image }),
    claimReviewed: factCheck.claim,
    itemReviewed: {
      "@type": "Claim",
      ...(post?.author && { author: { "@type": "Person", name: post.author } }),
      ...(post?.publishedAt && { datePublished: post.publishedAt }),
      ...(post?.url && { appearance: { "@type": "CreativeWork", url: post.url } }),
    },
    author: { "@type": "Organization", name: "SaoCheck", url: typeof window !== "undefined" ? window.location.origin : undefined },
    // Le libellé du verdict est donné dans la langue de l'article, pas dans celle de l'interface.
    reviewRating: { "@type": "Rating", alternateName: getEditorialVocabulary(factCheck.lang).verdictsByKey[factCheck.verdict]?.label },
    inLanguage: factCheck.lang,
  };
  // « < » est échappé pour qu'aucun texte ne puisse fermer la balise <script>.
  const claimReviewJson = JSON.stringify(claimReview).replace(/</g, "\\u003c");

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Presse-papiers indisponible : l'utilisateur peut copier l'adresse depuis le navigateur.
    }
  }

  const thematique = thematiquesByKey[factCheck.thematique];
  // Version de l'article dans l'autre langue, publiée comme un article distinct (cahier, section 37).
  // L'API ne renvoie son adresse que lorsque cette version est publiée.
  const translation = factCheck.translationSlug
    ? { slug: factCheck.translationSlug, lang: factCheck.lang === "fr" ? ("en" as const) : ("fr" as const) }
    : undefined;
  const showLanguageNotice = factCheck.lang !== language;

  // Le contexte et la conclusion sont en HTML (éditeur du tableau de bord) ; la conclusion sert aussi de résumé.
  const conclusionText = htmlToText(factCheck.conclusion);
  const words = countWords([factCheck.claim, factCheck.context, factCheck.conclusion, ...factCheck.process].join(" "));
  const readingMinutes = Math.max(1, Math.round(words / 200));

  // Sommaire
  const toc = [
    { id: "affirmation", label: c.claim },
    { id: "contexte", label: c.context },
    { id: "verification", label: c.howWeChecked },
    ...(factCheck.evidence && factCheck.evidence.length > 0 ? [{ id: "preuves", label: c.evidence }] : []),
    ...(factCheck.contact ? [{ id: "reponse", label: c.response }] : []),
    { id: "sources", label: c.sources },
    { id: "conclusion", label: c.conclusion },
  ];

  const team = [
    { role: c.verifiedBy, name: factCheck.verifiedBy },
    { role: c.editedBy, name: factCheck.editedBy },
    { role: c.approvedBy, name: factCheck.approvedBy },
  ];

  return (
    <PublicLayout>
      <ReadingProgress />

      <main className="bg-gray-100 px-4 py-6 sm:px-6 sm:py-10 lg:px-[2.375rem]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: claimReviewJson }} />

        <article className="mx-auto w-full max-w-7xl rounded-[2rem] bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          {/* Fil d'Ariane */}
          <nav aria-label={common.breadcrumb} className="mb-6 flex flex-wrap items-center gap-2 text-sm text-gray-500">
            <Link to={ROUTES.home} className="hover:text-brand-red">
              {common.home}
            </Link>
            <span aria-hidden="true">/</span>
            <Link to={ROUTES.verifications} className="hover:text-brand-red">
              {list.title}
            </Link>
          </nav>

          {/* Article publié dans une autre langue que celle de l'interface */}
          {showLanguageNotice && (
            <p className="pt-fade mb-6 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-brand-light px-5 py-3 text-sm text-gray-800 ring-1 ring-brand-red/15">
              <i className="fa-solid fa-language text-brand-red" aria-hidden="true" />
              <span>{c.articleLanguage(c.languageNames[factCheck.lang])}</span>
              {translation && (
                <Link to={`${ROUTES.verifications}/${translation.slug}`} className="font-semibold text-brand-red hover:underline">
                  {c.readTranslation(c.languageNames[translation.lang])}
                </Link>
              )}
            </p>
          )}

          {/* En-tête : texte à gauche, image à droite */}
          <header className="grid items-center gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={ROUTES.verdicts}
                  title={c.understandVerdicts}
                  className={`inline-flex rounded-full px-3.5 py-1 text-xs font-bold transition hover:opacity-80 ${verdict.className}`}
                >
                  {c.verdictLabel(verdict.label)}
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

              <h1
                lang={factCheck.lang}
                className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-[2.7rem] lg:leading-[1.12]"
              >
                {factCheck.title}
              </h1>
              <p lang={factCheck.lang} className="mt-4 max-w-2xl text-lg leading-8 text-gray-600">
                {factCheck.excerpt}
              </p>

              <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
                <span>
                  {c.by} <span className="font-semibold text-gray-800">{factCheck.verifiedBy}</span>
                </span>
                <span aria-hidden="true">•</span>
                <time dateTime={factCheck.publishedAt}>{formatDate(factCheck.publishedAt)}</time>
                {factCheck.updatedAt && (
                  <>
                    <span aria-hidden="true">•</span>
                    <span>
                      {c.updatedOn} <time dateTime={factCheck.updatedAt}>{formatDate(factCheck.updatedAt)}</time>
                    </span>
                  </>
                )}
                <span aria-hidden="true">•</span>
                <span>{c.readingTime(readingMinutes)}</span>
              </p>
            </div>

            {factCheck.image && (
              <figure lang={factCheck.lang}>
                <div className="overflow-hidden rounded-3xl bg-brand-light shadow-lg ring-1 ring-gray-200">
                  <img
                    src={factCheck.image}
                    alt={factCheck.imageAlt}
                    lang={factCheck.lang}
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                </div>
                {(factCheck.imageCaption || factCheck.imageCredit) && (
                  <figcaption className="mt-2 text-xs text-gray-500">
                    {factCheck.imageCaption}
                    {factCheck.imageCredit && c.credit(factCheck.imageCredit)}
                  </figcaption>
                )}
              </figure>
            )}
          </header>

          {/* Corrections (cahier, sections 24 et 28) : visibles en haut de l'article */}
          {factCheck.corrections?.map((correction) => (
            <section key={correction.date} role="note" className="mt-8 rounded-2xl border border-amber-300 bg-amber-50 p-5">
              <h2 className="text-sm font-bold text-amber-900">
                {correction.kind === "mise-a-jour" ? c.update : c.correction} — {formatDate(correction.date)}
              </h2>
              <p lang={factCheck.lang} className="mt-2 text-sm leading-7 text-amber-900">
                {correction.text}
              </p>
              <Link to={ROUTES.politiqueCorrection} className="mt-2 inline-block text-sm font-semibold text-amber-900 underline">
                {c.correctionPolicy}
              </Link>
            </section>
          ))}

          {/* En bref */}
          <section
            aria-label={c.briefLabel}
            className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 via-red-900 to-brand-red p-6 text-white sm:p-8"
          >
            <span aria-hidden="true" className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[1.5rem] border-white/10" />
            <div className="relative grid gap-6 md:grid-cols-[1fr_1fr_auto] md:items-center md:gap-10">
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/70">{c.claim}</p>
                <p lang={factCheck.lang} className="mt-2 text-sm leading-6 text-white/95">
                  {factCheck.claim}
                </p>
              </div>
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/70">{c.evidenceShows}</p>
                <p lang={factCheck.lang} className="mt-2 line-clamp-4 text-sm leading-6 text-white/95">
                  {conclusionText}
                </p>
              </div>
              <div className="md:text-center">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-white/70">{c.verdict}</p>
                <span className={`pt-pop mt-2 inline-flex rounded-full px-5 py-2 text-base font-bold shadow-lg ${verdict.className}`}>
                  {verdict.label}
                </span>
              </div>
            </div>
          </section>

          {/* Corps : article et colonne latérale */}
          <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_22rem] lg:gap-12">
            <div className="min-w-0 space-y-12">
              {/* Ce qui est affirmé */}
              <Reveal as="section">
                <Heading id="affirmation">{c.claim}</Heading>
                <div className="relative mt-6 overflow-hidden rounded-3xl bg-gray-50 p-7 ring-1 ring-gray-200 sm:p-9">
                  <span
                    aria-hidden="true"
                    className="absolute -top-6 right-6 select-none font-serif text-[9rem] leading-none text-brand-red/10"
                  >
                    “
                  </span>
                  <p lang={factCheck.lang} className="relative font-display text-xl font-medium leading-8 text-gray-900">
                    {factCheck.claim}
                  </p>

                  {post && (
                    <ul className="relative mt-6 flex flex-wrap gap-2 text-xs">
                      <li className="rounded-full bg-white px-3 py-1.5 font-medium text-gray-700 ring-1 ring-gray-200">{post.platform}</li>
                      {post.author && (
                        <li className="rounded-full bg-white px-3 py-1.5 text-gray-700 ring-1 ring-gray-200">{post.author}</li>
                      )}
                      {post.publishedAt && (
                        <li className="rounded-full bg-white px-3 py-1.5 text-gray-700 ring-1 ring-gray-200">
                          {formatDate(post.publishedAt)}
                        </li>
                      )}
                      {post.deleted && (
                        <li className="rounded-full bg-amber-100 px-3 py-1.5 font-medium text-amber-900">{c.postDeleted}</li>
                      )}
                      {post.url && !post.deleted && (
                        <li>
                          <a
                            href={post.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-1.5 rounded-full bg-gray-900 px-3 py-1.5 font-semibold text-white transition hover:bg-brand-red"
                          >
                            {c.seePost} <ExternalIcon />
                          </a>
                        </li>
                      )}
                      {post.archiveUrl && (
                        <li>
                          <a
                            href={post.archiveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 font-semibold text-brand-red ring-1 ring-brand-red/40 transition hover:bg-brand-red hover:text-white"
                          >
                            {c.archive(post.archivedAt && formatDate(post.archivedAt))} <ExternalIcon />
                          </a>
                        </li>
                      )}
                    </ul>
                  )}
                </div>
              </Reveal>

              {/* Contexte */}
              <Reveal as="section">
                <Heading id="contexte">{c.context}</Heading>
                <RichText html={factCheck.context} lang={factCheck.lang} withDropCap className="mt-5 text-base leading-8 text-gray-700" />
              </Reveal>

              {/* Démarche de vérification */}
              <Reveal as="section">
                <Heading id="verification">{c.howWeChecked}</Heading>
                <ol lang={factCheck.lang} className="mt-6 grid gap-4 sm:grid-cols-2">
                  {factCheck.process.map((step, index) => (
                    <li key={step} className={`group ${card} hover:-translate-y-1 hover:bg-white hover:shadow-lg`}>
                      <span className="font-display text-4xl font-extrabold text-gray-300 transition-colors duration-300 group-hover:text-brand-red">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="mt-2 text-sm leading-6 text-gray-700">{step}</p>
                    </li>
                  ))}
                </ol>
              </Reveal>

              {/* Preuves */}
              {factCheck.evidence && factCheck.evidence.length > 0 && (
                <Reveal as="section">
                  <Heading id="preuves">{c.evidence}</Heading>
                  <div lang={factCheck.lang} className="mt-6 grid gap-5 sm:grid-cols-2">
                    {factCheck.evidence.map((item) => (
                      <figure
                        key={item.caption}
                        className="group overflow-hidden rounded-2xl bg-gray-50 ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                      >
                        {item.image && <img src={item.image} alt={item.alt} className="aspect-video w-full object-cover" loading="lazy" />}
                        <figcaption className="p-4 text-xs leading-5 text-gray-600">
                          <span className="font-semibold text-gray-900">{item.caption}</span>
                          <span className="block">{c.evidenceSource(item.source)}</span>
                          {item.credit && <span className="block">{c.evidenceCredit(item.credit)}</span>}
                          {item.date && <span className="block">{formatDate(item.date)}</span>}
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </Reveal>
              )}

              {/* Contact avec l'auteur de l'affirmation (cahier, section 22) */}
              {factCheck.contact && (
                <Reveal as="section">
                  <Heading id="reponse">{c.response}</Heading>
                  <p className={`mt-6 text-sm leading-7 text-gray-700 ${card}`}>
                    {factCheck.contact.response
                      ? c.responseReceived(factCheck.contact.party, factCheck.contact.response)
                      : c.responseMissing(
                          factCheck.contact.party,
                          factCheck.contact.contactedAt && formatDate(factCheck.contact.contactedAt),
                        )}
                  </p>
                </Reveal>
              )}

              {/* Sources utilisées */}
              <Reveal as="section">
                <Heading id="sources">{c.sources}</Heading>
                <ul
                  lang={factCheck.lang}
                  className="mt-6 divide-y divide-gray-200 overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200"
                >
                  {factCheck.sources.map((source) => {
                    const content = (
                      <>
                        <span className="min-w-0">
                          <span className="block text-sm font-semibold text-gray-900 group-hover:text-brand-red">{source.label}</span>
                          {source.interest && (
                            <span className="mt-0.5 block text-xs text-gray-500">{c.sourceInterest(source.interest)}</span>
                          )}
                        </span>
                        <span className="flex shrink-0 items-center gap-3 text-xs text-gray-500">
                          {source.type && (
                            <span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-700">
                              {c.sourceTypes[source.type]}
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
                  {c.howWeChooseSources}
                </Link>
              </Reveal>

              {/* Conclusion */}
              <Reveal as="section">
                <Heading id="conclusion">{c.conclusion}</Heading>
                <div className="relative mt-6 overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900 to-red-900 p-7 text-white shadow-lg sm:p-9">
                  <span aria-hidden="true" className="absolute -bottom-16 -right-10 h-52 w-52 rounded-full border-[1.375rem] border-white/10" />
                  <RichText html={factCheck.conclusion} lang={factCheck.lang} className="relative text-lg leading-8 text-white/95" />
                  <p className="relative mt-6 flex flex-wrap items-center gap-3">
                    <span className={`inline-flex rounded-full px-5 py-2 text-sm font-bold ${verdict.className}`}>
                      {c.verdictLabel(verdict.label)}
                    </span>
                    <Link to={ROUTES.verdicts} className="text-sm font-semibold text-white underline underline-offset-4 hover:opacity-80">
                      {c.understandVerdicts}
                    </Link>
                  </p>
                </div>
              </Reveal>
            </div>

            {/* Colonne latérale */}
            <aside className="space-y-5 lg:sticky lg:top-28 lg:self-start" aria-label={c.sideLabel}>
              <div className={card}>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.verdict}</p>
                <span className={`mt-3 inline-flex rounded-full px-5 py-2 text-base font-bold ${verdict.className}`}>{verdict.label}</span>
                <p className="mt-3 text-sm leading-6 text-gray-600">{verdict.description}</p>
              </div>

              <nav className={card} aria-label={c.summary}>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.summary}</p>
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
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.teamTitle}</p>
                <dl className="mt-3 space-y-3">
                  {team.map((member) => (
                    <div key={member.role} className="flex items-center justify-between gap-3 text-sm">
                      <dt className="text-gray-500">{member.role}</dt>
                      <dd className="font-semibold text-gray-900">{member.name}</dd>
                    </div>
                  ))}
                </dl>
                <Link to={ROUTES.equipe} className="mt-4 inline-block text-sm font-semibold text-brand-red hover:underline">
                  {c.seeTeam}
                </Link>
              </div>

              <div className={card}>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.share}</p>
                <button
                  type="button"
                  onClick={copyLink}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-gray-900 px-3 py-2 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-brand-red hover:shadow-md"
                >
                  <i className={`fa-solid ${copied ? "fa-check" : "fa-link"} text-xs`} aria-hidden="true" />
                  {copied ? c.linkCopied : c.copyLink}
                </button>
                <div className="mt-2 grid grid-cols-2 gap-2">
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
                <p className="relative font-display text-lg font-semibold leading-6">{c.errorTitle}</p>
                <p className="relative mt-2 text-sm leading-6 text-white/85">{c.errorText}</p>
                <Link
                  to={`${ROUTES.signalerErreur}?url=${encodedUrl}`}
                  className="relative mt-4 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-brand-red transition hover:opacity-90"
                >
                  {c.reportError}
                </Link>
              </div>
            </aside>
          </div>

          {/* Autres vérifications */}
          {others.length > 0 && (
            <section className="mt-16 border-t border-gray-200 pt-10" aria-label={c.othersTitle}>
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">{c.othersTitle}</h2>
                <Link to={ROUTES.verifications} className="text-sm font-semibold text-brand-red hover:underline">
                  {c.allVerifications}
                </Link>
              </div>

              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {others.map((item, index) => {
                  const itemVerdict = verdictsByKey[item.verdict];
                  return (
                    <Reveal as="li" key={item.slug} delay={index * 80}>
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
                            <span
                              className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-bold ${itemVerdict.className}`}
                            >
                              {itemVerdict.label}
                            </span>
                          )}
                        </span>
                        <span
                          lang={item.lang}
                          className="mt-3 line-clamp-2 px-1 font-display text-base font-bold leading-6 text-gray-900 group-hover:text-brand-red"
                        >
                          {item.title}
                        </span>
                        <span className="mt-auto px-1 pb-1 pt-2 text-xs text-gray-500">{formatDate(item.publishedAt)}</span>
                      </Link>
                    </Reveal>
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
