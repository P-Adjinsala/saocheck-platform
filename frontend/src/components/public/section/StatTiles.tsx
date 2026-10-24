import { CountUp } from "../motion";

export type Stat = { value: number; label: string };

/**
 * Rangée de chiffres clés (équipe éditoriale, corrections…).
 * Chaque tuile se remplit de rouge au survol ; les nombres défilent à l'apparition.
 * Le libellé <dt> précède la valeur <dd> (ordre exigé par le HTML) ; l'affichage reste « valeur puis libellé ».
 */
export default function StatTiles({ stats, className = "grid-cols-2 lg:grid-cols-4" }: { stats: Stat[]; className?: string }) {
  return (
    <dl className={`grid gap-4 ${className}`}>
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="group relative flex flex-col-reverse overflow-hidden rounded-2xl bg-gray-50 px-5 py-6 text-center ring-1 ring-gray-200 transition duration-300 hover:-translate-y-1 hover:shadow-lg"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 origin-bottom scale-y-0 bg-gradient-to-br from-brand-red to-red-900 transition-transform duration-500 ease-out group-hover:scale-y-100"
          />
          <dt className="relative mt-1 text-xs font-medium text-gray-500 transition-colors duration-500 group-hover:text-white/85">
            {stat.label}
          </dt>
          <dd className="relative font-display text-4xl font-extrabold text-gray-900 transition-colors duration-500 group-hover:text-white">
            <CountUp value={stat.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
