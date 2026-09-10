import { NavLink, useNavigate } from "react-router-dom";

const mainItems = [
  ["/dashboard", "Tableau de bord", "▦"],
  ["/veille", "Veille intelligente", "◉"],
  ["/investigations", "Investigations IA", "⌕"],
  ["/sources", "Sources surveillées", "◫"],
  ["/portail", "Portail public", "◎"],
  ["/administration", "Administration", "◆"],
] as const;

/** Navigation principale du back-office, alignée sur les écrans Stitch. */
export default function Sidebar() {
  const navigate = useNavigate();

  return (
    <aside className="fixed inset-y-0 left-0 z-30 w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="px-6 pt-6 pb-5 border-b border-gray-100">
        <button onClick={() => navigate("/dashboard")} className="text-left">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full border-2 border-brand-red flex items-center justify-center text-green-600 font-bold">✓</div>
            <div>
              <div className="font-bold text-xl leading-tight">SaoCheck<span className="text-brand-red">.AI</span></div>
              <div className="text-[10px] text-gray-500 font-semibold tracking-wider">FACT-CHECKING CHAD</div>
            </div>
          </div>
        </button>
      </div>

      <nav className="p-3 space-y-1 flex-1 overflow-y-auto">
        {mainItems.map(([to, label, icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-brand-lightred text-brand-red" : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}>
            <span className="w-5 text-center">{icon}</span>
            <span>{label}</span>
            {to === "/veille" ? <span className="ml-auto w-2 h-2 rounded-full bg-brand-red" /> : null}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-200 space-y-1">
        <NavLink to="/parametres" className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${isActive ? "bg-brand-lightred text-brand-red" : "text-gray-600 hover:bg-gray-50"}`}>
          <span className="w-5 text-center">⚙</span> Paramètres
        </NavLink>
        <button onClick={() => navigate("/connexion")} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-brand-red hover:bg-brand-lightred">
          <span className="w-5 text-center">↪</span> Déconnexion
        </button>
      </div>
    </aside>
  );
}
