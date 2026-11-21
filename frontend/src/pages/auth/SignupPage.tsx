import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthShell from "../../components/auth/AuthShell";
import { ROUTES } from "../../constants/editorial";
import { authContent } from "../../content/auth";
import { useAuth } from "../../context/AuthContext";
import { useLocalized } from "../../i18n/localized";
import { isApiError } from "../../services/api";
import { authButtonClass, authErrorClass, authInputClass, authLabelClass } from "./authStyles";
import usePageTitle from "../../components/public/usePageTitle";

/*
 * Inscription de l'équipe. Le compte créé est en attente : un administrateur le valide
 * et lui attribue son rôle (fact-checker, éditeur, rédacteur en chef…) avant la première connexion.
 * Le rôle n'est donc pas choisi ici, pour que personne ne puisse s'attribuer des droits.
 */
export default function SignupPage() {
  const { register } = useAuth();
  const text = useLocalized(authContent);
  const c = text.signup;
  usePageTitle(c.title);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function errorMessage(failure: unknown): string {
    if (isApiError(failure, 409)) return c.errExists;
    if (isApiError(failure, 422)) return c.errInvalid;
    if (isApiError(failure, 429)) return failure.message;
    if (isApiError(failure, 0)) return text.common.network;
    return c.errGeneric;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setError("");
    setSubmitting(true);
    try {
      await register(String(data.get("fullname") ?? ""), String(data.get("email") ?? ""), String(data.get("password") ?? ""));
      setDone(true);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setSubmitting(false);
    }
  }

  const shell = { panelTitle: c.panelTitle, panelText: c.panelText, switchLabel: c.switchLabel, switchTo: "/connexion" };

  if (done) {
    return (
      <AuthShell {...shell}>
        <div role="status" className="mx-auto max-w-sm text-center">
          <span aria-hidden="true" className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-brand-light text-2xl text-brand-red">
            <i className="fa-solid fa-user-clock" />
          </span>
          <h2 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-gray-900">{c.doneTitle}</h2>
          <p className="mt-3 text-sm leading-6 text-gray-600">{c.doneText}</p>
          <Link
            to="/connexion"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-brand-red px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            {c.goLogin}
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell {...shell}>
      <div className="text-center">
        <h2 className="font-display text-4xl font-extrabold tracking-tight text-brand-red">{c.title}</h2>
        <p className="mt-2 text-sm text-gray-600">{c.intro}</p>
      </div>

      <form className="mx-auto mt-8 w-full max-w-sm space-y-4" onSubmit={handleSubmit} aria-describedby={error ? "signup-error" : undefined}>
        {error && (
          <p id="signup-error" role="alert" className={authErrorClass}>
            {error}
          </p>
        )}

        <div>
          <label htmlFor="fullname" className={authLabelClass}>
            {c.fullName}
          </label>
          <input
            id="fullname"
            name="fullname"
            type="text"
            autoComplete="name"
            required
            minLength={2}
            maxLength={150}
            placeholder={c.fullNamePlaceholder}
            className={authInputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className={authLabelClass}>
            {text.common.email}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder={text.common.emailPlaceholder}
            className={authInputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={authLabelClass}>
            {text.common.password}
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              required
              minLength={8}
              maxLength={72}
              placeholder={c.passwordPlaceholder}
              className={`${authInputClass} pr-24`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-pressed={showPassword}
              className="absolute inset-y-0 right-5 text-xs font-semibold text-gray-600 hover:text-brand-red"
            >
              {showPassword ? text.common.hide : text.common.show}
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2 px-2 text-xs leading-5 text-gray-600">
          <input type="checkbox" name="terms" required className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-brand-red focus:ring-brand-red" />
          <span>
            {c.acceptBefore}
            <Link to={ROUTES.confidentialite} className="font-semibold text-brand-red hover:underline">
              {c.acceptLink}
            </Link>
            {c.acceptAfter}
          </span>
        </label>

        <button type="submit" disabled={submitting} className={authButtonClass}>
          {submitting ? c.submitting : c.submit}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        {c.hasAccount}{" "}
        <Link to="/connexion" className="font-semibold text-brand-red hover:underline">
          {c.login}
        </Link>
      </p>
    </AuthShell>
  );
}
