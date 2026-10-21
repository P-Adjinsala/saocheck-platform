
import { useMemo, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";

type UserRole =
  | "administrator"
  | "seniorFactChecker"
  | "mediaEditor"
  | "analyst";

type UserStatus = "active" | "pending" | "disabled";

interface UserFormData {
  fullName: string;
  email: string;
  phone: string;
  organization: string;
  role: UserRole;
  status: UserStatus;
  password: string;
  confirmPassword: string;
}

const initialForm: UserFormData = {
  fullName: "",
  email: "",
  phone: "",
  organization: "",
  role: "analyst",
  status: "active",
  password: "",
  confirmPassword: "",
};

export default function NouvelUtilisateurPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState<UserFormData>(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const passwordStrength = useMemo(() => {
    const password = form.password;

    if (!password) {
      return { label: "", width: "w-0" };
    }

    if (password.length < 8) {
      return { label: "Faible", width: "w-1/3" };
    }

    const hasLetters = /[A-Za-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecial = /[^A-Za-z0-9]/.test(password);

    if (hasLetters && hasNumbers && hasSpecial) {
      return { label: "Forte", width: "w-full" };
    }

    return { label: "Moyenne", width: "w-2/3" };
  }, [form.password]);

  function updateField<K extends keyof UserFormData>(
    field: K,
    value: UserFormData[K],
  ) {
    setForm((current) => ({ ...current, [field]: value }));

    setErrors((current) => {
      if (!current[field]) return current;

      const next = { ...current };
      delete next[field];
      return next;
    });

    setSubmitError("");
  }

  function validate(): boolean {
    const nextErrors: Record<string, string> = {};

    if (!form.fullName.trim()) {
      nextErrors.fullName = "Le nom complet est obligatoire.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "L’adresse e-mail est obligatoire.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = "Veuillez saisir une adresse e-mail valide.";
    }

    if (!form.organization.trim()) {
      nextErrors.organization = "L’organisation est obligatoire.";
    }

    if (!form.password) {
      nextErrors.password = "Le mot de passe est obligatoire.";
    } else if (form.password.length < 8) {
      nextErrors.password =
        "Le mot de passe doit contenir au moins 8 caractères.";
    }

    if (!form.confirmPassword) {
      nextErrors.confirmPassword =
        "Veuillez confirmer le mot de passe.";
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword =
        "Les mots de passe ne correspondent pas.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    /*
     * Cette page n'est pas encore connectée à un endpoint de création
     * d'utilisateur. On ne simule donc pas une création réussie.
     */
    setSubmitError(
      "La création réelle du compte nécessite la connexion à l’API d’administration.",
    );
  }

  const inputClass =
    "mt-2 w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors focus:border-[#af101a] focus:ring-2 focus:ring-[#af101a]/10";

  const labelClass = "block text-sm font-semibold text-gray-700";

  return (
    <AppShell>
      <main className="min-h-full bg-brand-bg">
        <div className="px-4 py-6 md:px-6 lg:px-8">
          <div className="mx-auto max-w-5xl">
            <nav
              aria-label="Fil d’Ariane"
              className="mb-5 flex items-center gap-2 text-sm text-gray-500"
            >
              <button
                type="button"
                onClick={() => navigate("/administration")}
                className="transition-colors hover:text-[#af101a]"
              >
                Administration
              </button>
              <span aria-hidden="true">/</span>
              <span className="font-medium text-gray-800">
                Ajouter un utilisateur
              </span>
            </nav>

            <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Ajouter un utilisateur
                </h1>
                <p className="mt-1 text-sm text-gray-500">
                  Renseignez les informations du nouveau compte SaoCheck.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate("/administration")}
                className="rounded-md border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-50"
              >
                Retour à l’administration
              </button>
            </header>

            <form onSubmit={handleSubmit} noValidate>
              <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                <div className="border-b border-gray-200 px-5 py-5 md:px-6">
                  <h2 className="text-base font-bold text-gray-900">
                    Informations du compte
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Les champs marqués d’un astérisque sont obligatoires.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-x-6 gap-y-5 px-5 py-6 md:grid-cols-2 md:px-6">
                  <div>
                    <label htmlFor="fullName" className={labelClass}>
                      Nom complet *
                    </label>
                    <input
                      id="fullName"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={form.fullName}
                      onChange={(event) =>
                        updateField("fullName", event.target.value)
                      }
                      placeholder="Ex. Jean Dupont"
                      aria-invalid={Boolean(errors.fullName)}
                      className={inputClass}
                    />
                    {errors.fullName && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Adresse e-mail *
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      placeholder="exemple@organisation.org"
                      aria-invalid={Boolean(errors.email)}
                      className={inputClass}
                    />
                    {errors.email && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="phone" className={labelClass}>
                      Téléphone
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(event) =>
                        updateField("phone", event.target.value)
                      }
                      placeholder="+235 XX XX XX XX"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="organization" className={labelClass}>
                      Organisation *
                    </label>
                    <input
                      id="organization"
                      name="organization"
                      type="text"
                      value={form.organization}
                      onChange={(event) =>
                        updateField("organization", event.target.value)
                      }
                      placeholder="Ex. WenakLabs"
                      aria-invalid={Boolean(errors.organization)}
                      className={inputClass}
                    />
                    {errors.organization && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {errors.organization}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="role" className={labelClass}>
                      Rôle *
                    </label>
                    <select
                      id="role"
                      name="role"
                      value={form.role}
                      onChange={(event) =>
                        updateField("role", event.target.value as UserRole)
                      }
                      className={inputClass}
                    >
                      <option value="administrator">Administrateur</option>
                      <option value="seniorFactChecker">
                        Senior Fact-checker
                      </option>
                      <option value="mediaEditor">Media Editor</option>
                      <option value="analyst">Analyste</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="status" className={labelClass}>
                      Statut *
                    </label>
                    <select
                      id="status"
                      name="status"
                      value={form.status}
                      onChange={(event) =>
                        updateField("status", event.target.value as UserStatus)
                      }
                      className={inputClass}
                    >
                      <option value="active">Actif</option>
                      <option value="pending">En attente</option>
                      <option value="disabled">Désactivé</option>
                    </select>
                  </div>
                </div>

                <div className="border-t border-gray-200 px-5 py-6 md:px-6">
                  <h2 className="text-base font-bold text-gray-900">
                    Sécurité du compte
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Le mot de passe doit contenir au moins huit caractères.
                  </p>

                  <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 md:grid-cols-2">
                    <div>
                      <label htmlFor="password" className={labelClass}>
                        Mot de passe *
                      </label>
                      <div className="relative">
                        <input
                          id="password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={form.password}
                          onChange={(event) =>
                            updateField("password", event.target.value)
                          }
                          placeholder="Minimum 8 caractères"
                          aria-invalid={Boolean(errors.password)}
                          className={`${inputClass} pr-20`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((value) => !value)}
                          aria-label={
                            showPassword
                              ? "Masquer le mot de passe"
                              : "Afficher le mot de passe"
                          }
                          className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-xs font-medium text-gray-600 hover:text-[#af101a]"
                        >
                          {showPassword ? "Masquer" : "Afficher"}
                        </button>
                      </div>

                      {form.password && (
                        <div className="mt-2">
                          <div
                            className="h-1.5 overflow-hidden rounded-full bg-gray-100"
                            aria-label={`Force du mot de passe : ${passwordStrength.label}`}
                          >
                            <div
                              className={`h-full rounded-full bg-[#af101a] transition-all ${passwordStrength.width}`}
                            />
                          </div>
                          <p className="mt-1 text-xs text-gray-500">
                            Niveau : {passwordStrength.label}
                          </p>
                        </div>
                      )}

                      {errors.password && (
                        <p className="mt-1.5 text-xs text-red-600">
                          {errors.password}
                        </p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="confirmPassword" className={labelClass}>
                        Confirmation du mot de passe *
                      </label>
                      <div className="relative">
                        <input
                          id="confirmPassword"
                          name="confirmPassword"
                          type={showConfirmPassword ? "text" : "password"}
                          autoComplete="new-password"
                          value={form.confirmPassword}
                          onChange={(event) =>
                            updateField("confirmPassword", event.target.value)
                          }
                          placeholder="Saisissez à nouveau le mot de passe"
                          aria-invalid={Boolean(errors.confirmPassword)}
                          className={`${inputClass} pr-20`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword((value) => !value)
                          }
                          aria-label={
                            showConfirmPassword
                              ? "Masquer la confirmation"
                              : "Afficher la confirmation"
                          }
                          className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-xs font-medium text-gray-600 hover:text-[#af101a]"
                        >
                          {showConfirmPassword ? "Masquer" : "Afficher"}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="mt-1.5 text-xs text-red-600">
                          {errors.confirmPassword}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="mx-5 mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 md:mx-6"
                  >
                    {submitError}
                  </div>
                )}

                <div className="flex flex-col-reverse gap-3 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end md:px-6">
                  <button
                    type="button"
                    onClick={() => navigate("/administration")}
                    disabled={isSaving}
                    className="rounded-md border border-gray-300 bg-white px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-50"
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="rounded-md bg-[#af101a] px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? "Enregistrement..." : "Créer l’utilisateur"}
                  </button>
                </div>
              </section>
            </form>
          </div>
        </div>
      </main>
    </AppShell>
  );
}
