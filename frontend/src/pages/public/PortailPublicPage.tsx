import { useState } from "react";
import { Link } from "react-router-dom";
import PublicLayout from "../../components/public/PublicLayout";

const heroImageUrl =
"https://lh3.googleusercontent.com/aida-public/AB6AXuBkqQJn4BJG9KIFrk686bk_9C7H4aGDYYz_ItzvwO8AG2Ki7ahHd5TpOxBb2m2ylaRxcW1h9K1U0QVmm6bhmR3DMe1qcdngb6Y3xyZKvEa3PejAUwGEBuGVOdyo5gXmn3NjGU9evN4sMfoqAVV4laHAwYz1gwA84z7ZVen62_5UIgEUdpirv92lIltP_aThOGbkd9Phi7z1zIg-XoCbv820ExgLYKetXcyCQHvfgSlfmCPXrcH8jwba-lz6MIsq2wBvYZDz5jBBAf6kRQ";

const aboutImageUrl =
"https://lh3.googleusercontent.com/aida-public/AB6AXuAPAPqSffEsm5bX2-NXYPcBcoWp2eGKOBO_31_h-qzLNa1xKB8RsOG1ez189_hFn5q6LrX9Peu-umEB2u3ocpN0cEEnooXZsM_KfRb5WIZa3HYhPAMEIfNj2VpcL_Z64k6pWvqKc7P4Ei3__QPREPzqianGcK6UfLYt0btimXfF6G0lfz9rBUo-vyr1gUcAMc5DmADtF9lABxR-hNh46K7pBMQwZJYRKH_UGDfW_boxyv24fcEcfhVs";

const faqImageUrl =
"https://lh3.googleusercontent.com/aida-public/AB6AXuAYTEkxdQQnZVAZwwHQMBOb2aA4DU5vMEwoLp_4R_EyptUY0MGwpypXiWNQFp_NWm94KjNRl40D9o2NaoZ-nUvsbHQaWk6vXLvDLylc_6hwlXlyfzYI6SqZh3S6IX6reyk3aHsbUo__aHX1_kVIUvqVHMf_1gkSqBbyDe3LtWTKi1Yxjt-5RD_D_KmPHjMcJHIdbckTFOZ8EIIfD6NhMcUkYcJ1N9Dau5tD9HLvEKTL3dngZdS061T8-ZvXOF_RWgNeCk4zPWv8QjjniQ";

const verificationImages = [
"https://lh3.googleusercontent.com/aida-public/AB6AXuDjmDdqg4TfjrdmBGOAZ1sLVsB91_5ksYqImGFqfJHZDHcZCoVIueVq5Vx55LvxxENHnNVfB2-qOzUoAMDsx4ZHKRxdGNq6kmPXdn4tbelTZuKC7RsjrJMOT_5CdLAeciIonDS_4qrXLcAM4zznf04t6u_mbiS7br5Abap_piWAeWWId5ZXbKfNdfrZRVPUQwDnd9z5lmS_IKwA234zM76byw-uRCWoh56mxB6gvv_YqolOLCfdk-tK",
"https://lh3.googleusercontent.com/aida-public/AB6AXuA4UfPX6neyjQBYgpXaOVOYRrDGNHbbO0V65h4UW5L1r-2VIDQ6TGMt-yP6RPQbDjaXJJPCjhn-uEd_35f4bcLLgK7ukPd8WISalKCD_bIi3exwqcOqcjkOjNgzGsKRkI61xKvhpkJsWD4BVNAANNqHP9eS6MpjSNEL2xHy7J7UHRh0KmZrKfj7LbseQxtkU4A8J47McR-WqSM8kYPzSmWzUkXtcSpgvzdaBnEp8AVzqeF2Md8CORoy",
"https://lh3.googleusercontent.com/aida-public/AB6AXuD3x3JRzdsQNPbzDUbEYJhKK26XX_x0VBGum4x_peIx_4I6HhefyMDj-YRWOzvA67DA_TkkGEgRDwPscfa8uMdQ3IFc6vVl4nPtjxKoDKFt8aND7eL1z5GD1o2xBnxFkLhfab89yvAeMg4CphBYsoBajdkQxJxybcL5llxsnL9tzoJ1OHv9kArOFDwlxS36RCXVvpNS8GkxdEU70DZroNtDCGV8LNN5ku8ap_dmejKEcitgADYOAav_",
aboutImageUrl,
"https://lh3.googleusercontent.com/aida-public/AB6AXuDl4G7Gus83IdTM9o81pClaM4B3bmd8AZAwxvEhLOXxOvwjNoQoidj7ZYOEDvnBnkTOeyXA129bGXiQESpiFFaPtM9A93HrMZkkXZB5njn1YBfW2dyRPipKWFvOyr-b5HFjzLO8NCG2dW7GQDzy-ZJqsm7bG38fGB3wq63F4b7JT1iYGo60HWr7L_OBr6U1vTAMAPfrSB0_AS_f1FJGkQUUTfDz50luOjCjqjaDPbtduwId5NpOXWL7",
"https://lh3.googleusercontent.com/aida-public/AB6AXuCq4Y0HMd2kPife0j9FYGbnHN0fRB_qlf5MJcl927EozlBglald6WtKCxwcI2FJyDJiXFGlpahdyBdeqUGa8uz92r9UPVBc4E1gpJgJ5my0Gzw1BxmJKpmoXDA9jWW_7OTS9gy_xBCcBU6nkLqYn61bVt-P_R43WMk3YlQkyZoaU0bipc4uEEwMdyU63bJHeNxKya04HKzGOcwvitusBuZjC7Z7CY3zLMrHWFsBFxravIY_nLpD9GuD",
];

const verifications = [
{
image: verificationImages[0],
alt: "AI Image Verification",
verdict: "Vérifié",
verdictClass: "bg-green-100 text-green-800",
reference: "REP-042",
title: "Analyse d'image - Incident frontalier",
summary:
"L'image partagée date en réalité de 2019 et a été prise dans une autre région. Fact-check authentifié.",
author: "Par J. Dupont",
date: "Aujourd'hui",
},
{
image: verificationImages[1],
alt: "Economic Verification",
verdict: "Faux",
verdictClass: "bg-red-100 text-red-800",
reference: "REP-041",
title: "Vérification rumeur économique",
summary:
"Aucune modification de la taxe sur la monnaie électronique n'a été votée à l'Assemblée Nationale.",
author: "Par IA Auto",
date: "Hier",
},
{
image: verificationImages[2],
alt: "Public Health",
verdict: "Vérifié",
verdictClass: "bg-green-100 text-green-800",
reference: "REP-040",
title: "Analyse communiqué Ministère de l'Éducation",
summary:
"Le calendrier des examens d'État est officiel et conforme aux déclarations du ministre.",
author: "Par A. Mahamat",
date: "04 Août 2026",
},
{
image: verificationImages[3],
alt: "Official Documents",
verdict: "Vérifié",
verdictClass: "bg-green-100 text-green-800",
reference: "REP-039",
title: "Authentification de décret officiel",
summary:
"Le document circulant sur WhatsApp concernant les bourses d'études est authentique.",
author: "Par J. Dupont",
date: "02 Août 2026",
},
{
image: verificationImages[4],
alt: "Social Media Network",
verdict: "Faux",
verdictClass: "bg-red-100 text-red-800",
reference: "REP-038",
title: "Réseau de désinformation identifié",
summary:
"Analyse d'un réseau de comptes coordonnés diffusant des fausses nouvelles sur le climat.",
author: "Par IA Auto",
date: "30 Juil 2026",
},
{
image: verificationImages[5],
alt: "General Fact-Check",
verdict: "Vérifié",
verdictClass: "bg-green-100 text-green-800",
reference: "REP-037",
title: "Vérification des promesses électorales",
summary:
"Suivi en temps réel des déclarations publiques lors du dernier débat national.",
author: "Par A. Mahamat",
date: "28 Juil 2026",
},
];

const faqs = [
{
icon: "monitor",
question: "1. Comment choisissez-vous les informations à vérifier ?",
answer:
"Nous privilégions les affirmations qui présentent un fort potentiel de nuisance ou de confusion publique (santé, politique, sécurité, environnement) et celles qui sont devenues virales sur les réseaux sociaux ou largement diffusées dans les médias. Notre sélection s'appuie sur la remontée d'informations par notre communauté, les tendances en ligne, et une veille médiatique constante. Nous nous engageons à la neutralité, en évitant de vérifier uniquement des contenus d'une seule orientation politique ou idéologique.",
},
{
icon: "flask",
question: "2. Quelle est votre méthodologie pour vérifier une information ?",
answer:
"Chaque vérification suit une démarche structurée reposant sur l'identification de l'affirmation, la recherche de sources fiables, le croisement des informations, l'analyse des preuves disponibles et la formulation d'un verdict documenté.",
},
{
icon: "book",
question:
"3. Comment puis-je développer mes propres compétences en EMI pour mieux déceler la désinformation ?",
answer:
"SaoCheck propose progressivement des ressources et contenus d'éducation aux médias et à l'information afin d'aider chacun à développer son esprit critique, vérifier les sources, reconnaître les manipulations et mieux comprendre le contexte des informations diffusées en ligne.",
},
];

export default function PortailPublicPage() {
const [query, setQuery] = useState("");
const [verdict, setVerdict] = useState("Tous les verdicts");
const [openFaq, setOpenFaq] = useState(0);

const filteredVerifications = verifications.filter((item) => {
const search = query.toLowerCase().trim();

const matchesQuery =
  !search ||
  `${item.title} ${item.summary} ${item.reference} ${item.author}`
    .toLowerCase()
    .includes(search);

const matchesVerdict =
  verdict === "Tous les verdicts" || item.verdict === verdict;

return matchesQuery && matchesVerdict;

});

return ( <PublicLayout> <main className="min-h-screen">
{/* Hero Section */} <section className="relative overflow-hidden bg-brand-light py-16 sm:py-24 lg:py-32"> <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"> <div className="lg:grid lg:grid-cols-12 lg:gap-8"> <div className="flex flex-col justify-center text-center sm:text-center md:mx-auto md:max-w-2xl lg:col-span-6 lg:mx-0 lg:text-left"> <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-brand-red sm:text-5xl md:text-6xl lg:text-5xl xl:text-6xl">
1ère Plateforme de Fact- <br />
Checking Chad </h1>

```
            <p className="mt-6 text-base leading-relaxed text-gray-600 sm:mx-auto sm:max-w-xl sm:text-lg lg:mx-0">
              SaoCheck est une plateforme indépendante dédiée à la lutte
              contre les fake news et la désinformation en République du
              Chad. Elle se concentre sur la vérification des faits et
              l'éducation aux médias, visant à promouvoir une information
              fiable et éclairée.
            </p>

            <div className="mt-8 gap-4 sm:flex sm:justify-center lg:justify-start">
              <Link
                to="/a-propos"
                className="inline-flex items-center justify-center rounded-full border border-transparent bg-brand-red px-8 py-3.5 text-base font-medium text-white shadow-sm transition-colors hover:opacity-90 md:text-lg"
              >
                En savoir plus

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ml-2 h-5 w-5"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </Link>

              <Link
                to="/analyser"
                className="mt-3 inline-flex items-center justify-center rounded-full border border-gray-200 bg-white px-8 py-3.5 text-base font-medium text-gray-900 shadow-sm transition-colors hover:bg-gray-50 sm:mt-0 md:text-lg"
              >
                Tester l'analyse IA

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="ml-2 h-5 w-5 text-gray-400"
                >
                  <path d="M12 8V4H8" />
                  <rect width="16" height="12" x="4" y="8" rx="2" />
                  <path d="M2 14h2" />
                  <path d="M20 14h2" />
                  <path d="M15 13v2" />
                  <path d="M9 13v2" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="relative mt-12 sm:mx-auto sm:max-w-lg lg:col-span-6 lg:mx-0 lg:mt-0 lg:flex lg:max-w-none lg:items-center">
            <div className="mx-auto w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
              <div className="flex min-h-[300px] items-center justify-center gap-8 p-8 pb-12">
                <img
                  alt="SaoCheck Fact-Checking Illustration"
                  className="mx-auto h-auto w-full rounded-xl object-cover"
                  src={heroImageUrl}
                />
              </div>

              <div className="bg-gray-100 px-6 py-3 text-center text-sm font-medium text-gray-500">
                Vérification certifiée par SaoCheck AI
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* About / Mission */}
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="items-center lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <span className="text-sm font-bold uppercase tracking-wider text-brand-red">
              Notre Mission
            </span>

            <h2 className="mb-6 mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              À propos de SaoCheck
            </h2>

            <p className="mb-8 text-lg leading-relaxed text-gray-600">
              SaoCheck est une initiative citoyenne dédiée à la lutte
              contre la désinformation et la promotion de l'intégrité de
              l'information au Tchad. Notre plateforme combine expertise
              humaine et intelligence artificielle pour vérifier les faits,
              analyser les médias et éduquer le public.
            </p>

            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div className="flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-brand-red">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.34-4.34" />
                  </svg>
                </div>

                <h3 className="font-bold text-gray-900">
                  Vérification Factuelle
                </h3>

                <p className="text-sm text-gray-500">
                  Analyse rigoureuse des rumeurs circulantes.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-brand-red">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-6 w-6"
                  >
                    <path d="M12 8V4H8" />
                    <rect height="12" rx="2" width="16" x="4" y="8" />
                    <path d="M2 14h2" />
                    <path d="M20 14h2" />
                    <path d="M15 13v2" />
                    <path d="M9 13v2" />
                  </svg>
                </div>

                <h3 className="font-bold text-gray-900">
                  Veille Technologique
                </h3>

                <p className="text-sm text-gray-500">
                  Utilisation de l'IA pour détecter les contenus suspects
                  en temps réel.
                </p>
              </div>

              <div className="flex flex-col gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-brand-red">
                  <svg
                    className="h-6 w-6"
                    fill="none"
                    height="24"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 24 24"
                    width="24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path d="M12 5v16" />
                    <path d="m16 12 2 2 4-4" />
                    <path d="M22 6V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2h4.001A2 2 0 0 0 22 17v-1.344" />
                  </svg>
                </div>

                <h3 className="font-bold text-gray-900">
                  Éducation aux Médias
                </h3>

                <p className="text-sm text-gray-500">
                  Formations et ressources pour développer l'esprit
                  critique.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-12 lg:col-span-5 lg:mt-0">
            <div className="relative">
              <div className="absolute -inset-4 -rotate-2 transform rounded-3xl bg-brand-red/5" />

              <img
                alt="About SaoCheck"
                className="relative h-auto w-full rounded-2xl object-cover shadow-lg"
                src={aboutImageUrl}
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    {/* Latest Verifications */}
    <section className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-brand-red">
              Dernières Enquêtes
            </span>

            <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
              Dernières Informations Vérifiées
            </h2>
          </div>

          <Link
            to="/verifications"
            className="mt-4 inline-flex items-center font-medium text-brand-red hover:text-red-700 md:mt-0"
          >
            Voir toutes les vérifications

            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ml-1 h-4 w-4"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </Link>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row">
          <div className="relative max-w-2xl flex-grow">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 text-gray-400"
              >
                <path d="m21 21-4.34-4.34" />
                <circle cx="11" cy="11" r="8" />
              </svg>
            </div>

            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-10 pr-3 text-sm placeholder-gray-500 focus:border-brand-red focus:outline-none focus:ring-1 focus:ring-brand-red"
              placeholder="Rechercher une vérification..."
              type="text"
            />
          </div>

          <div className="flex items-center gap-2">
            <label
              className="whitespace-nowrap text-sm font-medium text-gray-700"
              htmlFor="verdict-filter"
            >
              Verdict :
            </label>

            <select
              value={verdict}
              onChange={(event) => setVerdict(event.target.value)}
              className="block w-full rounded-lg border border-gray-200 bg-gray-50 py-3 pl-3 pr-10 text-sm focus:border-brand-red focus:outline-none focus:ring-brand-red sm:text-sm"
              id="verdict-filter"
            >
              <option>Tous les verdicts</option>
              <option>Vérifié</option>
              <option>Faux</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {filteredVerifications.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredVerifications.map((item) => (
              <article
                key={item.reference}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow duration-300 hover:shadow-lg"
              >
                <div className="aspect-video w-full overflow-hidden">
                  <img
                    alt={item.alt}
                    className="h-full w-full object-cover"
                    src={item.image}
                  />
                </div>

                <div className="flex-grow p-6">
                  <div className="mb-4 flex items-start justify-between">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${item.verdictClass}`}
                    >
                      {item.verdict}
                    </span>

                    <span className="font-mono text-xs text-gray-500">
                      {item.reference}
                    </span>
                  </div>

                  <h3 className="mb-2 line-clamp-2 text-lg font-bold text-gray-900">
                    {item.title}
                  </h3>

                  <p className="line-clamp-3 text-sm text-gray-600">
                    {item.summary}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 bg-gray-50/50 px-6 py-4 text-xs text-gray-500">
                  <span>{item.author}</span>
                  <span>{item.date}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-gray-200 bg-gray-50 px-6 py-12 text-center">
            <p className="text-sm text-gray-500">
              Aucune vérification ne correspond à votre recherche.
            </p>
          </div>
        )}
      </div>
    </section>

    {/* FAQ Section */}
    <section
      id="faq"
      className="scroll-mt-20 bg-brand-light py-16 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="items-start lg:grid lg:grid-cols-12 lg:gap-12">
          <div className="mb-10 flex flex-col justify-center lg:col-span-5 lg:mb-0">
            <img
              alt="SaoCheck FAQ Illustration"
              className="h-auto w-full rounded-2xl object-cover shadow-sm"
              src={faqImageUrl}
            />
          </div>

          <div className="space-y-4 lg:col-span-7">
            <div className="mb-8">
              <span className="text-sm font-bold uppercase tracking-wider text-brand-red">
                Vous avez des questions ? Voici pour vous notre
              </span>

              <h2 className="mt-2 text-3xl font-extrabold text-gray-900 sm:text-4xl">
                Foire Aux Questions
              </h2>
            </div>

            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;

              return (
                <div
                  key={faq.question}
                  className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : index)}
                    className="flex w-full items-center justify-between px-6 py-5 focus:outline-none"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-red-100 text-brand-red">
                        {faq.icon === "monitor" && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-5 w-5"
                          >
                            <rect
                              width="20"
                              height="14"
                              x="2"
                              y="3"
                              rx="2"
                            />
                            <line x1="8" x2="16" y1="21" y2="21" />
                            <line x1="12" x2="12" y1="17" y2="21" />
                          </svg>
                        )}

                        {faq.icon === "flask" && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-5 w-5"
                          >
                            <path d="M14 2v6a2 2 0 0 0 .245.96l5.51 10.08A2 2 0 0 1 18 22H6a2 2 0 0 1-1.755-2.96l5.51-10.08A2 2 0 0 0 10 8V2" />
                            <path d="M6.453 15h11.094" />
                            <path d="M8.5 2h7" />
                          </svg>
                        )}

                        {faq.icon === "book" && (
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-5 w-5"
                          >
                            <path d="M12 5v16" />
                            <path d="m16 12 2 2 4-4" />
                            <path d="M22 6V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2h4.001A2 2 0 0 0 22 17v-1.344" />
                          </svg>
                        )}
                      </div>

                      <span className="text-left text-lg font-bold text-gray-900">
                        {faq.question}
                      </span>
                    </div>

                    {isOpen ? (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5 flex-shrink-0 text-gray-400"
                      >
                        <path d="M5 12h14" />
                      </svg>
                    ) : (
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-5 w-5 flex-shrink-0 text-gray-400"
                      >
                        <path d="M5 12h14" />
                        <path d="M12 5v14" />
                      </svg>
                    )}
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 pt-0">
                      <p className="text-sm leading-relaxed text-gray-600">
                        {faq.answer}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  </main>
</PublicLayout>

);
}
