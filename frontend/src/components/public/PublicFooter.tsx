import { Link } from "react-router-dom";

/**
 * Pied de page commun du portail public SaoCheck AI.
 *
 * Structure :
 * - Identité et présentation
 * - Navigation
 * - Informations légales
 * - Contact
 * - Copyright
 */
export default function PublicFooter() {
  return (
    <footer className="border-t border-outline-variant bg-surface-container-highest">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-12 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Identité SaoCheck */}
        <div>
          <Link to="/" className="inline-block">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuDiSsK7mxH8CjOLgrqSl9nxMgJED8-CHnCipB_gcOgCORc-xBNNeXuryWpFposnRFVJ8szuadyZNgPC1CeXAtyU62DhaC3yz_BXz8X6cIWGlkhZb4AmR-X5YCoMb9UfBmga-VQ02cn-G9JcdQz3m5M8YbAujv-YVT3KNU834uCeVCVz7FiwyZt659n3Zjcuw2QsO6Y_Cy6n-xNtN2KLFqFFn-G-4JntTLn2w8UxaAhFezyWN1z9WH8hbdBiXN-fHZlWZ_X5vPX15O8QKA"
              alt="SaoCheck.ai"
              className="h-9 w-auto"
            />
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-6 text-on-surface-variant">
            La plateforme de référence pour la vérification d'informations
            et la lutte contre la désinformation numérique.
          </p>

          {/* Réseaux sociaux */}
          <div className="mt-6 flex items-center gap-3">
            <a
              href="#"
              aria-label="SaoCheck sur les réseaux sociaux"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
            >
              <span className="material-symbols-outlined text-[20px]">
                public
              </span>
            </a>

            <a
              href="#"
              aria-label="Partager SaoCheck"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
            >
              <span className="material-symbols-outlined text-[20px]">
                share
              </span>
            </a>

            <Link
              to="/contact"
              aria-label="Contacter SaoCheck"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-outline-variant text-on-surface-variant transition-colors hover:bg-surface-container hover:text-primary"
            >
              <span className="material-symbols-outlined text-[20px]">
                mail
              </span>
            </Link>
          </div>
        </div>

        {/* Navigation */}
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-on-surface">
            Navigation
          </h2>

          <nav className="mt-5 flex flex-col gap-3 text-sm">
            <Link
              to="/"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Accueil
            </Link>

            <Link
              to="/verifications"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Dernières vérifications
            </Link>

            <Link
              to="/a-propos#faq"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Ressources & FAQ
            </Link>

            <Link
              to="/dashboard"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Tableau de bord
            </Link>
          </nav>
        </div>

        {/* Informations légales */}
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-on-surface">
            Légal
          </h2>

          <nav className="mt-5 flex flex-col gap-3 text-sm">
            <Link
              to="/contact"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Presse & partenariats
            </Link>

            <a
              href="#"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Mentions légales
            </a>

            <a
              href="#"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Politique de confidentialité
            </a>
          </nav>
        </div>

        {/* Contact */}
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-wider text-on-surface">
            Contact
          </h2>

          <div className="mt-5 flex flex-col gap-3 text-sm">
            <Link
              to="/contact"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              Nous contacter
            </Link>

            <a
              href="mailto:contact@wenaklabs.org"
              className="text-on-surface-variant transition-colors hover:text-primary"
            >
              contact@wenaklabs.org
            </a>
          </div>
        </div>
      </div>

      {/* Bas du footer */}
      <div className="border-t border-outline-variant">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-6 py-5 text-center text-xs text-on-surface-variant sm:flex-row sm:items-center sm:justify-between sm:text-left lg:px-8">
          <p>© 2026 SaoCheck.ai. Tous droits réservés.</p>

          <p>Fait avec rigueur par l'équipe SaoCheck</p>
        </div>
      </div>
    </footer>
  );
}