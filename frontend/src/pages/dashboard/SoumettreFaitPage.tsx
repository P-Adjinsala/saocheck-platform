import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

type Category =
  | "politics"
  | "economy"
  | "education"
  | "security"
  | "health"
  | "other";

interface SubmissionForm {
  title: string;
  url: string;
  description: string;
  category: Category;
}

export default function SoumettreFaitPage() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const [form, setForm] = useState<SubmissionForm>({
    title: "",
    url: "",
    description: "",
    category: "other",
  });

  const [error, setError] = useState("");

  function update<K extends keyof SubmissionForm>(
    key: K,
    value: SubmissionForm[K],
  ) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    if (error) {
      setError("");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.title.trim() || !form.description.trim()) {
      setError(t("submission.validation"));
      return;
    }

    navigate("/soumettre/confirmation", {
      state: form,
    });
  }

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg p-4 md:p-8">
        <div className="max-w-3xl mx-auto">
          {/* Page heading */}
          <div className="mb-6">
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-lg bg-brand-lightred flex items-center justify-center text-brand-red">
                <i
                  className="fa-solid fa-bullhorn"
                  aria-hidden="true"
                />
              </div>

              <h1 className="text-2xl font-bold text-gray-900">
                {t("submission.title")}
              </h1>
            </div>

            <p className="text-sm text-gray-500">
              {t("submission.description")}
            </p>
          </div>

          {/* Submission form */}
          <form
            onSubmit={submit}
            className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm space-y-5"
          >
            {/* Title */}
            <label className="block text-sm font-semibold text-gray-700">
              {t("submission.factTitle")}

              <input
                type="text"
                value={form.title}
                onChange={(event) =>
                  update("title", event.target.value)
                }
                className="mt-2 w-full border border-gray-200 rounded-lg p-3 font-normal text-gray-900 placeholder:text-gray-400 focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors"
                placeholder={t("submission.factTitlePlaceholder")}
              />
            </label>

            {/* URL + Category */}
            <div className="grid md:grid-cols-2 gap-5">
              {/* URL */}
              <label className="block text-sm font-semibold text-gray-700">
                {t("submission.urlLabel")}

                <input
                  type="url"
                  value={form.url}
                  onChange={(event) =>
                    update("url", event.target.value)
                  }
                  className="mt-2 w-full border border-gray-200 rounded-lg p-3 font-normal text-gray-900 placeholder:text-gray-400 focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors"
                  placeholder="https://..."
                />
              </label>

              {/* Category */}
              <label className="block text-sm font-semibold text-gray-700">
                {t("submission.categoryLabel")}

                <select
                  value={form.category}
                  onChange={(event) =>
                    update(
                      "category",
                      event.target.value as Category,
                    )
                  }
                  className="mt-2 w-full border border-gray-200 rounded-lg p-3 font-normal bg-white text-gray-900 focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors"
                >
                  <option value="politics">
                    {t("submission.categories.politics")}
                  </option>
                  <option value="economy">
                    {t("submission.categories.economy")}
                  </option>
                  <option value="education">
                    {t("submission.categories.education")}
                  </option>
                  <option value="security">
                    {t("submission.categories.security")}
                  </option>
                  <option value="health">
                    {t("submission.categories.health")}
                  </option>
                  <option value="other">
                    {t("submission.categories.other")}
                  </option>
                </select>
              </label>
            </div>

            {/* Description */}
            <label className="block text-sm font-semibold text-gray-700">
              {t("submission.descriptionLabel")}

              <textarea
                value={form.description}
                onChange={(event) =>
                  update("description", event.target.value)
                }
                rows={8}
                className="mt-2 w-full border border-gray-200 rounded-lg p-3 font-normal text-gray-900 placeholder:text-gray-400 focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors resize-none"
                placeholder={t(
                  "submission.descriptionPlaceholder",
                )}
              />
            </label>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="text-sm text-red-700 bg-red-50 border border-red-100 p-3 rounded-lg flex items-start gap-2"
              >
                <i
                  className="fa-solid fa-circle-exclamation mt-0.5"
                  aria-hidden="true"
                />
                <span>{error}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-semibold text-gray-700 bg-white hover:bg-gray-50 transition-colors"
              >
                {t("common.cancel")}
              </button>

              <button
                type="submit"
                className="px-5 py-2.5 bg-brand-red hover:bg-red-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2"
              >
                <i
                  className="fa-solid fa-paper-plane"
                  aria-hidden="true"
                />
                <span>{t("submission.submit")}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}