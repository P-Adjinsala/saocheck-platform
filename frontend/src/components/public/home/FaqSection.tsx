import { useState } from "react";
import { Link } from "react-router-dom";
import { faqs as localizedFaqs } from "../../../data/faqs";
import { useLocalized } from "../../../i18n/localized";
import { faqImageUrl } from "../../../pages/public/portailImages";
import { useTr } from "../../editor/useTr";
import { Reveal } from "../motion";
import { PlusIcon } from "../ui";

const NONE = -1;

export default function FaqSection() {
  const faqs = useLocalized(localizedFaqs);
  const tr = useTr();
  // Une seule question ouverte à la fois ; toutes sont fermées au chargement.
  const [open, setOpen] = useState(NONE);

  return (
    <section id="faq" className="scroll-mt-20 bg-gray-100 px-5 py-16 sm:py-24 lg:px-[2.375rem]">
      <div className="mx-auto grid max-w-[100rem] gap-10 lg:grid-cols-[22rem_1fr] lg:gap-14">
        {/* Colonne gauche : introduction et illustration */}
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <span className="inline-block rounded-md rounded-tl-none bg-brand-red/10 px-4 py-1 text-xs font-semibold text-brand-red">
            {tr("portal.home.faq.eyebrow", "Foire aux questions")}
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl">
            {tr("portal.home.faq.title", "Questions fréquentes")}
          </h2>
          <p className="mt-3 text-base leading-7 text-gray-600">
            {tr("portal.home.faq.subtitle", "Les réponses aux questions les plus posées sur notre façon de travailler.")}
          </p>
          <div className="mt-6 overflow-hidden rounded-xl bg-white p-4 shadow-sm ring-1 ring-gray-200">
            <img
              alt={tr("portal.home.faq.imageAlt", "Illustration de la foire aux questions de SaoCheck")}
              className="h-auto w-full rounded-lg object-cover"
              loading="lazy"
              src={faqImageUrl}
            />
          </div>
        </Reveal>

        {/* Colonne droite : questions */}
        <ul className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            const buttonId = `faq-question-${index}`;
            const panelId = `faq-panel-${index}`;

            return (
              <Reveal as="li" key={faq.question} delay={index * 60}>
                <div
                  className={`overflow-hidden rounded-lg ring-1 transition duration-300 ${
                    isOpen
                      ? "bg-gradient-to-br from-brand-red to-red-900 text-white shadow-xl ring-transparent"
                      : "bg-white text-gray-900 shadow-sm ring-gray-200 hover:-translate-y-0.5 hover:shadow-md"
                  }`}
                >
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(isOpen ? NONE : index)}
                    className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6"
                  >
                    <span
                      className={`font-display text-2xl font-extrabold leading-none transition-colors duration-300 ${isOpen ? "text-white/60" : "text-gray-300"}`}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex-1 font-display text-base font-bold leading-6 sm:text-lg">{faq.question}</span>
                    <span
                      aria-hidden="true"
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition duration-300 ${
                        isOpen ? "rotate-45 bg-white text-brand-red" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      <PlusIcon />
                    </span>
                  </button>

                  {/* Ouverture animée ; une réponse fermée est masquée aux lecteurs d'écran et au clavier */}
                  <div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    className={`grid transition-[grid-template-rows] duration-300 ease-out ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-6 pl-[4.25rem] pr-6 sm:pl-[4.75rem]">
                        <p className="text-sm leading-7 text-white/90">{faq.answer}</p>
                        {faq.link && (
                          <Link
                            to={faq.link.to}
                            tabIndex={isOpen ? undefined : -1}
                            className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white underline underline-offset-4 hover:opacity-80"
                          >
                            {faq.link.label}
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
