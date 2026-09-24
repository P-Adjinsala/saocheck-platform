import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

type UserRole =
| "administrator"
| "seniorFactChecker"
| "mediaEditor"
| "analyst";

type UserStatus = "active" | "pending" | "disabled";

interface FormData {
fullName: string;
email: string;
phone: string;
organization: string;
role: UserRole;
status: UserStatus;
password: string;
confirmPassword: string;
}

const initialForm: FormData = {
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
const { t } = useLanguage();

const [form, setForm] = useState<FormData>(initialForm);
const [showPassword, setShowPassword] = useState(false);
const [showConfirmPassword, setShowConfirmPassword] = useState(false);
const [errors, setErrors] = useState<Record<string, string>>({});
const [isSaving, setIsSaving] = useState(false);

const passwordStrength = useMemo(() => {
if (!form.password) {
return {
label: "",
width: "w-0",
};
}

if (form.password.length < 8) {
  return {
    label: "Faible",
    width: "w-1/3",
  };
}

const hasLetters = /[A-Za-z]/.test(form.password);
const hasNumbers = /\d/.test(form.password);
const hasSpecial = /[^A-Za-z0-9]/.test(form.password);

if (hasLetters && hasNumbers && hasSpecial) {
  return {
    label: "Forte",
    width: "w-full",
  };
}

return {
  label: "Moyenne",
  width: "w-2/3",
};

}, [form.password]);

function updateField<K extends keyof FormData>(
field: K,
value: FormData[K],
) {
setForm((current) => ({
...current,
[field]: value,
}));

setErrors((current) => {
  if (!current[field]) {
    return current;
  }

  const next = { ...current };
  delete next[field];
  return next;
});

}

function validate() {
const nextErrors: Record<string, string> = {};

if (!form.fullName.trim()) {
  nextErrors.fullName = "Le nom complet est obligatoire.";
}

if (!form.email.trim()) {
  nextErrors.email = "L’adresse e-mail est obligatoire.";
} else if (
  !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)
) {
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

async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
event.preventDefault();

if (!validate()) {
  return;
}

setIsSaving(true);

try {
  await new Promise((resolve) => {
    setTimeout(resolve, 700);
  });

  navigate("/administration");
} finally {
  setIsSaving(false);
}

}

return ( <AppShell> <div className="min-h-full bg-brand-bg"> <div className="px-4 py-6 md:px-6 lg:px-8"> <div className="max-w-5xl mx-auto">
{/* Breadcrumb */} <div className="flex items-center gap-2 text-sm text-gray-500 mb-5">
<button
type="button"
onClick={() => navigate("/administration")}
className="hover:text-brand-red transition-colors"
>
Administration </button>

```
          <i
            className="fa-solid fa-chevron-right text-[10px] text-gray-400"
            aria-hidden="true"
          />

          <span className="text-gray-800 font-medium">
            Ajouter un utilisateur
          </span>
        </div>

        {/* Page header */}
        <div className="mb-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Ajouter un utilisateur
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Créez un nouveau compte utilisateur pour la plateforme
                SaoCheck-AI.
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate("/administration")}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              <i
                className="fa-solid fa-arrow-left"
                aria-hidden="true"
              />
              <span>Retour</span>
            </button>
          </div>
        </div>

        {/* Main card */}
        <form onSubmit={handleSubmit}>
          <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
            {/* Card header */}
            <div className="px-5 py-5 md:px-6 border-b border-gray-200">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-brand-lightred text-brand-red flex items-center justify-center shrink-0">
                  <i
                    className="fa-solid fa-user-plus"
                    aria-hidden="true"
                  />
                </div>

                <div>
                  <h2 className="text-base font-bold text-gray-900">
                    Informations du compte
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    Renseignez les informations nécessaires à la création
                    du compte.
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="px-5 py-6 md:px-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                {/* Full name */}
                <div>
                  <label
                    htmlFor="fullName"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Nom complet
                    <span className="text-brand-red ml-1">*</span>
                  </label>

                  <div className="relative">
                    <i
                      className="fa-regular fa-user absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />

                    <input
                      id="fullName"
                      type="text"
                      value={form.fullName}
                      onChange={(event) =>
                        updateField("fullName", event.target.value)
                      }
                      placeholder="Ex. Jean Dupont"
                      className={[
                        "w-full h-11 rounded-md border bg-white pl-10 pr-3",
                        "text-sm text-gray-900 placeholder:text-gray-400",
                        "outline-none transition-colors",
                        errors.fullName
                          ? "border-red-400 focus:border-red-500"
                          : "border-gray-300 focus:border-brand-red",
                      ].join(" ")}
                    />
                  </div>

                  {errors.fullName && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Adresse e-mail
                    <span className="text-brand-red ml-1">*</span>
                  </label>

                  <div className="relative">
                    <i
                      className="fa-regular fa-envelope absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />

                    <input
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(event) =>
                        updateField("email", event.target.value)
                      }
                      placeholder="exemple@organisation.org"
                      className={[
                        "w-full h-11 rounded-md border bg-white pl-10 pr-3",
                        "text-sm text-gray-900 placeholder:text-gray-400",
                        "outline-none transition-colors",
                        errors.email
                          ? "border-red-400 focus:border-red-500"
                          : "border-gray-300 focus:border-brand-red",
                      ].join(" ")}
                    />
                  </div>

                  {errors.email && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Phone */}
                <div>
                  <label
                    htmlFor="phone"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Téléphone
                  </label>

                  <div className="relative">
                    <i
                      className="fa-solid fa-phone absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />

                    <input
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={(event) =>
                        updateField("phone", event.target.value)
                      }
                      placeholder="+235 XX XX XX XX"
                      className="w-full h-11 rounded-md border border-gray-300 bg-white pl-10 pr-3 text-sm text-gray-900 placeholder:text-gray-400 outline-none focus:border-brand-red transition-colors"
                    />
                  </div>
                </div>

                {/* Organization */}
                <div>
                  <label
                    htmlFor="organization"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Organisation
                    <span className="text-brand-red ml-1">*</span>
                  </label>

                  <div className="relative">
                    <i
                      className="fa-solid fa-building absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      aria-hidden="true"
                    />

                    <input
                      id="organization"
                      type="text"
                      value={form.organization}
                      onChange={(event) =>
                        updateField(
                          "organization",
                          event.target.value,
                        )
                      }
                      placeholder="Ex. SaoCheck-AI"
                      className={[
                        "w-full h-11 rounded-md border bg-white pl-10 pr-3",
                        "text-sm text-gray-900 placeholder:text-gray-400",
                        "outline-none transition-colors",
                        errors.organization
                          ? "border-red-400 focus:border-red-500"
                          : "border-gray-300 focus:border-brand-red",
                      ].join(" ")}
                    />
                  </div>

                  {errors.organization && (
                    <p className="mt-1.5 text-xs text-red-600">
                      {errors.organization}
                    </p>
                  )}
                </div>

                {/* Role */}
                <div>
                  <label
                    htmlFor="role"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Rôle
                    <span className="text-brand-red ml-1">*</span>
                  </label>

                  <div className="relative">
                    <i
                      className="fa-solid fa-user-shield absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10"
                      aria-hidden="true"
                    />

                    <select
                      id="role"
                      value={form.role}
                      onChange={(event) =>
                        updateField(
                          "role",
                          event.target.value as UserRole,
                        )
                      }
                      className="appearance-none w-full h-11 rounded-md border border-gray-300 bg-white pl-10 pr-10 text-sm text-gray-900 outline-none focus:border-brand-red transition-colors cursor-pointer"
                    >
                      <option value="administrator">
                        Administrateur
                      </option>
                      <option value="seniorFactChecker">
                        Senior Fact-checker
                      </option>
                      <option value="mediaEditor">
                        Media Editor
                      </option>
                      <option value="analyst">
                        Analyste
                      </option>
                    </select>

                    <i
                      className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label
                    htmlFor="status"
                    className="block text-sm font-semibold text-gray-700 mb-2"
                  >
                    Statut
                    <span className="text-brand-red ml-1">*</span>
                  </label>

                  <div className="relative">
                    <i
                      className="fa-solid fa-circle-check absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 z-10"
                      aria-hidden="true"
                    />

                    <select
                      id="status"
                      value={form.status}
                      onChange={(event) =>
                        updateField(
                          "status",
                          event.target.value as UserStatus,
                        )
                      }
                      className="appearance-none w-full h-11 rounded-md border border-gray-300 bg-white pl-10 pr-10 text-sm text-gray-900 outline-none focus:border-brand-red transition-colors cursor-pointer"
                    >
                      <option value="active">Actif</option>
                      <option value="pending">En attente</option>
                      <option value="disabled">Désactivé</option>
                    </select>

                    <i
                      className="fa-solid fa-chevron-down absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 pointer-events-none"
                      aria-hidden="true"
                    />
                  </div>
                </div>
              </div>

              {/* Password section */}
              <div className="mt-8 pt-7 border-t border-gray-200">
                <div className="mb-5">
                  <h3 className="text-base font-bold text-gray-900">
                    Sécurité du compte
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Définissez un mot de passe sécurisé pour ce compte.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                  {/* Password */}
                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Mot de passe
                      <span className="text-brand-red ml-1">*</span>
                    </label>

                    <div className="relative">
                      <i
                        className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        aria-hidden="true"
                      />

                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={form.password}
                        onChange={(event) =>
                          updateField(
                            "password",
                            event.target.value,
                          )
                        }
                        placeholder="Minimum 8 caractères"
                        className={[
                          "w-full h-11 rounded-md border bg-white pl-10 pr-11",
                          "text-sm text-gray-900 placeholder:text-gray-400",
                          "outline-none transition-colors",
                          errors.password
                            ? "border-red-400 focus:border-red-500"
                            : "border-gray-300 focus:border-brand-red",
                        ].join(" ")}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowPassword((current) => !current)
                        }
                        aria-label={
                          showPassword
                            ? "Masquer le mot de passe"
                            : "Afficher le mot de passe"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
                      >
                        <i
                          className={
                            showPassword
                              ? "fa-regular fa-eye-slash"
                              : "fa-regular fa-eye"
                          }
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {form.password && (
                      <div className="mt-2">
                        <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={[
                              "h-full rounded-full transition-all",
                              passwordStrength.width,
                              "bg-brand-red",
                            ].join(" ")}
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

                  {/* Confirm password */}
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-semibold text-gray-700 mb-2"
                    >
                      Confirmation du mot de passe
                      <span className="text-brand-red ml-1">*</span>
                    </label>

                    <div className="relative">
                      <i
                        className="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        aria-hidden="true"
                      />

                      <input
                        id="confirmPassword"
                        type={
                          showConfirmPassword
                            ? "text"
                            : "password"
                        }
                        value={form.confirmPassword}
                        onChange={(event) =>
                          updateField(
                            "confirmPassword",
                            event.target.value,
                          )
                        }
                        placeholder="Saisissez à nouveau le mot de passe"
                        className={[
                          "w-full h-11 rounded-md border bg-white pl-10 pr-11",
                          "text-sm text-gray-900 placeholder:text-gray-400",
                          "outline-none transition-colors",
                          errors.confirmPassword
                            ? "border-red-400 focus:border-red-500"
                            : "border-gray-300 focus:border-brand-red",
                        ].join(" ")}
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(
                            (current) => !current,
                          )
                        }
                        aria-label={
                          showConfirmPassword
                            ? "Masquer la confirmation"
                            : "Afficher la confirmation"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 transition-colors"
                      >
                        <i
                          className={
                            showConfirmPassword
                              ? "fa-regular fa-eye-slash"
                              : "fa-regular fa-eye"
                          }
                          aria-hidden="true"
                        />
                      </button>
                    </div>

                    {errors.confirmPassword && (
                      <p className="mt-1.5 text-xs text-red-600">
                        {errors.confirmPassword}
                      </p>
                    )}
                  </div>
                </div>

                {/* Security information */}
                <div className="mt-5 rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                  <div className="flex items-start gap-3">
                    <i
                      className="fa-solid fa-circle-info text-gray-400 mt-0.5"
                      aria-hidden="true"
                    />

                    <p className="text-xs leading-5 text-gray-500">
                      Utilisez un mot de passe d’au moins 8 caractères
                      contenant idéalement des lettres, des chiffres et
                      des caractères spéciaux.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="px-5 py-4 md:px-6 bg-gray-50 border-t border-gray-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3">
              <button
                type="button"
                onClick={() => navigate("/administration")}
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-md border border-gray-300 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <i
                  className="fa-solid fa-xmark"
                  aria-hidden="true"
                />
                <span>Annuler</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="inline-flex items-center justify-center gap-2 h-10 px-5 rounded-md bg-brand-red text-white text-sm font-semibold hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {isSaving ? (
                  <>
                    <i
                      className="fa-solid fa-spinner fa-spin"
                      aria-hidden="true"
                    />
                    <span>Création en cours...</span>
                  </>
                ) : (
                  <>
                    <i
                      className="fa-solid fa-user-plus"
                      aria-hidden="true"
                    />
                    <span>Créer l’utilisateur</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>

        {/* Bottom spacing */}
        <div className="h-8" />
      </div>
    </div>
  </div>
</AppShell>
);
}
