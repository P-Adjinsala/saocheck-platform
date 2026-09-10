import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/auth/LoginPage";
import SignupPage from "./pages/auth/SignupPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import VeillePage from "./pages/dashboard/VeillePage";
import InvestigationsPage from "./pages/dashboard/InvestigationsPage";
import SourcesPage from "./pages/dashboard/SourcesPage";
import AdministrationPage from "./pages/dashboard/AdministrationPage";
import ParametresPage from "./pages/dashboard/ParametresPage";
import SoumettreFaitPage from "./pages/dashboard/SoumettreFaitPage";
import LierSourcePage from "./pages/dashboard/LierSourcePage";
import ConfirmationSoumissionPage from "./pages/dashboard/ConfirmationSoumissionPage";
import ConfirmationSourcePage from "./pages/dashboard/ConfirmationSourcePage";
import PortailPublicPage from "./pages/public/PortailPublicPage";
import AboutPage from "./pages/public/AboutPage";
import VerificationsPage from "./pages/public/VerificationsPage";
import VerificationDetailPage from "./pages/public/VerificationDetailPage";
import ContactPage from "./pages/public/ContactPage";

/** Routeur principal : le portail public est séparé du back-office. */
export default function App() {
  return <BrowserRouter><Routes>
    {/* Portail public */}
    <Route path="/" element={<PortailPublicPage />} />
    <Route path="/a-propos" element={<AboutPage />} />
    <Route path="/verifications" element={<VerificationsPage />} />
    <Route path="/verification/:id" element={<VerificationDetailPage />} />
    <Route path="/contact" element={<ContactPage />} />
    <Route path="/analyser" element={<Navigate to="/investigations" replace />} />
    <Route path="/portail" element={<Navigate to="/" replace />} />

    {/* Authentification */}
    <Route path="/connexion" element={<LoginPage />} />
    <Route path="/inscription" element={<SignupPage />} />

    {/* Back-office : protection d'accès à brancher avec useAuth/ProtectedRoute. */}
    <Route path="/dashboard" element={<DashboardPage />} />
    <Route path="/veille" element={<VeillePage />} />
    <Route path="/investigations" element={<InvestigationsPage />} />
    <Route path="/sources" element={<SourcesPage />} />
    <Route path="/sources/nouvelle" element={<LierSourcePage />} />
    <Route path="/sources/confirmation" element={<ConfirmationSourcePage />} />
    <Route path="/administration" element={<AdministrationPage />} />
    <Route path="/parametres" element={<ParametresPage />} />
    <Route path="/soumettre" element={<SoumettreFaitPage />} />
    <Route path="/soumettre/confirmation" element={<ConfirmationSoumissionPage />} />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></BrowserRouter>;
}
