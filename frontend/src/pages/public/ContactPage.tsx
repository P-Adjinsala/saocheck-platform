import { useState } from "react";
import type { FormEvent } from "react";
import PublicLayout from "../../components/public/PublicLayout";
import { api } from "../../services/api";

export default function ContactPage() {
const [form, setForm] = useState({
name: "",
email: "",
subject: "",
message: "",
});

const [status, setStatus] = useState<
"idle" | "sending" | "success" | "error"

> ("idle");

async function handleSubmit(event: FormEvent<HTMLFormElement>) {
event.preventDefault();
setStatus("sending");

```
try {
  await api.post("/contact", form);

  setStatus("success");
  setForm({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
} catch {
  setStatus("error");
}
```

}

return ( <PublicLayout> <main className="min-h-screen bg-[#f8f9fa] text-[#191c1d]"> <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">

```
      {/* Hero */}
      <section className="mb-16 text-center">
        <h1 className="font-display text-[32px] font-bold leading-tight tracking-tight text-[#191c1d]">
          Contactez-nous
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-[1.6] text-[#5b403d]">
          Vous avez une question, une suggestion ou un fait à nous
          soumettre pour vérification ? N'hésitez pas à nous contacter via
          le formulaire ci-dessous ou nos autres canaux.
        </p>
      </section>

      {/* Contact Grid */}
      <section className="mb-16 grid grid-cols-1 gap-6 lg:grid-cols-2">

        {/* Formulaire */}
        <section className="rounded-lg border border-[#e1e3e4] bg-white p-8 shadow-sm">
          <h2 className="font-display text-2xl font-semibold leading-[1.3] text-[#191c1d]">
            Envoyer un message
          </h2>

          {/* Success */}
          {status === "success" && (
            <div className="mt-5 flex items-start gap-3 rounded-lg bg-green-50 p-4 text-sm text-green-800">
              <span className="material-symbols-outlined text-[20px]">
                check_circle
              </span>

              <span>
                Votre message a bien été envoyé.
              </span>
            </div>
          )}

          {/* Error */}
          {status === "error" && (
            <div className="mt-5 flex items-start gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-800">
              <span className="material-symbols-outlined text-[20px]">
                error
              </span>

              <span>
                Le serveur n'est pas disponible. Vérifiez que le backend
                FastAPI est démarré puis réessayez.
              </span>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-6"
          >

            {/* Nom */}
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-xs font-semibold tracking-[0.05em] text-[#191c1d]"
              >
                Nom complet
              </label>

              <input
                id="name"
                name="name"
                type="text"
                placeholder="Votre nom"
                required
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                  })
                }
                className="w-full rounded border border-[#e4beba] bg-[#f3f4f5] px-4 py-2.5 text-sm text-[#191c1d] outline-none transition-shadow placeholder:text-gray-500 focus:border-[#2b5bb5] focus:ring-2 focus:ring-[#2b5bb5]"
              />
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-xs font-semibold tracking-[0.05em] text-[#191c1d]"
              >
                Adresse email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="votre.email@exemple.com"
                required
                value={form.email}
                onChange={(e) =>
                  setForm({
                    ...form,
                    email: e.target.value,
                  })
                }
                className="w-full rounded border border-[#e4beba] bg-[#f3f4f5] px-4 py-2.5 text-sm text-[#191c1d] outline-none transition-shadow placeholder:text-gray-500 focus:border-[#2b5bb5] focus:ring-2 focus:ring-[#2b5bb5]"
              />
            </div>

            {/* Sujet */}
            <div>
              <label
                htmlFor="subject"
                className="mb-2 block text-xs font-semibold tracking-[0.05em] text-[#191c1d]"
              >
                Sujet
              </label>

              <input
                id="subject"
                name="subject"
                type="text"
                placeholder="Sujet de votre message"
                required
                value={form.subject}
                onChange={(e) =>
                  setForm({
                    ...form,
                    subject: e.target.value,
                  })
                }
                className="w-full rounded border border-[#e4beba] bg-[#f3f4f5] px-4 py-2.5 text-sm text-[#191c1d] outline-none transition-shadow placeholder:text-gray-500 focus:border-[#2b5bb5] focus:ring-2 focus:ring-[#2b5bb5]"
              />
            </div>

            {/* Message */}
            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-xs font-semibold tracking-[0.05em] text-[#191c1d]"
              >
                Message
              </label>

              <textarea
                id="message"
                name="message"
                rows={5}
                placeholder="Votre message détaillé..."
                required
                value={form.message}
                onChange={(e) =>
                  setForm({
                    ...form,
                    message: e.target.value,
                  })
                }
                className="w-full resize-none rounded border border-[#e4beba] bg-[#f3f4f5] px-4 py-2.5 text-sm text-[#191c1d] outline-none transition-shadow placeholder:text-gray-500 focus:border-[#2b5bb5] focus:ring-2 focus:ring-[#2b5bb5]"
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={status === "sending"}
              className="flex w-full items-center justify-center gap-2 rounded bg-[#d32f2f] py-3 text-xs font-semibold tracking-[0.05em] text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {status === "sending"
                  ? "Envoi en cours…"
                  : "Envoyer le message"}
              </span>

              {status === "sending" ? (
                <span className="material-symbols-outlined animate-spin text-[18px]">
                  progress_activity
                </span>
              ) : (
                <span className="material-symbols-outlined text-[18px]">
                  send
                </span>
              )}
            </button>
          </form>
        </section>

        {/* Informations de contact */}
        <aside className="flex flex-col">
          <div className="flex h-full flex-col justify-center rounded-lg border border-[#e1e3e4] bg-white p-8 shadow-sm">

            <h2 className="font-display text-2xl font-semibold leading-[1.3] text-[#191c1d]">
              Informations de contact
            </h2>

            <ul className="mt-8 space-y-6">

              {/* Adresse */}
              <li className="flex items-start gap-4">
                <div className="flex shrink-0 items-center justify-center rounded-full bg-[#f3f4f5] p-3">
                  <span className="material-symbols-outlined text-[#af101a]">
                    location_on
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-semibold leading-[1.4] text-[#191c1d]">
                    Adresse
                  </h3>

                  <p className="mt-1 text-sm leading-[1.6] text-[#5b403d]">
                    Avenue Maldom Bada,
                    <br />
                    N'Djamena, Tchad
                  </p>
                </div>
              </li>

              {/* Email */}
              <li className="flex items-start gap-4">
                <div className="flex shrink-0 items-center justify-center rounded-full bg-[#f3f4f5] p-3">
                  <span className="material-symbols-outlined text-[#af101a]">
                    mail
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-semibold leading-[1.4] text-[#191c1d]">
                    Email
                  </h3>

                  <a
                    href="mailto:contact@wenaklabs.org"
                    className="mt-1 block text-sm text-[#2b5bb5] hover:underline"
                  >
                    contact@wenaklabs.org
                  </a>
                </div>
              </li>
            </ul>

            {/* Réseaux sociaux */}
            <div className="mt-10 border-t border-[#e1e3e4] pt-8">
              <h3 className="text-lg font-semibold leading-[1.4] text-[#191c1d]">
                Suivez-nous
              </h3>

              <div className="mt-4 flex gap-4">
                <a
                  href="#"
                  aria-label="Facebook"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f4f5] text-xs font-bold text-[#5b403d] transition-colors hover:bg-[#edeeef]"
                >
                  FB
                </a>

                <a
                  href="#"
                  aria-label="Twitter"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f4f5] text-xs font-bold text-[#5b403d] transition-colors hover:bg-[#edeeef]"
                >
                  TW
                </a>

                <a
                  href="#"
                  aria-label="Instagram"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f4f5] text-xs font-bold text-[#5b403d] transition-colors hover:bg-[#edeeef]"
                >
                  IG
                </a>
              </div>
            </div>

            {/* Soumission */}
            <div className="mt-10 rounded-xl bg-[#eaf4ee] p-6">
              <div className="flex items-start gap-3">
                <span className="material-symbols-outlined text-[#af101a]">
                  fact_check
                </span>

                <div>
                  <p className="font-display font-bold text-[#191c1d]">
                    Une information suspecte ?
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-600">
                    Pour une demande de vérification, utilisez directement
                    notre formulaire de soumission.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </section>

      {/* Carte */}
      <section className="h-80 w-full overflow-hidden rounded-lg border border-[#e1e3e4] bg-[#f3f4f5]">
        <img
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuD3Qttixx8mkePIxoKr5_pB1fPhtPjAl4yu0VxpA4NaTgOb3ICSoouhldYp8RFs_3ya40yyo1dy_JwzpMysLl0yqpDY21nPIjwgPdHs1S-fz9j28d-cOeb1wSaT6ZrgFjJDk9D7iUM3JLbmlGKtRhYLitxr0zIRrjaMNVeTu0m2wIbBS1G0lrCIRtKS0JqEspY4o5t0wLJ0esjLa0CqHcWHXXZNhpNsQnuFjf5LXj7Rydy-vjsJKh_L"
          alt="Carte de localisation de N'Djamena, Tchad"
          className="h-full w-full object-cover"
        />
      </section>
    </div>
  </main>
</PublicLayout>

);
}
