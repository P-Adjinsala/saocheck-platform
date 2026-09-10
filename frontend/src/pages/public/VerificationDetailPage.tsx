import { Link, useParams } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";
import { verificationDetail, verifications } from "../../data/verifications";

export default function VerificationDetailPage() {
  const { id } = useParams();

  const item = verifications.find(
    (verification) => verification.id === id
  );

  /*
   * Vérification introuvable
   */
  if (!item) {
    return (
      <PublicLayout>
        <main className="min-h-[70vh] bg-gray-50 px-4 py-24">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-50">
              <span className="material-symbols-outlined text-3xl text-brand-red">
                search_off
              </span>
            </div>

            <h1 className="mt-6 font-display text-3xl font-bold text-gray-900">
              Vérification introuvable
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-gray-600">
              Cette analyse n'existe pas ou n'est plus disponible.
            </p>

            <Link
              to="/verifications"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              <span className="material-symbols-outlined text-[18px]">
                arrow_back
              </span>
              Retour aux vérifications
            </Link>
          </div>
        </main>
      </PublicLayout>
    );
  }

  /*
   * Données détaillées
   */
  const detailed =
    item.id === verificationDetail.id ? verificationDetail : null;

  const context = detailed?.context ?? item.summary;

  const analysis: string[] = detailed?.analysis ?? [item.summary];

  const verdictText =
    detailed?.verdictText ??
    "Cette information a été classée comme vérifiée par SaoCheck.ai.";

  return (
    <PublicLayout>
      <main className="min-h-screen bg-gray-50">
        {/* =========================================================
            MAIN CONTAINER
        ========================================================== */}
        <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">

          {/* =======================================================
              BREADCRUMB
          ======================================================== */}
          <nav
            aria-label="Fil d'Ariane"
            className="mb-7 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-500"
          >
            <Link
              to="/"
              className="transition-colors hover:text-brand-red"
            >
              Accueil
            </Link>

            <span className="material-symbols-outlined text-[16px]">
              chevron_right
            </span>

            <Link
              to="/verifications"
              className="transition-colors hover:text-brand-red"
            >
              Dernières vérifications
            </Link>

            <span className="material-symbols-outlined text-[16px]">
              chevron_right
            </span>

            <span className="max-w-[280px] truncate text-gray-800 sm:max-w-none">
              {item.title}
            </span>
          </nav>

          {/* =======================================================
              PAGE HEADER
          ======================================================== */}
          <header className="mb-8">
            <div className="flex flex-wrap items-center gap-3">

              {/* Verdict */}
              <span className="inline-flex items-center gap-2 rounded-full bg-green-100 px-4 py-2 text-xs font-bold uppercase tracking-wider text-green-800">
                <span
                  className="material-symbols-outlined text-[17px]"
                  style={{
                    fontVariationSettings: "'FILL' 1",
                  }}
                >
                  check_circle
                </span>
                Vérifié
              </span>

              {/* Reference */}
              <span className="rounded-full bg-gray-100 px-3 py-1.5 font-mono text-xs text-gray-600">
                {item.reference}
              </span>

              {/* Date */}
              <span className="text-xs text-gray-500">
                {item.date}
              </span>
            </div>

            <h1 className="mt-5 max-w-5xl font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
              {item.title}
            </h1>

            <p className="mt-5 max-w-4xl text-base leading-8 text-gray-600 sm:text-lg">
              {item.summary}
            </p>
          </header>

          {/* =======================================================
              CONTENT GRID
          ======================================================== */}
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">

            {/* =====================================================
                ARTICLE
            ====================================================== */}
            <article className="min-w-0">

              {/* ===================================================
                  FEATURED IMAGE
              ==================================================== */}
              <section className="mb-8 overflow-hidden rounded-xl border border-gray-200 bg-white">
                <div className="relative">
                  <img
                    src={item.image}
                    alt={`Illustration de la vérification : ${item.title}`}
                    className="max-h-[520px] w-full object-cover"
                  />

                  {/* Image label */}
                  <div className="absolute bottom-4 left-4">
                    <span className="inline-flex items-center gap-2 rounded-full bg-black/70 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm">
                      <span className="material-symbols-outlined text-[16px]">
                        image
                      </span>
                      Document analysé
                    </span>
                  </div>
                </div>
              </section>

              {/* ===================================================
                  VERDICT CARD
              ==================================================== */}
              <section className="mb-8 flex flex-col gap-5 rounded-xl border border-green-200 bg-green-50 p-6 sm:flex-row sm:items-start sm:p-7">

                <div className="flex shrink-0">
                  <span className="inline-flex items-center gap-2 rounded-full bg-green-700 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white">
                    <span
                      className="material-symbols-outlined text-[18px]"
                      style={{
                        fontVariationSettings: "'FILL' 1",
                      }}
                    >
                      check_circle
                    </span>
                    Vérifié &amp; authentique
                  </span>
                </div>

                <div>
                  <h2 className="font-display text-xl font-bold text-gray-900">
                    Conclusion de l'analyse
                  </h2>

                  <p className="mt-3 text-sm leading-7 text-gray-700">
                    {verdictText}
                  </p>
                </div>
              </section>

              {/* ===================================================
                  CONTEXTE
              ==================================================== */}
              <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
                <h2 className="border-b border-gray-200 pb-3 font-display text-2xl font-bold text-gray-900">
                  Le contexte
                </h2>

                <p className="mt-5 text-sm leading-8 text-gray-600 sm:text-base">
                  {context}
                </p>
              </section>

              {/* ===================================================
                  ANALYSE
              ==================================================== */}
              <section className="mb-8 rounded-xl border border-gray-200 bg-white p-6 sm:p-8">
                <h2 className="border-b border-gray-200 pb-3 font-display text-2xl font-bold text-gray-900">
                  Notre analyse
                </h2>

                <p className="mt-5 text-sm leading-7 text-gray-600">
                  L'équipe de SaoCheck a soumis les éléments disponibles à
                  une série de vérifications. Voici les principaux résultats :
                </p>

                <ul className="mt-6 space-y-5">
                  {analysis.map((text, index) => (
                    <li
                      key={`${text}-${index}`}
                      className="flex gap-4 text-sm leading-7 text-gray-600"
                    >
                      <span className="mt-2 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50 text-brand-red">
                        <span className="material-symbols-outlined text-[16px]">
                          check
                        </span>
                      </span>

                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* ===================================================
                  QUOTE / METHODOLOGY
              ==================================================== */}
              <section className="my-8 border-l-4 border-brand-red bg-gray-100 p-5 sm:p-6">
                <div className="flex gap-3">
                  <span className="material-symbols-outlined shrink-0 text-brand-red">
                    format_quote
                  </span>

                  <p className="text-sm italic leading-7 text-gray-600">
                    La vérification de l'information repose sur
                    l'examen des preuves disponibles, la confrontation des
                    sources et une analyse méthodologique rigoureuse.
                  </p>
                </div>
              </section>

              {/* ===================================================
                  FINAL VERDICT
              ==================================================== */}
              <section className="mb-8 rounded-xl border border-green-200 bg-green-50 p-6 sm:p-8">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-2xl text-green-700">
                    verified
                  </span>

                  <h2 className="font-display text-2xl font-bold text-green-900">
                    Verdict final
                  </h2>
                </div>

                <p className="mt-5 text-sm leading-8 text-green-900 sm:text-base">
                  {verdictText}
                </p>
              </section>

              {/* ===================================================
                  ACTIONS
              ==================================================== */}
              <div className="flex flex-col gap-3 border-t border-gray-200 pt-6 sm:flex-row">

                <button
                  type="button"
                  onClick={() => {
                    if (navigator.share) {
                      navigator.share({
                        title: item.title,
                        text: item.summary,
                        url: window.location.href,
                      });
                    }
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  <span className="material-symbols-outlined text-[19px]">
                    share
                  </span>
                  Partager le rapport
                </button>

                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                  <span className="material-symbols-outlined text-[19px]">
                    download
                  </span>
                  Télécharger PDF
                </button>
              </div>
            </article>

            {/* =====================================================
                SIDEBAR
            ====================================================== */}
            <aside className="flex flex-col gap-6">

              {/* ===================================================
                  ANALYST
              ==================================================== */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="font-display text-lg font-bold text-gray-900">
                  À propos de l'analyste
                </h2>

                <div className="mt-5 flex items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gray-100 text-lg font-bold text-gray-700">
                    JD
                  </div>

                  <div>
                    <p className="font-bold text-gray-900">
                      Jules Dupont
                    </p>

                    <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Analyste Senior OSINT
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm leading-6 text-gray-600">
                  Spécialiste en forensique numérique et vérification de
                  sources ouvertes.
                </p>
              </section>

              {/* ===================================================
                  RELATED ARTICLES
              ==================================================== */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">
                <h2 className="border-b border-gray-200 pb-3 font-display text-lg font-bold text-gray-900">
                  Articles similaires
                </h2>

                <div className="mt-5 space-y-5">

                  <Link
                    to="/verifications"
                    className="group block"
                  >
                    <p className="text-xs font-bold uppercase tracking-wide text-brand-red">
                      Politique
                    </p>

                    <h3 className="mt-1 text-sm font-bold leading-6 text-gray-900 transition-colors group-hover:text-brand-red">
                      Déconstruction d'un réseau de bots automatisés sur les
                      élections
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Il y a 2 jours
                    </p>
                  </Link>

                  <Link
                    to="/verifications"
                    className="group block"
                  >
                    <p className="text-xs font-bold uppercase tracking-wide text-red-600">
                      Santé publique
                    </p>

                    <h3 className="mt-1 text-sm font-bold leading-6 text-gray-900 transition-colors group-hover:text-brand-red">
                      Faux document officiel circulant sur les nouvelles
                      directives
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Il y a 5 jours
                    </p>
                  </Link>

                  <Link
                    to="/verifications"
                    className="group block"
                  >
                    <p className="text-xs font-bold uppercase tracking-wide text-blue-600">
                      Technologie
                    </p>

                    <h3 className="mt-1 text-sm font-bold leading-6 text-gray-900 transition-colors group-hover:text-brand-red">
                      Comment identifier les deepfakes audio de dernière
                      génération
                    </h3>

                    <p className="mt-1 text-xs text-gray-500">
                      Il y a 1 semaine
                    </p>
                  </Link>

                </div>
              </section>

              {/* ===================================================
                  SUBMIT CTA
              ==================================================== */}
              <section className="rounded-xl border border-blue-200 bg-blue-50 p-6 text-center">

                <span className="material-symbols-outlined text-3xl text-blue-700">
                  flag
                </span>

                <h2 className="mt-3 font-display text-lg font-bold text-gray-900">
                  Une information suspecte ?
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Aidez-nous à lutter contre la désinformation. Soumettez
                  un lien ou un fichier pour analyse.
                </p>

                <Link
                  to="/soumettre"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-800"
                >
                  Soumettre un fait
                  <span className="material-symbols-outlined text-[18px]">
                    arrow_forward
                  </span>
                </Link>
              </section>

              {/* ===================================================
                  ENGAGEMENT
              ==================================================== */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">

                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-brand-red">
                    verified_user
                  </span>

                  <h2 className="font-display text-lg font-bold text-gray-900">
                    Notre engagement
                  </h2>
                </div>

                <ul className="mt-5 space-y-4">

                  <li className="flex items-start gap-3 text-sm text-gray-600">
                    <span className="material-symbols-outlined mt-0.5 text-[18px] text-green-600">
                      check_circle
                    </span>
                    <span>Transparence totale des sources</span>
                  </li>

                  <li className="flex items-start gap-3 text-sm text-gray-600">
                    <span className="material-symbols-outlined mt-0.5 text-[18px] text-green-600">
                      check_circle
                    </span>
                    <span>Double vérification par des experts</span>
                  </li>

                  <li className="flex items-start gap-3 text-sm text-gray-600">
                    <span className="material-symbols-outlined mt-0.5 text-[18px] text-green-600">
                      check_circle
                    </span>
                    <span>Neutralité éditoriale stricte</span>
                  </li>

                </ul>

                <Link
                  to="/a-propos"
                  className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-brand-red transition hover:underline"
                >
                  Consulter notre méthodologie
                  <span className="material-symbols-outlined text-[16px]">
                    arrow_forward
                  </span>
                </Link>
              </section>

              {/* ===================================================
                  SOCIAL
              ==================================================== */}
              <section className="rounded-xl border border-gray-200 bg-white p-6">

                <h2 className="font-display text-lg font-bold text-gray-900">
                  Suivez-nous
                </h2>

                <p className="mt-2 text-sm leading-6 text-gray-600">
                  Restez informé des dernières vérifications.
                </p>

                <div className="mt-5 flex gap-3">

                  <a
                    href="#"
                    aria-label="Site web"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-red-50 hover:text-brand-red"
                  >
                    <span className="material-symbols-outlined">
                      public
                    </span>
                  </a>

                  <a
                    href="#"
                    aria-label="Réseaux sociaux"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-red-50 hover:text-brand-red"
                  >
                    <span className="material-symbols-outlined">
                      share
                    </span>
                  </a>

                  <a
                    href="mailto:"
                    aria-label="Email"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-600 transition hover:bg-red-50 hover:text-brand-red"
                  >
                    <span className="material-symbols-outlined">
                      mail
                    </span>
                  </a>

                </div>
              </section>
            </aside>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
