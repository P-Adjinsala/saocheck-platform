import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/editorial";
import { usePortalCommon } from "../../content/public/common";

/** Encadré « Un doute sur une information ? » des colonnes latérales (éducation aux médias). */
export default function SubmitPromoCard() {
  const { submitPromo } = usePortalCommon();

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-900 to-red-900 p-6 text-white shadow-md">
      <span aria-hidden="true" className="pt-float absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
      <p className="relative font-display text-lg font-semibold leading-6">{submitPromo.title}</p>
      <p className="relative mt-2 text-sm leading-6 text-white/80">{submitPromo.text}</p>
      <Link
        to={ROUTES.soumettre}
        className="relative mt-5 inline-flex rounded-full bg-white px-5 py-2 text-sm font-semibold text-brand-red transition duration-300 hover:-translate-y-0.5 hover:shadow-lg"
      >
        {submitPromo.cta}
      </Link>
    </div>
  );
}
