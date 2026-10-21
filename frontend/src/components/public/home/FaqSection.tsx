import { useState } from "react";
import { Link } from "react-router-dom";
import { faqs } from "../../../data/faqs";
import { faqImageUrl } from "../../../pages/public/portailImages";

export default function FaqSection() {
  const [open, setOpen] = useState<number>(0);

  return (
    <section id="faq" className="scroll-mt-20 bg-gray-100 px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[22rem_1fr] lg:gap-14">
        {/* Colonne gauche : introduction et contact */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <span className="inline-block rounded-md rounded-tl-none bg-brand-red/10 px-4 py-1 text-xs font-semibold text-brand-red">
            Foire aux questions
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-4xl">
            Questions fréquentes
          </h2>
          <p className="mt-3 text-base leading-7 text-gray-600">
            Les réponses aux questions les plus posées sur notre façon de
            travailler.
          </p>

          <div className="mt-6 overflow-hidden rounded-3xl bg-white p-4 shadow-sm ring-1 ring-gray-200">
            <img
              alt="Illustration de la foire aux questions de SaoCheck"
              className="h-auto w-full rounded-2xl object-cover"
              loading="lazy"
              src={faqImageUrl}
            />
          </div>
        </div>

        {/* Colonne droite : questions */}
        <ul className="space-y-4">
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            const panelId = `faq-panel-${index}`;
            return (
              <li
                key={faq.question}
                className={`overflow-hidden rounded-2xl ring-1 transition duration-300 ${
                  isOpen
                    ? "bg-gradient-to-br from-brand-red to-red-900 text-white shadow-xl ring-transparent"
                    : "bg-white text-gray-900 shadow-sm ring-gray-200 hover:-translate-y-0.5 hover:shadow-md"
                }`}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? -1 : index)}
                  className="flex w-full items-center gap-4 px-5 py-5 text-left sm:px-6"
                >
                  <span
                    className={`font-display text-2xl font-extrabold leading-none transition-colors duration-300 ${
                      isOpen ? "text-white/60" : "text-gray-300"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex-1 font-display text-base font-bold leading-6 sm:text-lg">
                    {faq.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition duration-300 ${
                      isOpen ? "rotate-45 bg-white text-brand-red" : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                  </span>
                </button>

                {/* Ouverture animée */}
                <div
                  id={panelId}
                  role="region"
                  className={`grid transition-[grid-template-rows] duration-300 ease-out ${
                    isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="pb-6 pl-[4.25rem] pr-6 sm:pl-[4.75rem]">
                      <p className="text-sm leading-7 text-white/90">{faq.answer}</p>
                      {faq.link && (
                        <Link
                          to={faq.link.to}
                          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-white underline underline-offset-4 hover:opacity-80"
                        >
                          {faq.link.label}
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
