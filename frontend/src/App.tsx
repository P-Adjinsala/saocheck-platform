import "./styles/affichage-ordinateur.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";

import RequireAuth from "./components/auth/RequireAuth";
import { AuthProvider } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ROUTES } from "./constants/editorial";

import StatusPage from "./pages/StatusPage";
import NotFoundPage from "./pages/public/NotFoundPage";

import PortailPublicPage from "./pages/public/PortailPublicPage";

/*
 * Chaque page est chargée seulement quand on l'ouvre : un visiteur du portail ne télécharge
 * ni le tableau de bord ni l'éditeur. L'accueil reste dans le fichier principal pour s'afficher tout de suite.
 */
const LoginPage = lazy(() => import("./pages/auth/LoginPage"));
const SignupPage = lazy(() => import("./pages/auth/SignupPage"));
const ForgotPasswordPage = lazy(() => import("./pages/auth/ForgotPasswordPage"));
const ResetPasswordPage = lazy(() => import("./pages/auth/ResetPasswordPage"));
const DashboardPage = lazy(() => import("./pages/dashboard/DashboardPage"));
const VeillePage = lazy(() => import("./pages/dashboard/VeillePage"));
const InvestigationsPage = lazy(() => import("./pages/dashboard/InvestigationsPage"));
const SourcesPage = lazy(() => import("./pages/dashboard/SourcesPage"));
const AdministrationPage = lazy(() => import("./pages/dashboard/AdministrationPage"));
const ParametresPage = lazy(() => import("./pages/dashboard/ParametresPage"));
const SoumettreFaitPage = lazy(() => import("./pages/dashboard/SoumettreFaitPage"));
const ConfirmationSoumissionPage = lazy(() => import("./pages/dashboard/ConfirmationSoumissionPage"));
const LierSourcePage = lazy(() => import("./pages/dashboard/LierSourcePage"));
const ConfirmationSourcePage = lazy(() => import("./pages/dashboard/ConfirmationSourcePage"));
const NouvelUtilisateurPage = lazy(() => import("./pages/dashboard/NouvelUtilisateurPage"));
const PublicationsPage = lazy(() => import("./pages/dashboard/PublicationsPage"));
const InboxPage = lazy(() => import("./pages/dashboard/InboxPage"));
const VerificationsPage = lazy(() => import("./pages/public/VerificationsPage"));
const VerificationDetailPage = lazy(() => import("./pages/public/VerificationDetailPage"));
const AboutPage = lazy(() => import("./pages/public/AboutPage"));
const ContactPage = lazy(() => import("./pages/public/ContactPage"));
const MethodologiePage = lazy(() => import("./pages/public/MethodologiePage"));
const NosVerdictsPage = lazy(() => import("./pages/public/NosVerdictsPage"));
const NosPrincipesPage = lazy(() => import("./pages/public/NosPrincipesPage"));
const PolitiqueCorrectionPage = lazy(() => import("./pages/public/PolitiqueCorrectionPage"));
const NosSourcesPage = lazy(() => import("./pages/public/NosSourcesPage"));
const SaoCheckWenaklabsPage = lazy(() => import("./pages/public/SaoCheckWenaklabsPage"));
const FinancementPage = lazy(() => import("./pages/public/FinancementPage"));
const SignalerErreurPage = lazy(() => import("./pages/public/SignalerErreurPage"));
const EquipeEditorialePage = lazy(() => import("./pages/public/EquipeEditorialePage"));
const PressePartenariatsPage = lazy(() => import("./pages/public/PressePartenariatsPage"));
const EducationPage = lazy(() => import("./pages/public/EducationPage"));
const EducationGuidePage = lazy(() => import("./pages/public/EducationGuidePage"));
const ActivitesPage = lazy(() => import("./pages/public/ActivitesPage"));
const ActiviteDetailPage = lazy(() => import("./pages/public/ActiviteDetailPage"));
const PublicationPage = lazy(() => import("./pages/public/PublicationPage"));
const SoumettreInformationPage = lazy(() => import("./pages/public/SoumettreInformationPage"));
const ObservatoirePage = lazy(() => import("./pages/public/ObservatoirePage"));
const PartenairesPage = lazy(() => import("./pages/public/PartenairesPage"));
const ProposerSujetPage = lazy(() => import("./pages/public/ProposerSujetPage"));
const MentionsLegalesPage = lazy(() => import("./pages/public/MentionsLegalesPage"));
const PolitiqueConfidentialitePage = lazy(() => import("./pages/public/PolitiqueConfidentialitePage"));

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
          <Suspense fallback={<div className="min-h-screen bg-gray-100" aria-busy="true" />}>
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
            <Route path={ROUTES.observatoire} element={<ObservatoirePage />} />
            <Route path={ROUTES.correctionsAncienne} element={<Navigate to={ROUTES.corrections} replace />} />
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
            <Route path="/404" element={<NotFoundPage />} />
            <Route path="/500" element={<StatusPage code="500" />} />
            <Route path="/maintenance" element={<StatusPage code="maintenance" />} />

            {/* =========================================================
              ROUTE PAR DÉFAUT
             ========================================================= */}

            {/* Adresse inconnue : la page « introuvable » s'affiche à cette adresse (Netlify renvoie le code 404). */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
}
