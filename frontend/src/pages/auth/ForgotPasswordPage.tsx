import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthShell from "../../components/auth/AuthShell";
import { authContent } from "../../content/auth";
import { useLocalized } from "../../i18n/localized";
import { api, isApiError } from "../../services/api";
import { authButtonClass, authErrorClass, authInputClass, authLabelClass } from "./authStyles";
import usePageTitle from "../../components/public/usePageTitle";

/*
 * Mot de passe oublié : l'API envoie un lien par e-mail si un compte actif correspond.
 * La réponse est la même dans tous les cas, pour ne pas révéler quelles adresses ont un compte.
 */
export default function ForgotPasswordPage() {
  const text = useLocalized(authContent);
  const c = text.forgot;
  usePageTitle(c.panelTitle.replace(/\s*[?؟]$/, ""));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    setError("");
    setSubmitting(true);
    try {
      await api.post("/auth/password/forgot", { email });
      setDone(true);
    } catch (failure) {
      if (isApiError(failure, 422)) setError(c.errEmail);
      else if (isApiError(failure, 429)) setError(failure.message);
      else if (isApiError(failure, 0)) setError(text.common.network);
      else setError(c.errGeneric);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell panelTitle={c.panelTitle} panelText={c.panelText} switchLabel={text.login.submit} switchTo="/connexion">
      {done ? (
        <div role="status" className="mx-auto max-w-sm text-center">
          <span aria-hidden="true" className="mx-auto flex h-16 w-16 items-center justify-center rounded-lg bg-brand-light text-2xl text-brand-red">
            <i className="fa-solid fa-envelope-open-text" />
          </span>
          <h2 className="mt-6 font-display text-3xl font-extrabold tracking-tight text-gray-900">{c.doneTitle}</h2>
          <p className="mt-3 text-sm leading-6 text-gray-600">{c.doneText}</p>
          <Link
            to="/connexion"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-brand-red px-10 py-3.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90"
          >
            {text.common.backToLogin}
          </Link>
        </div>
      ) : (
        <>
          <div className="text-center">
            <h2 className="font-display text-4xl font-extrabold tracking-tight text-brand-red">{c.title}</h2>
            <p className="mt-2 text-sm text-gray-600">{c.intro}</p>
          </div>

          <form className="mx-auto mt-8 w-full max-w-sm space-y-4" onSubmit={handleSubmit} aria-describedby={error ? "forgot-error" : undefined}>
            {error && (
              <p id="forgot-error" role="alert" className={authErrorClass}>
                {error}
              </p>
            )}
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
                autoFocus
                placeholder={text.common.emailPlaceholder}
                className={authInputClass}
              />
            </div>
            <button type="submit" disabled={submitting} className={authButtonClass}>
              {submitting ? c.submitting : c.submit}
            </button>
          </form>

          <p className="mt-6 text-center text-sm">
            <Link to="/connexion" className="font-semibold text-brand-red hover:underline">
              {text.common.backToLogin}
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
