import { useEffect, useMemo, useRef, useState } from "react";
import { useLanguage } from "../../context/LanguageContext";
import type { Localized } from "../../i18n/localized";
import { chartSeries, type ChartData } from "../../utils/richMedia";

/*
 * Graphique d'un cours ou d'un article, dessiné à partir du tableau enregistré (utils/richMedia.ts).
 * Colonnes, barres horizontales ou courbe ; une seule échelle, qui part de zéro pour les barres ;
 * légende dès deux séries ; valeur au survol ; tableau des données toujours disponible.
 * Couleurs : une série en gris foncé ; plusieurs séries dans un ordre fixe, vérifié pour le daltonisme.
 */

const SERIES_COLORS = ["#2f6db3", "#af101a", "#c27c0e", "#13896f"];
const SINGLE_COLOR = "#374151";

const labels: Localized<{ data: string; chart: (title: string) => string; empty: string }> = {
  fr: { data: "Voir les données", chart: (title) => `Graphique : ${title}`, empty: "Aucune donnée chiffrée à afficher." },
  en: { data: "View the data", chart: (title) => `Chart: ${title}`, empty: "No numeric data to display." },
  ar: { data: "عرض البيانات", chart: (title) => `رسم بياني: ${title}`, empty: "لا توجد بيانات رقمية لعرضها." },
};

function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) return [min];
  const raw = (max - min) / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((value) => value >= raw) ?? raw;
  const ticks: number[] = [];
  for (let value = Math.floor(min / step) * step; value <= max + step * 0.001; value += step) ticks.push(Number(value.toFixed(10)));
  if (ticks[ticks.length - 1] < max) ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

/** Barre avec l'extrémité côté valeur arrondie (4 px), base droite sur l'axe. */
function barPath(x: number, y: number, width: number, height: number, horizontal: boolean, negative: boolean): string {
  const r = Math.min(4, horizontal ? height / 2 : width / 2, horizontal ? width : height);
  if (width <= 0 || height <= 0) return "";
  if (!horizontal && !negative)
    return `M${x},${y + height}V${y + r}Q${x},${y} ${x + r},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height}Z`;
  if (!horizontal && negative)
    return `M${x},${y}V${y + height - r}Q${x},${y + height} ${x + r},${y + height}H${x + width - r}Q${x + width},${y + height} ${x + width},${y + height - r}V${y}Z`;
  if (horizontal && !negative)
    return `M${x},${y}H${x + width - r}Q${x + width},${y} ${x + width},${y + r}V${y + height - r}Q${x + width},${y + height} ${x + width - r},${y + height}H${x}Z`;
  return `M${x + width},${y}H${x + r}Q${x},${y} ${x},${y + r}V${y + height - r}Q${x},${y + height} ${x + r},${y + height}H${x + width}Z`;
}

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(260, Math.round(entry.contentRect.width))));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return { ref, width };
}

type Tip = { x: number; y: number; label: string; name: string; value: string; color: string } | null;

export default function ChartFigure({ chart, preview = false }: { chart: ChartData; preview?: boolean }) {
  const { language } = useLanguage();
  const t = labels[language];
  const { ref, width } = useWidth<HTMLDivElement>();
  const [tip, setTip] = useState<Tip>(null);
  const data = useMemo(() => chartSeries(chart.rows), [chart.rows]);
  const format = useMemo(() => new Intl.NumberFormat(language === "ar" ? "ar" : language, { maximumFractionDigits: 2 }), [language]);
  const multi = data.series.length > 1;
  const colorOf = (index: number) => (multi ? SERIES_COLORS[index % SERIES_COLORS.length] : SINGLE_COLOR);
  const values = data.series.flatMap((serie) => serie.values).filter((value): value is number => value !== null);
  const rtl = language === "ar";

  const caption = (
    <figcaption className="mt-3 text-sm text-gray-500">
      {chart.title && <strong className="me-1 font-semibold text-gray-900">{chart.title}</strong>}
      {chart.source}
    </figcaption>
  );

  if (!values.length || !data.labels.length) {
    return (
      <figure className="my-6 rounded-lg border border-dashed border-gray-300 p-6 text-center text-sm text-gray-500">
        {t.empty}
        {caption}
      </figure>
    );
  }

  const horizontal = chart.type === "bar";
  const line = chart.type === "line";
  // Les barres partent toujours de zéro ; une courbe suit l'étendue de ses valeurs (avec une marge), pour rester lisible.
  const minValue = Math.min(...values);
  const maxValue = Math.max(...values);
  const margin = (maxValue - minValue || Math.abs(maxValue) || 1) * 0.15;
  const ticks = line && minValue > 0 ? niceTicks(Math.max(0, minValue - margin), maxValue + margin) : niceTicks(Math.min(0, minValue), Math.max(0, maxValue));
  const lo = ticks[0];
  const hi = ticks[ticks.length - 1];
  const fontSize = width < 420 ? 11 : 12;
  const legend = multi;

  /* Dimensions : barres horizontales hautes selon le nombre de libellés ; sinon un rapport fixe. */
  const longest = Math.max(...data.labels.map((label) => label.length));
  const left = horizontal ? Math.min(width * 0.38, Math.max(60, longest * fontSize * 0.58 + 12)) : Math.max(36, String(format.format(hi)).length * fontSize * 0.62 + 12);
  const right = horizontal ? 44 : line && multi && data.series.length <= 4 ? Math.min(120, width * 0.22) : 16;
  const top = 12;
  const bottom = horizontal ? 24 : 36;
  const groupSize = horizontal ? Math.max(28, data.series.length * 14 + 12) : 0;
  const height = horizontal ? top + bottom + data.labels.length * groupSize : Math.round(Math.min(380, Math.max(220, width * 0.5)));
  const plotW = width - left - right;
  const plotH = height - top - bottom;
  const scale = (value: number) => ((value - lo) / (hi - lo || 1)) * (horizontal ? plotW : plotH);
  const zero = scale(Math.max(lo, 0));

  const show = (event: { clientX: number; clientY: number }, label: string, serieIndex: number, value: number | null) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box || value === null) return;
    setTip({
      x: event.clientX - box.left,
      y: event.clientY - box.top,
      label,
      name: data.series[serieIndex].name,
      value: format.format(value),
      color: colorOf(serieIndex),
    });
  };

  const band = (horizontal ? plotH : plotW) / data.labels.length;
  const inner = Math.max(4, band * (data.series.length > 1 ? 0.78 : 0.62));
  const barSize = Math.max(3, (inner - (data.series.length - 1) * 2) / data.series.length);
  const valueLabels = !multi && !line && data.labels.length <= 10 && !preview;

  return (
    <figure className="my-6" aria-label={t.chart(chart.title || data.series.map((serie) => serie.name).join(", "))}>
      {legend && (
        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-gray-700">
          {data.series.map((serie, index) => (
            <span key={serie.name + index} className="inline-flex items-center gap-2">
              <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm" style={{ background: colorOf(index) }} />
              {serie.name}
            </span>
          ))}
        </div>
      )}
      <div ref={ref} className="relative" onMouseLeave={() => setTip(null)}>
        <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-hidden="true" className="block max-w-full overflow-visible" direction="ltr">
          {/* Grille et axe */}
          {ticks.map((tick) => {
            const position = scale(tick);
            return horizontal ? (
              <g key={tick}>
                <line x1={left + position} x2={left + position} y1={top} y2={top + plotH} stroke={tick === 0 ? "#9ca3af" : "#e5e7eb"} />
                <text x={left + position} y={height - 6} textAnchor="middle" fontSize={fontSize} fill="#6b7280">
                  {format.format(tick)}
                </text>
              </g>
            ) : (
              <g key={tick}>
                <line x1={left} x2={left + plotW} y1={top + plotH - position} y2={top + plotH - position} stroke={tick === 0 ? "#9ca3af" : "#e5e7eb"} />
                <text x={left - 8} y={top + plotH - position + 4} textAnchor="end" fontSize={fontSize} fill="#6b7280">
                  {format.format(tick)}
                </text>
              </g>
            );
          })}

          {/* Libellés */}
          {data.labels.map((label, index) => {
            const center = band * index + band / 2;
            const skip = !horizontal && band < fontSize * 3.2 && index % Math.ceil((fontSize * 3.2) / band) !== 0;
            if (skip) return null;
            return horizontal ? (
              <text key={label + index} x={left - 8} y={top + center + 4} textAnchor="end" fontSize={fontSize} fill="#374151">
                {label.length > 28 ? `${label.slice(0, 27)}…` : label}
              </text>
            ) : (
              <text key={label + index} x={left + center} y={top + plotH + 18} textAnchor="middle" fontSize={fontSize} fill="#374151">
                {label.length > 14 && band < 90 ? `${label.slice(0, 13)}…` : label}
              </text>
            );
          })}

          {/* Barres */}
          {!line &&
            data.labels.map((label, labelIndex) =>
              data.series.map((serie, serieIndex) => {
                const value = serie.values[labelIndex];
                if (value === null) return null;
                const offset = band * labelIndex + (band - inner) / 2 + serieIndex * (barSize + 2);
                const end = scale(value);
                const negative = value < 0;
                const length = Math.abs(end - zero);
                const d = horizontal
                  ? barPath(left + Math.min(zero, end), top + offset, length, barSize, true, negative)
                  : barPath(left + offset, top + plotH - Math.max(zero, end), barSize, length, false, negative);
                const hit = horizontal
                  ? { x: left, y: top + offset - 1, width: plotW, height: barSize + 2 }
                  : { x: left + offset - 1, y: top, width: barSize + 2, height: plotH };
                return (
                  <g key={`${labelIndex}-${serieIndex}`}>
                    <path d={d} fill={colorOf(serieIndex)} />
                    {valueLabels &&
                      (horizontal ? (
                        <text x={left + end + (negative ? -6 : 6)} y={top + offset + barSize / 2 + 4} textAnchor={negative ? "end" : "start"} fontSize={fontSize} fontWeight={600} fill="#111827">
                          {format.format(value)}
                        </text>
                      ) : (
                        <text x={left + offset + barSize / 2} y={top + plotH - end - 6} textAnchor="middle" fontSize={fontSize} fontWeight={600} fill="#111827">
                          {format.format(value)}
                        </text>
                      ))}
                    <rect {...hit} fill="transparent" onMouseMove={(event) => show(event, label, serieIndex, value)} />
                  </g>
                );
              }),
            )}

          {/* Courbes */}
          {line &&
            data.series.map((serie, serieIndex) => {
              const points = serie.values
                .map((value, index) => (value === null ? null : { x: left + band * index + band / 2, y: top + plotH - scale(value), value, index }))
                .filter((point): point is { x: number; y: number; value: number; index: number } => point !== null);
              const last = points[points.length - 1];
              return (
                <g key={serie.name + serieIndex}>
                  <polyline points={points.map((point) => `${point.x},${point.y}`).join(" ")} fill="none" stroke={colorOf(serieIndex)} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
                  {points.map((point) => (
                    <circle key={point.index} cx={point.x} cy={point.y} r={4} fill={colorOf(serieIndex)} stroke="#fff" strokeWidth={2} />
                  ))}
                  {multi && last && data.series.length <= 4 && right > 40 && (
                    <text x={last.x + 8} y={last.y + 4} fontSize={fontSize} fontWeight={600} fill="#374151">
                      {serie.name.length > 16 ? `${serie.name.slice(0, 15)}…` : serie.name}
                    </text>
                  )}
                </g>
              );
            })}
          {line &&
            data.labels.map((label, index) => (
              <rect
                key={`hit-${index}`}
                x={left + band * index}
                y={top}
                width={band}
                height={plotH}
                fill="transparent"
                onMouseMove={(event) => {
                  // Série la plus proche du pointeur, pour une courbe à plusieurs séries.
                  const box = ref.current?.getBoundingClientRect();
                  const pointerY = box ? event.clientY - box.top : 0;
                  let best = 0;
                  let distance = Infinity;
                  data.series.forEach((serie, serieIndex) => {
                    const value = serie.values[index];
                    if (value === null) return;
                    const gap = Math.abs(top + plotH - scale(value) - pointerY);
                    if (gap < distance) {
                      distance = gap;
                      best = serieIndex;
                    }
                  });
                  show(event, label, best, data.series[best].values[index]);
                }}
              />
            ))}
        </svg>

        {tip && (
          <div
            role="presentation"
            className="pointer-events-none absolute z-10 min-w-[8rem] -translate-x-1/2 -translate-y-[calc(100%+12px)] rounded-lg bg-white px-3 py-2 text-xs shadow-lg ring-1 ring-gray-200"
            style={{ left: Math.min(Math.max(tip.x, 70), width - 70), top: tip.y }}
            dir={rtl ? "rtl" : "ltr"}
          >
            <div className="font-semibold text-gray-900">{tip.label}</div>
            <div className="mt-1 flex items-center gap-2 text-gray-600">
              <span aria-hidden="true" className="h-2 w-2 rounded-sm" style={{ background: tip.color }} />
              {multi && <span>{tip.name} :</span>}
              <span className="font-semibold text-gray-900">{tip.value}</span>
            </div>
          </div>
        )}
      </div>
      {caption}

      {/* Données du graphique (lecteurs d'écran, impression, copie) */}
      {!preview && (
        <details className="mt-2 text-sm">
          <summary className="cursor-pointer font-semibold text-gray-600 hover:text-gray-900">{t.data}</summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr>
                  {(chart.rows[0] ?? []).map((cell, index) => (
                    <th key={index} className="border border-gray-200 bg-gray-50 px-3 py-2 text-start font-bold">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {chart.rows.slice(1).map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    {row.map((cell, index) => (
                      <td key={index} className="border border-gray-200 px-3 py-2">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
    </figure>
  );
}
