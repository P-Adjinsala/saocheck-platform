import { useLocation, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import { useLanguage } from "../../context/LanguageContext";

interface SourceState {
  name?: string;
  type?: string;
}

export default function ConfirmationSourcePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useLanguage();

  const state = location.state as SourceState | null;

  const sourceName = state?.name?.trim();

  const message = sourceName
    ? t("sourceConfirmation.messageWithName").replace(
        "{name}",
        sourceName,
      )
    : t("sourceConfirmation.message");

  return (
    <AppShell>
      <div className="relative min-h-full bg-brand-bg overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-brand-bg/60 backdrop-blur-sm pointer-events-none" />

        {/* Modal overlay */}
        <div className="relative min-h-full flex items-center justify-center bg-gray-900/30 backdrop-blur-sm p-4">
          <div className="bg-white rounded-xl border border-gray-200 shadow-xl max-w-md w-full flex flex-col items-center text-center p-8">
            {/* Success icon */}
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
              <i
                className="fa-solid fa-circle-check text-green-700 text-5xl"
                aria-hidden="true"
              />
            </div>

            {/* Title */}
            <h2 className="text-2xl font-semibold text-gray-900 mb-3">
              {t("sourceConfirmation.title")}
            </h2>

            {/* Message */}
            <p className="text-sm leading-6 text-gray-500 mb-8 px-4">
              {message}
            </p>

            {/* Actions */}
            <div className="w-full flex flex-col gap-3">
              <button
                type="button"
                onClick={() => navigate("/sources")}
                className="w-full bg-brand-red hover:bg-red-800 text-white font-semibold text-sm py-3 rounded-lg transition-colors"
              >
                {t("sourceConfirmation.manage")}
              </button>

              <button
                type="button"
                onClick={() => navigate("/sources/nouvelle")}
                className="w-full bg-transparent text-blue-700 hover:text-blue-900 font-semibold text-sm py-3 rounded-lg transition-colors"
              >
                {t("sourceConfirmation.another")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}