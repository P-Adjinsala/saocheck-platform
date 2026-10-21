import PublicLayout from "../../components/public/PublicLayout";
import HeroSection from "../../components/public/home/HeroSection";
import LatestVerificationsSection from "../../components/public/home/LatestVerificationsSection";
import VerdictsSection from "../../components/public/home/VerdictsSection";
import MediaEducationSection from "../../components/public/home/MediaEducationSection";
import ActivitiesSection from "../../components/public/home/ActivitiesSection";
import WenaklabsSection from "../../components/public/home/WenaklabsSection";
import PartnersSection from "../../components/public/home/PartnersSection";
import FaqSection from "../../components/public/home/FaqSection";

// Page d'accueil : assemblage des blocs 1 à 9 du cahier (section 7).
export default function PortailPublicPage() {
  return (
    <PublicLayout>
      <main className="min-h-screen">
        <HeroSection />
        <LatestVerificationsSection />
        <VerdictsSection />
        <MediaEducationSection />
        <ActivitiesSection />
        <WenaklabsSection />
        <PartnersSection />
        <FaqSection />
      </main>
    </PublicLayout>
  );
}
