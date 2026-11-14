import "./styles/affichage-ordinateur.css";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";

import RequireAuth from "./components/auth/RequireAuth";
import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ROUTES } from "./constants/editorial";

import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import ForgotPasswordPage from "./pages/auth/ForgotPasswordPage";
import ResetPasswordPage from "./pages/auth/ResetPasswordPage";
import StatusPage from "./pages/StatusPage";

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

/** Anciennes adresses de détail : renvoient vers la page qui affiche réellement l'élément. */
function RedirectWithId({ to }: { to: (id: string) => string }) {
  const { id = "" } = useParams();
  return <Navigate to={to(id)} replace />;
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

            <Route path="/mot-de-passe-oublie" element={<ForgotPasswordPage />} />
            <Route path="/reinitialiser-mot-de-passe" element={<ResetPasswordPage />} />
            <Route path="/verifier-email" element={<Navigate to="/connexion" replace />} />

            <Route element={<RequireAuth />}>
              {/* =========================================================
                TABLEAU DE BORD : accès réservé à l'équipe connectée
               ========================================================= */}

              <Route path="/dashboard" element={<DashboardPage />} />

              {/* Veille / Monitoring */}
              <Route path="/veille" element={<VeillePage />} />

              {/* Investigations */}
              <Route path="/investigations" element={<InvestigationsPage />} />
              <Route path="/investigations/nouvelle" element={<Navigate to="/investigations" replace />} />
              <Route path="/investigations/:id" element={<RedirectWithId to={(id) => `/investigations?id=${encodeURIComponent(id)}`} />} />

              {/* Sources */}
              <Route path="/publications" element={<PublicationsPage />} />
              <Route path="/boite-de-reception" element={<InboxPage />} />
              <Route path="/sources" element={<SourcesPage />} />
              <Route path="/sources/nouvelle" element={<LierSourcePage />} />
              <Route path="/sources/confirmation" element={<ConfirmationSourcePage />} />
              <Route path="/sources/:id/modifier" element={<Navigate to="/sources" replace />} />
              <Route path="/sources/:id" element={<Navigate to="/sources" replace />} />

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
                <Route path="/administration/utilisateurs/:id" element={<RedirectWithId to={(id) => `/administration/utilisateurs/${encodeURIComponent(id)}/modifier`} />} />

                {/* Rôles */}
                <Route path="/administration/roles" element={<Navigate to="/administration" replace />} />

                {/* Mots-clés */}
                <Route path="/administration/mots-cles" element={<Navigate to="/administration" replace />} />

                {/* Intelligence artificielle */}
                <Route path="/administration/ia" element={<Navigate to="/administration" replace />} />

                {/* Alertes */}
                <Route path="/administration/alertes" element={<Navigate to="/administration" replace />} />

                {/* Intégrations */}
                <Route path="/administration/integrations" element={<Navigate to="/administration" replace />} />
              </Route>

              {/* =========================================================
                PARAMÈTRES
               ========================================================= */}

              <Route path="/parametres" element={<ParametresPage />} />
              <Route path="/parametres/profil" element={<Navigate to="/parametres" replace />} />
              <Route path="/parametres/securite" element={<Navigate to="/parametres" replace />} />
              <Route path="/parametres/notifications" element={<Navigate to="/parametres" replace />} />
              <Route path="/parametres/langue" element={<Navigate to="/parametres" replace />} />
            </Route>

            {/* =========================================================
              PAGES SYSTÈME
             ========================================================= */}

            <Route path="/403" element={<StatusPage code="403" />} />
            <Route path="/404" element={<StatusPage code="404" />} />
            <Route path="/500" element={<StatusPage code="500" />} />
            <Route path="/maintenance" element={<StatusPage code="maintenance" />} />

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
