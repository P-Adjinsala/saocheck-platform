import { createContext, useContext } from "react";

/**
 * Vrai quand le tableau de bord ou la veille de l'équipe sont affichés sur le portail (Observatoire) :
 * les données viennent alors des routes publiques /public/dashboard/…, sans texte de rumeur.
 */
export const PublicDashboardContext = createContext(false);

export function usePublicDashboard(): boolean {
  return useContext(PublicDashboardContext);
}
