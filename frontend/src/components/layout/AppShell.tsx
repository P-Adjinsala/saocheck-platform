import type { ReactNode } from "react";
import Sidebar from "./Sidebar";

interface AppShellProps { children: ReactNode; }

/** Cadre commun de toutes les pages authentifiées du Dashboard. */
export default function AppShell({ children }: AppShellProps) {
  return (
    <div className="text-gray-800 flex min-h-screen bg-brand-bg antialiased">
      <Sidebar />
      <main className="flex-1 min-w-0 flex flex-col min-h-screen md:ml-64">
        {children}
      </main>
    </div>
  );
}
