import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { LanguageProvider } from "./context/LanguageContext";

import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";

import DashboardPage from "./pages/dashboard/DashboardPage";
import VeillePage from "./pages/dashboard/VeillePage";
import InvestigationsPage from "./pages/dashboard/InvestigationsPage";
import SourcesPage from "./pages/dashboard/SourcesPage";
import AdministrationPage from "./pages/dashboard/AdministrationPage";
import ParametresPage from "./pages/dashboard/ParametresPage";
import SoumettreFaitPage from "./pages/dashboard/SoumettreFaitPage";
import ConfirmationSoumissionPage from "./pages/dashboard/ConfirmationSoumissionPage";
import LierSourcePage from "./pages/dashboard/LierSourcePage";
import ConfirmationSourcePage from "./pages/dashboard/ConfirmationSourcePage";
import NouvelUtilisateurPage from "./pages/dashboard/NouvelUtilisateurPage";

import PortailPublicPage from "./pages/public/PortailPublicPage";
import VerificationsPage from "./pages/public/VerificationsPage";
import VerificationDetailPage from "./pages/public/VerificationDetailPage";
import AboutPage from "./pages/public/AboutPage";
import ContactPage from "./pages/public/ContactPage";

function PlaceholderPage({ title }: { title: string }) {
return ( <div className="min-h-full bg-brand-bg flex items-center justify-center p-6"> <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 max-w-xl w-full text-center"> <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-brand-lightred flex items-center justify-center"> <i
         className="fa-solid fa-screwdriver-wrench text-brand-red text-xl"
         aria-hidden="true"
       /> </div>

    <h1 className="text-xl font-bold text-gray-900 mb-2">
      {title}
    </h1>

    <p className="text-sm text-gray-500">
      Cette fonctionnalité est enregistrée dans l’architecture de
      SaoCheck-AI et sera implémentée prochainement.
    </p>
  </div>
</div>


);
}

export default function App() {
return ( <LanguageProvider> <BrowserRouter> <Routes>
{/* =========================================================
AUTHENTIFICATION
========================================================= */}

```
      <Route
        path="/connexion"
        element={<LoginPage />}
      />

      <Route
        path="/inscription"
        element={<SignupPage />}
      />

      <Route
        path="/mot-de-passe-oublie"
        element={
          <PlaceholderPage title="Mot de passe oublié" />
        }
      />

      <Route
        path="/reinitialiser-mot-de-passe"
        element={
          <PlaceholderPage title="Réinitialiser le mot de passe" />
        }
      />

      <Route
        path="/verifier-email"
        element={
          <PlaceholderPage title="Vérification de l’adresse e-mail" />
        }
      />

      {/* =========================================================
          TABLEAU DE BORD
         ========================================================= */}

      <Route
        path="/dashboard"
        element={<DashboardPage />}
      />

      {/* Veille / Monitoring */}

      <Route
        path="/veille"
        element={<VeillePage />}
      />

      {/* Investigations */}

      <Route
        path="/investigations"
        element={<InvestigationsPage />}
      />

      <Route
        path="/investigations/nouvelle"
        element={
          <PlaceholderPage title="Nouvelle investigation" />
        }
      />

      <Route
        path="/investigations/:id"
        element={
          <PlaceholderPage title="Détail de l’investigation" />
        }
      />

      {/* Sources */}

      <Route
        path="/sources"
        element={<SourcesPage />}
      />

      <Route
        path="/sources/nouvelle"
        element={<LierSourcePage />}
      />

      <Route
        path="/sources/confirmation"
        element={<ConfirmationSourcePage />}
      />

      <Route
        path="/sources/:id/modifier"
        element={
          <PlaceholderPage title="Modifier une source" />
        }
      />

      <Route
        path="/sources/:id"
        element={
          <PlaceholderPage title="Détail de la source" />
        }
      />

      {/* Soumission citoyenne */}

      <Route
        path="/soumettre"
        element={<SoumettreFaitPage />}
      />

      <Route
        path="/soumettre/confirmation"
        element={<ConfirmationSoumissionPage />}
      />

      {/* =========================================================
          ADMINISTRATION
         ========================================================= */}

      <Route
        path="/administration"
        element={<AdministrationPage />}
      />

      {/* Utilisateurs */}

      <Route
        path="/administration/utilisateurs/nouveau"
        element={<NouvelUtilisateurPage />}
      />

      <Route
        path="/administration/utilisateurs/:id/modifier"
        element={
          <PlaceholderPage title="Modifier un utilisateur" />
        }
      />

      <Route
        path="/administration/utilisateurs/:id"
        element={
          <PlaceholderPage title="Détail de l’utilisateur" />
        }
      />

      {/* Rôles */}

      <Route
        path="/administration/roles"
        element={
          <PlaceholderPage title="Gestion des rôles" />
        }
      />

      {/* Mots-clés */}

      <Route
        path="/administration/mots-cles"
        element={
          <PlaceholderPage title="Gestion des mots-clés" />
        }
      />

      {/* Intelligence artificielle */}

      <Route
        path="/administration/ia"
        element={
          <PlaceholderPage title="Configuration de l’intelligence artificielle" />
        }
      />

      {/* Alertes */}

      <Route
        path="/administration/alertes"
        element={
          <PlaceholderPage title="Configuration des alertes" />
        }
      />

      {/* Intégrations */}

      <Route
        path="/administration/integrations"
        element={
          <PlaceholderPage title="Intégrations API" />
        }
      />

      {/* =========================================================
          PARAMÈTRES
         ========================================================= */}

      <Route
        path="/parametres"
        element={<ParametresPage />}
      />

      <Route
        path="/parametres/profil"
        element={
          <PlaceholderPage title="Profil utilisateur" />
        }
      />

      <Route
        path="/parametres/securite"
        element={
          <PlaceholderPage title="Sécurité du compte" />
        }
      />

      <Route
        path="/parametres/notifications"
        element={
          <PlaceholderPage title="Notifications" />
        }
      />

      <Route
        path="/parametres/langue"
        element={
          <PlaceholderPage title="Langue et préférences" />
        }
      />

      {/* =========================================================
          PORTAIL PUBLIC
         ========================================================= */}

      <Route
        path="/portail"
        element={<PortailPublicPage />}
      />

      <Route
        path="/verifications"
        element={<VerificationsPage />}
      />

      <Route
        path="/verifications/:id"
        element={<VerificationDetailPage />}
      />

      <Route
        path="/a-propos"
        element={<AboutPage />}
      />

      <Route
        path="/contact"
        element={<ContactPage />}
      />

      {/* =========================================================
          PAGES SYSTÈME
         ========================================================= */}

      <Route
        path="/403"
        element={
          <PlaceholderPage title="Accès refusé" />
        }
      />

      <Route
        path="/404"
        element={
          <PlaceholderPage title="Page introuvable" />
        }
      />

      <Route
        path="/500"
        element={
          <PlaceholderPage title="Erreur serveur" />
        }
      />

      <Route
        path="/maintenance"
        element={
          <PlaceholderPage title="Maintenance en cours" />
        }
      />

      {/* =========================================================
          ROUTES PAR DÉFAUT
         ========================================================= */}

      <Route
        path="/"
        element={
          <Navigate
            to="/dashboard"
            replace
          />
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to="/404"
            replace
          />
        }
      />
    </Routes>
  </BrowserRouter>
</LanguageProvider>

);
}
