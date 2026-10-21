import { Link } from "react-router-dom";
import PublicLayout from "./PublicLayout";
import { ROUTES } from "../../constants/editorial";

// Page publique provisoire, en attendant la rédaction du contenu définitif.
export default function PublicPlaceholderPage({ title }: { title: string }) {
  return (
    <PublicLayout>
      <main className="min-h-[60vh] bg-gray-50 px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="font-display text-3xl font-bold text-gray-900">
            {title}
          </h1>
          <p className="mt-4 text-gray-600">
            Cette page sera publiée prochainement.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link
              to={ROUTES.home}
              className="rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90"
            >
              Retour à l'accueil
            </Link>
            <Link
              to={ROUTES.verifications}
              className="rounded-full border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Voir les vérifications
            </Link>
          </div>
        </div>
      </main>
    </PublicLayout>
  );
}
