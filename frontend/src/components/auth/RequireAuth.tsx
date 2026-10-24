import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import type { UserRole } from "../../types/user";
import { useTr } from "../editor/useTr";

/**
 * Protège un groupe de routes du tableau de bord.
 * - Sans session : renvoi vers la connexion, puis retour à la page demandée.
 * - Avec `roles` : un rôle non autorisé est renvoyé vers « Accès refusé ».
 *
 * La protection réelle est faite par l'API (chaque requête vérifie le jeton et le rôle) ;
 * ce garde évite seulement d'afficher des écrans que l'utilisateur ne peut pas utiliser.
 */
export default function RequireAuth({ roles }: { roles?: UserRole[] }) {
  const { status, user } = useAuth();
  const location = useLocation();
  const tr = useTr();

  if (status === "checking") {
    return (
      <div role="status" aria-live="polite" className="flex min-h-screen items-center justify-center gap-3 bg-gray-100 text-sm text-gray-500">
        <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand-red" />
        {tr("common.loadingSpace", "Chargement de votre espace…")}
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/connexion" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
