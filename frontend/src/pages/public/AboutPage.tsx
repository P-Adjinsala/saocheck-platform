import PublicLayout from "../../components/public/PublicLayout";

const steps = [
{
number: "1",
icon: "report_problem",
title: "Signalement",
text: "Collecte des affirmations suspectes via notre communauté et nos algorithmes de veille.",
color: "bg-red-100 text-red-800",
connector: "hover:bg-brand-red",
},
{
number: "2",
icon: "search",
title: "Investigation",
text: "Recherche approfondie des sources, croisement des données et analyse du contexte.",
color: "bg-blue-100 text-blue-800",
connector: "hover:bg-secondary",
},
{
number: "3",
icon: "fact_check",
title: "Vérification",
text: "Évaluation finale basée sur des preuves tangibles par notre équipe d'experts.",
color: "bg-green-100 text-green-800",
connector: "hover:bg-green-700",
},
{
number: "4",
icon: "publish",
title: "Publication",
text: "Diffusion claire et transparente du verdict avec accès aux sources utilisées.",
color: "bg-brand-red text-white",
connector: "",
},
];

const values = [
{
title: "Impartialité",
text: "Nous traitons chaque affirmation avec la même rigueur, indépendamment de son origine politique ou sociale.",
border: "border-brand-red",
},
{
title: "Transparence",
text: "Nos méthodes et nos sources sont toujours rendues publiques pour permettre la vérification par les pairs.",
border: "border-secondary",
},
{
title: "Rigueur",
text: "Nos analyses s'appuient sur des données factuelles et une méthodologie scientifique stricte.",
border: "border-green-700",
},
];

export default function AboutPage() {
return ( <PublicLayout> <main className="flex-grow flex flex-col">
{/* Hero Section */} <section className="relative flex h-[60vh] min-h-[400px] w-full items-center justify-center overflow-hidden bg-white"> <div className="absolute inset-0 z-0">
<div
className="h-full w-full bg-cover bg-center opacity-40"
style={{
backgroundImage:
"url('https://lh3.googleusercontent.com/aida-public/AB6AXuBtgkejsIe1HFJ5ifBsSqYSxyCxNqywKJ_uHMF-zzlkYuD1fKKckvZKtf7gBcBSUl1pmklYo0juigqCn5eWkmKEf2XBWLl5r8c_mY1WYgcFAOA4tOd4mB_YoXzzXXuryvRq009HNzGGckAK2hTZKAmEyvrqU_rMQ8ebS1cxEaxDH649NLDlQ4pE3mx-Ocu4Sa7tdCkTyKCLuDiXJbXLA8f6bIWryfxguRRaZ0xZOldwY3RXP5eYat3J')",
}}
/>

```
        <div className="absolute inset-0 bg-gradient-to-t from-white via-white/30 to-transparent" />
      </div>

      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
          Notre Mission pour un Tchad Mieux Informé
        </h1>

        <p className="mx-auto mt-5 max-w-3xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
          SaoCheck.ai s'engage à lutter contre la désinformation par des
          analyses factuelles rigoureuses, en offrant une plateforme
          transparente et accessible à tous.
        </p>
      </div>
    </section>

    {/* Vision & Mission */}
    <section className="w-full px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 md:grid-cols-2">
        {/* Vision */}
        <article className="rounded-lg border border-gray-200 bg-white p-8">
          <div className="mb-4 flex items-center text-brand-red">
            <span className="material-symbols-outlined mr-3 text-3xl">
              visibility
            </span>

            <h2 className="font-display text-2xl font-semibold text-gray-900">
              Notre Vision
            </h2>
          </div>

          <p className="leading-relaxed text-gray-600">
            Créer un écosystème numérique sain au Tchad où chaque citoyen
            peut accéder à des informations fiables et vérifiées. Nous
            croyons que la transparence et l'éducation aux médias sont
            essentielles pour une société démocratique forte.
          </p>
        </article>

        {/* Mission */}
        <article className="rounded-lg border border-gray-200 bg-white p-8">
          <div className="mb-4 flex items-center text-brand-red">
            <span className="material-symbols-outlined mr-3 text-3xl">
              flag
            </span>

            <h2 className="font-display text-2xl font-semibold text-gray-900">
              Notre Mission
            </h2>
          </div>

          <p className="leading-relaxed text-gray-600">
            Lutter activement contre la propagation de fausses nouvelles
            en fournissant des outils d'analyse de pointe et des
            vérifications manuelles rigoureuses. Nous visons à outiller
            les journalistes, les institutions et le grand public pour
            distinguer le vrai du faux.
          </p>
        </article>
      </div>
    </section>

    {/* Methodology */}
    <section className="w-full bg-gray-50 px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-7xl">
        <h2 className="mb-12 text-center font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">
          Notre Méthodologie
        </h2>

        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <article
              key={step.number}
              className="group relative rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
            >
              {/* Icon */}
              <div
                className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full ${step.color}`}
              >
                <span className="material-symbols-outlined text-3xl">
                  {step.icon}
                </span>
              </div>

              {/* Title */}
              <h3 className="mb-2 text-center font-display text-lg font-semibold text-gray-900">
                {step.number}. {step.title}
              </h3>

              {/* Description */}
              <p className="text-center text-sm leading-6 text-gray-600">
                {step.text}
              </p>

              {/* Connector */}
              {index < steps.length - 1 && (
                <div
                  className={`absolute left-[60%] top-14 -z-10 hidden h-[2px] w-full bg-gray-300 transition-colors lg:block ${step.connector}`}
                />
              )}
            </article>
          ))}
        </div>
      </div>
    </section>

    {/* Values */}
    <section className="w-full px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2 className="font-display text-3xl font-extrabold text-gray-900 sm:text-4xl">
            Nos Valeurs d'Indépendance
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
            Notre crédibilité repose sur un engagement inébranlable envers
            l'impartialité et la rigueur professionnelle.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {values.map((value) => (
            <article
              key={value.title}
              className={`border-l-4 ${value.border} bg-white p-6 shadow-sm`}
            >
              <h3 className="mb-2 font-display text-lg font-semibold text-gray-900">
                {value.title}
              </h3>

              <p className="text-sm leading-6 text-gray-600">
                {value.text}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  </main>
</PublicLayout>

);
}
