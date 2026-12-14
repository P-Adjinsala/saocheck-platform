import { useState } from "react";
import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { LoadError, LoadingBlock } from "../../components/public/DataState";
import NotFoundState from "../../components/public/NotFoundState";
import PublicLayout from "../../components/public/PublicLayout";
import { getEditorialVocabulary, ROUTES, useEditorialVocabulary } from "../../constants/editorial";
import { verificationsContent } from "../../content/public/verifications";
import { useLanguage } from "../../context/LanguageContext";
import { useFormatDate, useLocalized } from "../../i18n/localized";
import CardVisual from "../../components/public/CardVisual";
import VerdictStamp from "../../components/public/VerdictStamp";
import { Reveal } from "../../components/public/motion";
import ReadingProgress from "../../components/public/ReadingProgress";
import RichText from "../../components/public/RichText";
import usePageTitle from "../../components/public/usePageTitle";
import { useFactCheck, useRelatedFactChecks } from "../../services/factChecks";
import { countWords, htmlToText } from "../../utils/html";

/** Intertitre de l'article, dans le fil du texte. */
function Heading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} data-toc="true" className="scroll-mt-28 font-display text-[1.375rem] font-bold leading-snug tracking-tight text-gray-900 sm:text-2xl">
      {children}
    </h2>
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
  const { detail: c } = useLocalized(verificationsContent);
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

  if (notFound || (factCheck && !verdict)) {
    return <NotFoundState title={c.notFoundTitle} text={c.notFoundText} backTo={ROUTES.verifications} backLabel={c.backLabel} />;
  }

  if (!factCheck || !verdict) {
    return (
      <PublicLayout>
        <main className="bg-gray-100 px-5 py-10 lg:px-[2.375rem]">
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
  // Ancien modèle par parties (démarche étape par étape, conclusion séparée) ou texte libre :
  // dans le texte libre, la rédaction organise elle-même l'article avec ses intertitres.
  const structured = factCheck.process.length > 0 || htmlToText(factCheck.conclusion ?? "").trim().length > 0;
  const claimReview = {
    "@context": "https://schema.org",
    "@type": "ClaimReview",
    url: pageUrl,
    headline: factCheck.title,
    datePublished: factCheck.publishedAt,
    ...(factCheck.updatedAt && { dateModified: factCheck.updatedAt }),
    ...(factCheck.image && { image: factCheck.image }),
    claimReviewed: factCheck.claim || factCheck.title,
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

  const words = countWords([structured ? factCheck.claim : "", factCheck.context, factCheck.conclusion ?? "", ...factCheck.process].join(" "));
  const readingMinutes = Math.max(1, Math.round(words / 200));

  // Ligne « publication d'origine » : plateforme, auteur, date, liens vers la publication et son archive.
  const postLine = (className: string) =>
    post && (
      <p className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500 ${className}`}>
        <span className="font-medium text-gray-700">{post.platform}</span>
        {post.author && <span>{post.author}</span>}
        {post.publishedAt && <span>{formatDate(post.publishedAt)}</span>}
        {post.deleted && <span className="font-medium text-amber-800">{c.postDeleted}</span>}
        {post.url && !post.deleted && (
          <a
            href={post.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 font-semibold text-gray-900 underline underline-offset-4 hover:text-brand-red"
          >
            {c.seePost} <ExternalIcon />
          </a>
        )}
        {post.archiveUrl && (
          <a
            href={post.archiveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1 font-semibold text-gray-900 underline underline-offset-4 hover:text-brand-red"
          >
            {c.archive(post.archivedAt && formatDate(post.archivedAt))} <ExternalIcon />
          </a>
        )}
      </p>
    );

  const team = [
    { role: c.verifiedBy, name: factCheck.verifiedBy },
    { role: c.editedBy, name: factCheck.editedBy },
    { role: c.approvedBy, name: factCheck.approvedBy },
  ];

  return (
    <PublicLayout>
      <ReadingProgress />

      <main className="bg-gray-100 px-5 py-6 sm:py-10 lg:px-[2.375rem]">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: claimReviewJson }} />

        <article className="mx-auto w-full max-w-[100rem] bg-white p-5 shadow-xl sm:p-8 lg:p-12">
          <div>

          {/* Article publié dans une autre langue que celle de l'interface */}
          {showLanguageNotice && (
            <p className="pt-fade mx-auto mb-6 flex max-w-[76rem] flex-wrap items-center gap-x-3 gap-y-1 bg-brand-light px-5 py-3 text-sm text-gray-800 ring-1 ring-brand-red/15">
              <i className="fa-solid fa-language text-brand-red" aria-hidden="true" />
              <span>{c.articleLanguage(c.languageNames[factCheck.lang])}</span>
              {translation && (
                <Link to={`${ROUTES.verifications}/${translation.slug}`} className="font-semibold text-brand-red hover:underline">
                  {c.readTranslation(c.languageNames[translation.lang])}
                </Link>
              )}
            </p>
          )}

          {/* Article linéaire : une seule colonne de lecture, du titre aux sources */}
          <div className="mx-auto max-w-[76rem]">
            {/* En-tête */}
            <header>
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
                className="mt-5 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-[2.6rem] lg:leading-[1.15]"
              >
                {factCheck.title}
              </h1>
              <p lang={factCheck.lang} className="mt-4 hyphens-auto text-justify text-lg leading-8 text-gray-600 sm:text-xl sm:leading-9">
                {factCheck.excerpt}
              </p>

              {/* Signature : auteur, date, temps de lecture */}
              <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 border-y border-gray-200 py-3 text-sm text-gray-500">
                {factCheck.verifiedBy && (
                  <>
                    <span>
                      {c.by} <span className="font-semibold text-gray-900">{factCheck.verifiedBy}</span>
                    </span>
                    <span aria-hidden="true">•</span>
                  </>
                )}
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
            </header>

            {factCheck.image && (
              <figure lang={factCheck.lang} className="mt-8">
                <div className="relative">
                  <img
                    src={factCheck.image}
                    alt={factCheck.imageAlt}
                    lang={factCheck.lang}
                    className="aspect-[16/9] w-full bg-gray-100 object-cover"
                  />
                  {/* Tampon du verdict sur l'image de couverture (décoratif : le verdict est écrit plus bas) */}
                  {verdict && (
                    <VerdictStamp
                      verdict={verdict.key}
                      label={verdict.label}
                      title=""
                      className="pt-pop pointer-events-none absolute right-4 top-4 h-[30%] max-h-40 w-auto drop-shadow-[0_8px_18px_rgba(0,0,0,0.35)] sm:right-6 sm:top-6"
                    />
                  )}
                </div>
                {(factCheck.imageCaption || factCheck.imageCredit) && (
                  <figcaption className="mt-2 text-xs leading-5 text-gray-500">
                    {factCheck.imageCaption}
                    {factCheck.imageCredit && c.credit(factCheck.imageCredit)}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Corrections (cahier, sections 24 et 28) : visibles en haut de l'article */}
            {factCheck.corrections?.map((correction) => (
              <section key={correction.date} role="note" className="mt-8 border-s-4 border-amber-400 bg-amber-50 px-5 py-4">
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

            {/* Verdict en tête d'article : tampon, verdict et sa définition */}
            <aside aria-label={c.verdict} className="mt-8 flex flex-col items-start gap-4 bg-gray-50 p-5 ring-1 ring-gray-200 sm:flex-row sm:items-center sm:gap-5">
              <Link
                to={ROUTES.verdicts}
                title={c.understandVerdicts}
                className="pt-pop h-20 w-20 shrink-0 transition hover:-rotate-6 hover:scale-105 sm:h-24 sm:w-24"
              >
                <VerdictStamp verdict={verdict.key} label={verdict.label} className="h-full w-full" />
              </Link>
              <div className="min-w-0">
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.verdict}</p>
                <p className="mt-1 font-display text-xl font-bold text-gray-900">{verdict.label}</p>
                <p className="mt-1 text-sm leading-6 text-gray-600">{verdict.description}</p>
              </div>
            </aside>

            {/* Corps de l'article */}
            <div lang={factCheck.lang} className="mt-8 space-y-8 hyphens-auto text-justify text-[1.125rem] leading-8 text-gray-800">
              {/* Texte libre : publication d'origine en tête, puis le texte tel que la rédaction l'a organisé */}
              {!structured && (
                <section>
                  {postLine("mb-6")}
                  <RichText html={factCheck.context} lang={factCheck.lang} className="text-[1.125rem] leading-8 text-gray-800" />
                  <p className="mt-6 flex flex-wrap items-center gap-3 text-sm">
                    <span className={`inline-flex rounded-full px-4 py-1.5 font-bold ${verdict.className}`}>{c.verdictLabel(verdict.label)}</span>
                    <Link to={ROUTES.verdicts} className="font-semibold text-gray-700 underline underline-offset-4 hover:text-brand-red">
                      {c.understandVerdicts}
                    </Link>
                  </p>
                </section>
              )}

              {/* Ancien modèle par parties : ce qui est affirmé */}
              {structured && (
                <section>
                  <Heading id="affirmation">{c.claim}</Heading>
                  <blockquote className="mt-4 border-s-4 border-gray-900 ps-5 font-display text-xl font-medium leading-8 text-gray-900">
                    {factCheck.claim}
                  </blockquote>
                  {postLine("mt-3 ps-6")}
                </section>
              )}

              {/* Contexte */}
              {structured && (
                <section>
                  <Heading id="contexte">{c.context}</Heading>
                  <RichText html={factCheck.context} lang={factCheck.lang} className="mt-4 text-[1.125rem] leading-8 text-gray-800" />
                </section>
              )}

              {/* Démarche de vérification */}
              {factCheck.process.length > 0 && (
                <section>
                  <Heading id="verification">{c.howWeChecked}</Heading>
                  <ol className="mt-4 list-decimal space-y-3 ps-6 marker:font-bold marker:text-gray-400">
                    {factCheck.process.map((step) => (
                      <li key={step} className="ps-2">
                        {step}
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              {/* Preuves : images dans le fil du texte */}
              {factCheck.evidence && factCheck.evidence.length > 0 && (
                <section>
                  <Heading id="preuves">{c.evidence}</Heading>
                  <div className="mt-4 space-y-8">
                    {factCheck.evidence.map((item) => (
                      <figure key={item.caption}>
                        {item.image && <img src={item.image} alt={item.alt} className="w-full bg-gray-100" loading="lazy" />}
                        <figcaption className="mt-2 text-sm leading-6 text-gray-600">
                          <span className="font-semibold text-gray-900">{item.caption}</span>{" "}
                          <span className="text-gray-500">
                            {[c.evidenceSource(item.source), item.credit && c.evidenceCredit(item.credit), item.date && formatDate(item.date)]
                              .filter(Boolean)
                              .join(" · ")}
                          </span>
                        </figcaption>
                      </figure>
                    ))}
                  </div>
                </section>
              )}

              {/* Contact avec l'auteur de l'affirmation (cahier, section 22) */}
              {factCheck.contact && (
                <section>
                  <Heading id="reponse">{c.response}</Heading>
                  <p className="mt-4">
                    {factCheck.contact.response
                      ? c.responseReceived(factCheck.contact.party, factCheck.contact.response)
                      : c.responseMissing(factCheck.contact.party, factCheck.contact.contactedAt && formatDate(factCheck.contact.contactedAt))}
                  </p>
                </section>
              )}

              {/* Conclusion (ancien modèle par parties) */}
              {structured && (
                <section>
                  <Heading id="conclusion">{c.conclusion}</Heading>
                  <RichText html={factCheck.conclusion} lang={factCheck.lang} className="mt-4 text-[1.125rem] leading-8 text-gray-800" />
                  <p className="mt-5 flex flex-wrap items-center gap-3 text-sm">
                    <span className={`inline-flex rounded-full px-4 py-1.5 font-bold ${verdict.className}`}>{c.verdictLabel(verdict.label)}</span>
                    <Link to={ROUTES.verdicts} className="font-semibold text-gray-700 underline underline-offset-4 hover:text-brand-red">
                      {c.understandVerdicts}
                    </Link>
                  </p>
                </section>
              )}

              {/* Sources utilisées : liste numérotée, en fin d'article */}
              <section>
                <Heading id="sources">{c.sources}</Heading>
                <ol className="mt-4 list-decimal space-y-2 ps-6 text-[0.95rem] leading-7 marker:text-gray-400">
                  {factCheck.sources.map((source) => (
                    <li key={source.label} className="ps-2">
                      {source.url ? (
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group inline-flex items-baseline gap-1 font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 hover:text-brand-red hover:decoration-brand-red"
                        >
                          {source.label}
                        </a>
                      ) : (
                        <span className="font-medium text-gray-900">{source.label}</span>
                      )}
                      {source.type && <span className="text-gray-500"> — {c.sourceTypes[source.type]}</span>}
                      {source.interest && <span className="block text-xs text-gray-500">{c.sourceInterest(source.interest)}</span>}
                    </li>
                  ))}
                </ol>
                <Link to={ROUTES.sources} className="mt-4 inline-block text-sm font-semibold text-brand-red hover:underline">
                  {c.howWeChooseSources}
                </Link>
              </section>
            </div>

            {/* Fin de l'article : équipe, partage, signalement */}
            <footer aria-label={c.sideLabel} className="mt-12 space-y-6 border-t border-gray-200 pt-8">
              <div>
                <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-gray-500">{c.teamTitle}</p>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                  {team.map((member) => (
                    <div key={member.role}>
                      <dt className="text-gray-500">{member.role}</dt>
                      <dd className="font-semibold text-gray-900">{member.name}</dd>
                    </div>
                  ))}
                </dl>
                <Link to={ROUTES.equipe} className="mt-3 inline-block text-sm font-semibold text-brand-red hover:underline">
                  {c.seeTeam}
                </Link>
              </div>

              <div className="flex flex-col gap-4 border-t border-gray-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="me-1 text-sm font-semibold text-gray-700">{c.share}</span>
                  <button
                    type="button"
                    onClick={copyLink}
                    className="inline-flex items-center gap-2 rounded-full bg-gray-900 px-3.5 py-1.5 text-sm font-semibold text-white transition hover:bg-gray-700"
                  >
                    <i className={`fa-solid ${copied ? "fa-check" : "fa-link"} text-xs`} aria-hidden="true" />
                    {copied ? c.linkCopied : c.copyLink}
                  </button>
                  {shareLinks.map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full px-3.5 py-1.5 text-sm font-medium text-gray-700 ring-1 ring-gray-200 transition hover:bg-gray-900 hover:text-white"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
                <Link
                  to={`${ROUTES.signalerErreur}?url=${encodedUrl}`}
                  title={c.errorText}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-brand-red hover:underline"
                >
                  <i className="fa-solid fa-flag text-xs" aria-hidden="true" />
                  {c.reportError}
                </Link>
              </div>
            </footer>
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
                        className="group flex h-full flex-col bg-gray-50 p-3 ring-1 ring-gray-100 transition duration-300 hover:-translate-y-1 hover:bg-white hover:shadow-xl"
                      >
                        <span className="relative block aspect-[16/10] overflow-hidden bg-brand-light">
                          <CardVisual
                            image={item.image}
                            thematique={item.thematique}
                            verdict={item.verdict}
                            imageClassName="transition-transform duration-500 group-hover:scale-105"
                          />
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
          </div>
        </article>
      </main>
    </PublicLayout>
  );
}
