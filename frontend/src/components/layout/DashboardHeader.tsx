import { useNavigate } from "react-router-dom";

import { useLanguage } from "../../context/LanguageContext";

interface DashboardHeaderProps {
  showSubmit?: boolean;
}

export default function DashboardHeader({
  showSubmit = true,
}: DashboardHeaderProps) {
  const navigate = useNavigate();
  const { t } = useLanguage();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 md:px-6 shrink-0 z-20">
      <div className="flex items-center">
        {showSubmit && (
          <button
            type="button"
            onClick={() => navigate("/soumettre")}
            className="flex items-center gap-2 bg-brand-red hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition-colors"
          >
            <span className="text-lg leading-none">
              +
            </span>

            <span>
              {t("header.submitFact")}
            </span>
          </button>
        )}
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label={t("header.notifications")}
          className="relative text-gray-500 hover:text-gray-800 p-2 transition-colors"
        >
          <i
            className="fa-regular fa-bell text-lg"
            aria-hidden="true"
          />

          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-red border border-white" />
        </button>

        <button
          type="button"
          onClick={() => navigate("/parametres")}
          aria-label={t("header.profile")}
          className="w-9 h-9 rounded-full bg-[#005288] text-white flex items-center justify-center text-xs font-bold hover:opacity-90 transition-opacity"
        >
          MA
        </button>
      </div>
    </header>
  );
}