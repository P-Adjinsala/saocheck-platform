import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import DashboardHeader from "./DashboardHeader";

interface AppShellProps {
  children: ReactNode;
}

/**
 * Cadre commun de toutes les pages authentifiées du Dashboard.
 *
 * Structure :
 * Sidebar fixe
 * └── Main
 *     ├── Header fixe
 *     └── Contenu scrollable
 */
export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="h-screen overflow-hidden bg-brand-bg text-gray-800 antialiased">
      {/* Sidebar fixe */}
      <Sidebar />

      {/* Zone principale */}
      <main className="h-screen flex flex-col min-w-0 md:ml-64">
        {/* Header toujours visible */}
        <div className="shrink-0 z-20">
          <DashboardHeader />
        </div>

        {/* Seule cette zone défile */}
        <div className="flex-1 min-h-0 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}