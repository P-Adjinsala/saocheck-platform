import type { ReactNode } from "react";
import PublicFooter from "./PublicFooter";
import PublicHeader from "./PublicHeader";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-white text-gray-800 antialiased"><PublicHeader />{children}<PublicFooter /></div>;
}
