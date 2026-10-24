import { Link } from "react-router-dom";
import type { PublicVerification } from "../../data/verifications";

function verdictLabel(verdict: PublicVerification["verdict"]) {
  if (verdict === "verified") return "Vérifié";
  if (verdict === "false") return "Faux";
  if (verdict === "misleading") return "Trompeur";
  return "En cours";
}

function verdictClasses(verdict: PublicVerification["verdict"]) {
  if (verdict === "verified") return "bg-green-100 text-green-800";
  if (verdict === "false") return "bg-red-100 text-red-800";
  return "bg-amber-100 text-amber-800";
}

export default function VerificationCard({ item }: { item: PublicVerification }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition duration-300 hover:-translate-y-0.5 hover:shadow-lg">
      <Link to={`/verification/${item.id}`} className="aspect-video overflow-hidden bg-gray-100">
        <img src={item.image} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 hover:scale-105" />
      </Link>
      <div className="flex flex-1 flex-col p-6">
        <div className="mb-4 flex items-start justify-between gap-3">
          <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${verdictClasses(item.verdict)}`}>
            {verdictLabel(item.verdict)}
          </span>
          <span className="font-mono text-xs text-gray-500">{item.reference}</span>
        </div>
        <Link to={`/verification/${item.id}`} className="text-lg font-bold leading-snug text-gray-900 hover:text-brand-red">
          {item.title}
        </Link>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-600">{item.summary}</p>
        <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-5 text-xs text-gray-500">
          <span>Par {item.author}</span>
          <span>{item.date}</span>
        </div>
      </div>
    </article>
  );
}
