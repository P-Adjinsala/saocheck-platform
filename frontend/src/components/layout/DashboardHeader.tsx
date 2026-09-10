import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface DashboardHeaderProps {
  title?: string;
  showSubmit?: boolean;
}

/** En-tête commun du back-office : recherche, notifications et action principale. */
export default function DashboardHeader({ title, showSubmit = true }: DashboardHeaderProps) {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  function submitSearch(event: React.FormEvent) {
    event.preventDefault();
    if (query.trim()) navigate(`/veille?q=${encodeURIComponent(query.trim())}`);
  }

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between gap-4 px-4 md:px-6 shrink-0 z-10">
      <div className="min-w-0 flex-1">
        {title ? <h1 className="font-semibold text-gray-900 hidden sm:block truncate">{title}</h1> : null}
        <form onSubmit={submitSearch} className="hidden md:flex items-center w-full max-w-sm">
          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">⌕</span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Rechercher..."
              className="w-full bg-gray-50 border border-gray-200 rounded-full py-2 pl-9 pr-3 text-sm outline-none focus:border-secondary focus:ring-2 focus:ring-secondary/10"
            />
          </div>
        </form>
      </div>
      <div className="flex items-center gap-3">
        {showSubmit && (
          <button onClick={() => navigate("/soumettre")} className="hidden sm:flex items-center gap-2 bg-brand-red hover:bg-red-800 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition-colors">
            <span>＋</span> Soumettre un fait
          </button>
        )}
        <button aria-label="Notifications" className="relative text-gray-500 hover:text-gray-800 p-2">
          <span className="text-xl">♧</span>
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-brand-red border border-white" />
        </button>
        <button onClick={() => navigate("/parametres")} aria-label="Profil" className="w-9 h-9 rounded-full bg-[#005288] text-white flex items-center justify-center text-xs font-bold">
          MA
        </button>
      </div>
    </header>
  );
}
