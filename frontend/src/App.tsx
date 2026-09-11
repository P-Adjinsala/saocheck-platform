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

import PortailPublicPage from "./pages/public/PortailPublicPage";
import VerificationsPage from "./pages/public/VerificationsPage";
import VerificationDetailPage from "./pages/public/VerificationDetailPage";
import AboutPage from "./pages/public/AboutPage";
import ContactPage from "./pages/public/ContactPage";

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          {/* Auth */}
          <Route path="/connexion" element={<LoginPage />} />
          <Route path="/inscription" element={<SignupPage />} />

          {/* Dashboard */}
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/veille" element={<VeillePage />} />
          <Route path="/investigations" element={<InvestigationsPage />} />
          <Route path="/sources" element={<SourcesPage />} />
          <Route path="/administration" element={<AdministrationPage />} />
          <Route path="/parametres" element={<ParametresPage />} />
          <Route path="/soumettre" element={<SoumettreFaitPage />} />
          <Route
            path="/soumettre/confirmation"
            element={<ConfirmationSoumissionPage />}
          />
          <Route path="/sources/nouvelle" element={<LierSourcePage />} />
          <Route
            path="/sources/confirmation"
            element={<ConfirmationSourcePage />}
          />

          {/* Public */}
          <Route path="/portail" element={<PortailPublicPage />} />
          <Route path="/verifications" element={<VerificationsPage />} />
          <Route
            path="/verifications/:id"
            element={<VerificationDetailPage />}
          />
          <Route path="/a-propos" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Default */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}