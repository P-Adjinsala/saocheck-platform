import { usePortalCommon } from "../../content/public/common";

/*
 * États d'attente et d'erreur des données lues depuis l'API, dans le style des encadrés du portail.
 */

/** Cartes grisées pendant le chargement d'une liste. */
export function CardSkeletons({ count = 3, className = "" }: { count?: number; className?: string }) {
  const { data: c } = usePortalCommon();
  return (
    <div role="status" aria-live="polite" className={className}>
      <span className="sr-only">{c.loading}</span>
      <ul aria-hidden="true" className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <li key={index} className="rounded-2xl bg-gray-50 p-3 ring-1 ring-gray-100">
            <span className="block aspect-[16/9] animate-pulse rounded-xl bg-gray-200" />
            <span className="mt-4 block h-3 w-1/3 animate-pulse rounded-full bg-gray-200" />
            <span className="mt-3 block h-4 w-5/6 animate-pulse rounded-full bg-gray-200" />
            <span className="mt-2 mb-3 block h-4 w-2/3 animate-pulse rounded-full bg-gray-200" />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Message de chargement simple (page d'article). */
export function LoadingBlock({ className = "" }: { className?: string }) {
  const { data: c } = usePortalCommon();
  return (
    <div role="status" aria-live="polite" className={`flex items-center justify-center gap-3 py-24 text-sm text-gray-500 ${className}`}>
      <span aria-hidden="true" className="h-5 w-5 animate-spin rounded-full border-2 border-gray-300 border-t-brand-red" />
      {c.loading}
    </div>
  );
}

/** Erreur de chargement, avec un bouton pour réessayer. */
export function LoadError({ onRetry, className = "" }: { onRetry: () => void; className?: string }) {
  const { data: c } = usePortalCommon();
  return (
    <div role="alert" className={`rounded-2xl border border-dashed border-gray-300 bg-gray-50 px-6 py-12 text-center ${className}`}>
      <p className="font-display text-xl font-bold text-gray-800">{c.errorTitle}</p>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-gray-500">{c.errorText}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-5 rounded-full bg-gray-900 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-700"
      >
        {c.retry}
      </button>
    </div>
  );
}
