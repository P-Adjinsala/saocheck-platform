import { useLocation, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

interface SubmissionState {
  title?: string;
  url?: string;
  description?: string;
  category?: string;
}

export default function ConfirmationSoumissionPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const state = location.state as SubmissionState | null;

  const title = state?.title?.trim();

  const message = title
    ? t("submissionConfirmation.messageWithTitle")
        .replace("{title}", title)
    : t("submissionConfirmation.message");

  return (
    <AppShell>
      <div className="min-h-full bg-brand-bg relative flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-gray-200 rounded-xl shadow-lg p-8 text-center">
          {/* Success icon */}
          <div className="mx-auto w-20 h-20 rounded-full bg-green-100 text-green-700 flex items-center justify-center mb-6">
            <i
              className="fa-solid fa-circle-check text-[48px]"
              aria-hidden="true"
            />
          </div>

          {/* Title */}
          <h1 className="text-2xl font-semibold text-gray-900">
            {t("submissionConfirmation.title")}
          </h1>

          {/* Message */}
          <p className="text-sm leading-relaxed text-gray-500 mt-3 px-2">
            {message}
          </p>

          {/* Actions */}
          <div className="flex flex-col gap-3 mt-7">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
              className="w-full bg-brand-red hover:bg-red-700 text-white rounded-lg py-3 font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-brand-red focus:ring-offset-2"
            >
              {t("submissionConfirmation.dashboard")}
            </button>

            <button
              type="button"
              onClick={() => navigate("/soumettre")}
              className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg py-3 font-semibold text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2"
            >
              {t("submissionConfirmation.another")}
            </button>
          </div>
        </div>
      </div>
    </AppShell>
  );
}