import { Link } from "react-router-dom";
import PublicLayout from "./PublicLayout";
import usePageTitle from "./usePageTitle";

/** Page « introuvable » commune (vérification, guide ou activité absents). */
export default function NotFoundState({
  title,
  text,
  backTo,
  backLabel,
}: {
  title: string;
  text: string;
  backTo: string;
  backLabel: string;
}) {
  usePageTitle(title);
  return (
    <PublicLayout>
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-100 px-4 py-24">
        <div className="pt-rise relative mx-auto max-w-xl overflow-hidden rounded-[2rem] bg-white px-8 py-14 text-center shadow-xl">
          <span
            aria-hidden="true"
            className="pt-float-slow absolute -left-10 -top-10 h-36 w-36 rounded-full border-[16px] border-brand-light"
          />
          <span
            aria-hidden="true"
            className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-2xl text-brand-red"
          >
            <i className="fa-solid fa-magnifying-glass" />
          </span>
          <h1 className="relative mt-6 font-display text-3xl font-bold text-gray-900">{title}</h1>
          <p className="relative mx-auto mt-3 max-w-lg text-gray-600">{text}</p>
          <Link
            to={backTo}
            className="relative mt-8 inline-flex items-center rounded-full bg-brand-red px-6 py-3 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
          >
            {backLabel}
          </Link>
        </div>
      </main>
    </PublicLayout>
  );
}
