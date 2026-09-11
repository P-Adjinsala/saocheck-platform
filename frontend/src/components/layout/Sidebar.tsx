import { NavLink, useNavigate } from "react-router-dom";

import { useLanguage } from "../../context/LanguageContext";

interface SidebarItem {
  to: string;
  label: string;
  icon: string;
  notification?: boolean;
}

export default function Sidebar() {
  const navigate = useNavigate();
  const { t } = useLanguage();

  const mainItems: SidebarItem[] = [
    {
      to: "/dashboard",
      label: t("navigation.dashboard"),
      icon: "fa-solid fa-chart-pie",
    },
    {
      to: "/veille",
      label: t("navigation.monitoring"),
      icon: "fa-solid fa-eye",
      notification: true,
    },
    {
      to: "/investigations",
      label: t("navigation.investigations"),
      icon: "fa-solid fa-magnifying-glass",
    },
    {
      to: "/sources",
      label: t("navigation.sources"),
      icon: "fa-solid fa-layer-group",
    },
    {
      to: "/portail",
      label: t("navigation.publicPortal"),
      icon: "fa-solid fa-globe",
    },
    {
      to: "/administration",
      label: t("navigation.administration"),
      icon: "fa-solid fa-shield-halved",
    },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col justify-between hidden md:flex">
      <div>
        <div className="px-6 pt-6 pb-5 border-b border-gray-100">
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="text-left w-full"
            aria-label={t("navigation.dashboard")}
          >
            <div className="flex items-center gap-3">
              <div className="relative w-10 h-10 shrink-0">
                <div className="w-10 h-10 rounded-full border-2 border-brand-red flex items-center justify-center">
                  <i
                    className="fa-solid fa-check text-green-600 text-sm"
                    aria-hidden="true"
                  />
                </div>

                <span
                  className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-brand-red border-2 border-white"
                  aria-hidden="true"
                />
              </div>

              <div className="min-w-0">
                <div className="font-bold text-xl leading-tight text-gray-900">
                  SaoCheck
                  <span className="text-brand-red">
                    .AI
                  </span>
                </div>

                <div className="text-[10px] text-gray-500 font-semibold tracking-wider mt-0.5">
                  FACT-CHECKING CHAD
                </div>
              </div>
            </div>
          </button>
        </div>

        <nav
          className="p-3 space-y-1 overflow-y-auto"
          aria-label="Navigation principale"
        >
          {mainItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                [
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg",
                  "text-sm font-medium transition-colors",
                  isActive
                    ? "bg-brand-lightred text-brand-red"
                    : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
                ].join(" ")
              }
            >
              <i
                className={`${item.icon} w-5 text-center`}
                aria-hidden="true"
              />

              <span className="flex-1">
                {item.label}
              </span>

              {item.notification && (
                <span
                  className="w-2 h-2 rounded-full bg-brand-red shrink-0"
                  aria-label="Nouvelles alertes"
                />
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-3 border-t border-gray-200 space-y-1">
        <NavLink
          to="/parametres"
          className={({ isActive }) =>
            [
              "flex items-center gap-3 px-3 py-2.5 rounded-lg",
              "text-sm font-medium transition-colors",
              isActive
                ? "bg-brand-lightred text-brand-red"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
            ].join(" ")
          }
        >
          <i
            className="fa-solid fa-gear w-5 text-center"
            aria-hidden="true"
          />

          <span>
            {t("navigation.settings")}
          </span>
        </NavLink>

        <button
          type="button"
          onClick={() => navigate("/connexion")}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-red hover:bg-brand-lightred transition-colors"
        >
          <i
            className="fa-solid fa-right-from-bracket w-5 text-center"
            aria-hidden="true"
          />

          <span>
            {t("navigation.logout")}
          </span>
        </button>
      </div>
    </aside>
  );
}