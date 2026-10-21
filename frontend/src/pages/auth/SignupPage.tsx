import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell from "../../components/auth/AuthShell";
import { ROUTES } from "../../constants/editorial";

type Role = "public" | "analyst" | "admin";

const roles: { value: Role; title: string; hint: string }[] = [
  { value: "public", title: "Utilisateur public", hint: "Consultation" },
  { value: "analyst", title: "Analyste média", hint: "Investigation" },
  { value: "admin", title: "Administrateur", hint: "Gestion" },
];

const labelClass = "mb-1 block pl-5 text-xs font-semibold text-gray-600";
const inputClass =
  "w-full rounded-full border border-transparent bg-brand-light px-6 py-3.5 text-sm text-gray-900 placeholder:text-gray-500 outline-none transition focus:border-brand-red focus:bg-white focus:ring-2 focus:ring-brand-red/20";

export default function SignupPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("public");
  const [showPassword, setShowPassword] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // TODO: brancher sur le backend d'authentification une fois prêt (envoyer aussi le rôle).
    navigate("/connexion");
  }

  return (
    <AuthShell
      panelTitle="Bienvenue !"
      panelText="Créez votre compte pour rejoindre l'espace SaoCheck."
      switchLabel="Se connecter"
      switchTo="/connexion"
    >
      <div className="text-center">
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-brand-red">
          Créer un compte
        </h2>
        <p className="mt-2 text-sm text-gray-600">
          Remplissez les informations ci-dessous pour démarrer.
        </p>
      </div>

      <form className="mx-auto mt-8 w-full max-w-sm space-y-4" onSubmit={handleSubmit}>
        {/* Rôle */}
        <fieldset>
          <legend className="mb-2 pl-5 text-xs font-semibold text-gray-600">
            Votre rôle
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {roles.map((item) => (
              <label key={item.value} className="cursor-pointer">
                <input
                  type="radio"
                  name="role"
                  value={item.value}
                  checked={role === item.value}
                  onChange={() => setRole(item.value)}
                  className="peer sr-only"
                />
                <span className="flex h-full flex-col items-center rounded-2xl border border-gray-200 bg-white px-2 py-3 text-center transition peer-checked:border-brand-red peer-checked:bg-brand-light peer-focus-visible:ring-2 peer-focus-visible:ring-brand-red/40">
                  <span className="text-xs font-semibold leading-tight text-gray-900">
                    {item.title}
                  </span>
                  <span className="mt-1 text-[11px] text-gray-500">{item.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="fullname" className={labelClass}>
            Nom complet
          </label>
          <input
            id="fullname"
            name="fullname"
            type="text"
            autoComplete="name"
            required
            placeholder="Prénom Nom"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            Adresse e-mail
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="vous@organisation.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            Mot de passe
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              placeholder="8 caractères minimum"
              className={`${inputClass} pr-24`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-5 text-xs font-semibold text-gray-600 hover:text-brand-red"
            >
              {showPassword ? "Masquer" : "Afficher"}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2 px-2 text-xs leading-5 text-gray-600">
          <input
            type="checkbox"
            name="terms"
            required
            className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-red focus:ring-brand-red"
          />
          <span>
            J'accepte la{" "}
            <Link
              to={ROUTES.confidentialite}
              className="font-semibold text-brand-red hover:underline"
            >
              politique de confidentialité
            </Link>
            .
          </span>
        </label>

        <button
          type="submit"
          className="mx-auto mt-2 flex w-full items-center justify-center rounded-full bg-brand-red px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 sm:w-auto"
        >
          Créer mon compte
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Déjà un compte ?{" "}
        <Link to="/connexion" className="font-semibold text-brand-red hover:underline">
          Se connecter
        </Link>
      </p>
    </AuthShell>
  );
}
