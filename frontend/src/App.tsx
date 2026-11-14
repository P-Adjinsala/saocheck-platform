import "./styles/affichage-ordinateur.css";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import RequireAuth from "./components/auth/RequireAuth";
import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ROUTES } from "./constants/editorial";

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
import PublicationsPage from "./pages/dashboard/PublicationsPage";
import InboxPage from "./pages/dashboard/InboxPage";

import PortailPublicPage from "./pages/public/PortailPublicPage";
import VerificationsPage from "./pages/public/VerificationsPage";
import VerificationDetailPage from "./pages/public/VerificationDetailPage";
import AboutPage from "./pages/public/AboutPage";
import ContactPage from "./pages/public/ContactPage";
import MethodologiePage from "./pages/public/MethodologiePage";
import NosVerdictsPage from "./pages/public/NosVerdictsPage";
import NosPrincipesPage from "./pages/public/NosPrincipesPage";
import PolitiqueCorrectionPage from "./pages/public/PolitiqueCorrectionPage";
import NosSourcesPage from "./pages/public/NosSourcesPage";
import SaoCheckWenaklabsPage from "./pages/public/SaoCheckWenaklabsPage";
import FinancementPage from "./pages/public/FinancementPage";
import SignalerErreurPage from "./pages/public/SignalerErreurPage";
import EquipeEditorialePage from "./pages/public/EquipeEditorialePage";
import PressePartenariatsPage from "./pages/public/PressePartenariatsPage";
import EducationPage from "./pages/public/EducationPage";
import EducationGuidePage from "./pages/public/EducationGuidePage";
import ActivitesPage from "./pages/public/ActivitesPage";
import ActiviteDetailPage from "./pages/public/ActiviteDetailPage";
import PublicationPage from "./pages/public/PublicationPage";
import SoumettreInformationPage from "./pages/public/SoumettreInformationPage";
import CorrectionsPage from "./pages/public/CorrectionsPage";
import PartenairesPage from "./pages/public/PartenairesPage";
import ProposerSujetPage from "./pages/public/ProposerSujetPage";
import MentionsLegalesPage from "./pages/public/MentionsLegalesPage";
import PolitiqueConfidentialitePage from "./pages/public/PolitiqueConfidentialitePage";

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="min-h-full bg-brand-bg flex items-center justify-center p-6">
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8 max-w-xl w-full text-center">
        <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-brand-lightred flex items-center justify-center">
          <i className="fa-solid fa-screwdriver-wrench text-brand-red text-xl" aria-hidden="true" />
        </div>

        <h1 className="text-xl font-bold text-gray-900 mb-2">{title}</h1>

        <p className="text-sm text-gray-500">
          Cette fonctionnalité est enregistrée dans l’architecture de SaoCheck-AI et sera implémentée
          prochainement.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* =========================================================
              SITE PUBLIC (arborescence du cahier de restructuration)
             ========================================================= */}

            <Route path={ROUTES.home} element={<PortailPublicPage />} />
            {/* Ancienne adresse de l'accueil public */}
            <Route path="/portail" element={<Navigate to={ROUTES.home} replace />} />

            <Route path="/verifications" element={<VerificationsPage />} />
            <Route path="/verifications/:id" element={<VerificationDetailPage />} />
            <Route path="/a-propos" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />

            <Route path={ROUTES.verdicts} element={<NosVerdictsPage />} />
            <Route path={ROUTES.methodologie} element={<MethodologiePage />} />
            <Route path={ROUTES.sources} element={<NosSourcesPage />} />
            <Route path={ROUTES.principes} element={<NosPrincipesPage />} />
            <Route path={ROUTES.financement} element={<FinancementPage />} />
            <Route path={ROUTES.presse} element={<PressePartenariatsPage />} />
            <Route path={ROUTES.soumettre} element={<SoumettreInformationPage />} />
            <Route path={ROUTES.corrections} element={<CorrectionsPage />} />
            <Route path={ROUTES.partenaires} element={<PartenairesPage />} />
            <Route path={ROUTES.proposerSujet} element={<ProposerSujetPage />} />
            <Route path={ROUTES.politiqueCorrection} element={<PolitiqueCorrectionPage />} />
            <Route path={ROUTES.education} element={<EducationPage />} />
            <Route path={`${ROUTES.education}/:slug`} element={<EducationGuidePage />} />
            <Route path={ROUTES.activites} element={<ActivitesPage />} />
            <Route path={`${ROUTES.activites}/:slug`} element={<ActiviteDetailPage />} />
            <Route path={`${ROUTES.activites}/publications/:slug`} element={<PublicationPage />} />
            <Route path={ROUTES.saocheckWenaklabs} element={<SaoCheckWenaklabsPage />} />
            <Route path={ROUTES.equipe} element={<EquipeEditorialePage />} />
            <Route path={ROUTES.signalerErreur} element={<SignalerErreurPage />} />
            <Route path={ROUTES.mentionsLegales} element={<MentionsLegalesPage />} />
            <Route path={ROUTES.confidentialite} element={<PolitiqueConfidentialitePage />} />

            {/* =========================================================
              AUTHENTIFICATION
             ========================================================= */}

            <Route path="/connexion" element={<LoginPage />} />
            <Route path="/inscription" element={<SignupPage />} />

            <Route path="/mot-de-passe-oublie" element={<PlaceholderPage title="Mot de passe oublié" />} />
            <Route
              path="/reinitialiser-mot-de-passe"
              element={<PlaceholderPage title="Réinitialiser le mot de passe" />}
            />
            <Route
              path="/verifier-email"
              element={<PlaceholderPage title="Vérification de l’adresse e-mail" />}
            />

            <Route element={<RequireAuth />}>
              {/* =========================================================
                TABLEAU DE BORD : accès réservé à l'équipe connectée
               ========================================================= */}

              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Veille / Monitoring */}
              <Route path="/veille" element={<VeillePage />} />

              {/* Investigations */}
              <Route path="/investigations" element={<InvestigationsPage />} />
              <Route
                path="/investigations/nouvelle"
                element={<PlaceholderPage title="Nouvelle investigation" />}
              />
              <Route
                path="/investigations/:id"
                element={<PlaceholderPage title="Détail de l’investigation" />}
              />

              {/* Sources */}
              <Route path="/publications" element={<PublicationsPage />} />
              <Route path="/boite-de-reception" element={<InboxPage />} />
              <Route path="/sources" element={<SourcesPage />} />
              <Route path="/sources/nouvelle" element={<LierSourcePage />} />
              <Route path="/sources/confirmation" element={<ConfirmationSourcePage />} />
              <Route path="/sources/:id/modifier" element={<PlaceholderPage title="Modifier une source" />} />
              <Route path="/sources/:id" element={<PlaceholderPage title="Détail de la source" />} />

              {/* Soumission citoyenne */}
              <Route path="/soumettre" element={<SoumettreFaitPage />} />
              <Route path="/soumettre/confirmation" element={<ConfirmationSoumissionPage />} />

              {/* =========================================================
                ADMINISTRATION
               ========================================================= */}

              {/* Réservé aux administrateurs */}
              <Route element={<RequireAuth roles={["administrator"]} />}>
                <Route path="/administration" element={<AdministrationPage />} />

                {/* Utilisateurs */}
                <Route path="/administration/utilisateurs/nouveau" element={<NouvelUtilisateurPage />} />
                <Route path="/administration/utilisateurs/:id/modifier" element={<NouvelUtilisateurPage />} />
                <Route
                  path="/administration/utilisateurs/:id"
                  element={<PlaceholderPage title="Détail de l’utilisateur" />}
                />

                {/* Rôles */}
                <Route path="/administration/roles" element={<PlaceholderPage title="Gestion des rôles" />} />

                {/* Mots-clés */}
                <Route
                  path="/administration/mots-cles"
                  element={<PlaceholderPage title="Gestion des mots-clés" />}
                />

                {/* Intelligence artificielle */}
                <Route
                  path="/administration/ia"
                  element={<PlaceholderPage title="Configuration de l’intelligence artificielle" />}
                />

                {/* Alertes */}
                <Route
                  path="/administration/alertes"
                  element={<PlaceholderPage title="Configuration des alertes" />}
                />

                {/* Intégrations */}
                <Route
                  path="/administration/integrations"
                  element={<PlaceholderPage title="Intégrations API" />}
                />
              </Route>

              {/* =========================================================
                PARAMÈTRES
               ========================================================= */}

              <Route path="/parametres" element={<ParametresPage />} />
              <Route path="/parametres/profil" element={<PlaceholderPage title="Profil utilisateur" />} />
              <Route path="/parametres/securite" element={<PlaceholderPage title="Sécurité du compte" />} />
              <Route path="/parametres/notifications" element={<PlaceholderPage title="Notifications" />} />
              <Route path="/parametres/langue" element={<PlaceholderPage title="Langue et préférences" />} />
            </Route>

            {/* =========================================================
              PAGES SYSTÈME
             ========================================================= */}

            <Route path="/403" element={<PlaceholderPage title="Accès refusé" />} />
            <Route path="/404" element={<PlaceholderPage title="Page introuvable" />} />
            <Route path="/500" element={<PlaceholderPage title="Erreur serveur" />} />
            <Route path="/maintenance" element={<PlaceholderPage title="Maintenance en cours" />} />

            {/* =========================================================
              ROUTE PAR DÉFAUT
             ========================================================= */}

            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
