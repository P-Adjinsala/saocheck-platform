import { useEffect, useState, type ReactNode } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";

interface AppShellProps {
  children: ReactNode;
  /** Affiche le bouton « Soumettre un fait » du header (oui par défaut). */
  showSubmit?: boolean;
}

/**
 * Cadre commun de toutes les pages authentifiées du tableau de bord.
 *
 * - Ordinateur : barre latérale grise fixe ; l'onglet actif se fond
 *   dans le fond de page gris clair (gray-100).
 * - Mobile : la barre latérale devient un tiroir ouvert depuis le header.
 */
export default function AppShell({ children, showSubmit = true }: AppShellProps) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  // Referme le tiroir à chaque changement de page.
  useEffect(() => setMenuOpen(false), [location.pathname]);

  // Échap ferme le tiroir et le défilement de la page est bloqué tant qu'il est ouvert.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  return (
    <div className="h-screen overflow-hidden bg-gray-100 text-gray-800 antialiased">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      <main className="h-screen min-w-0 md:ml-64">
        <div className="flex h-full flex-col overflow-hidden bg-gray-100">
          <DashboardHeader showSubmit={showSubmit} onMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />

          {/* Seule cette zone défile */}
          <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        </div>
      </main>
    </div>
  );
}
