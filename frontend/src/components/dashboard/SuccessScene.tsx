import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";

/* ================================================================== */
/* Scène de succès animée (pages de confirmation du tableau de bord)   */
/* ------------------------------------------------------------------ */
/* - coche dessinée au trait, ondes concentriques, confettis           */
/*   aux couleurs de la charte, icônes en orbite ;                     */
/* - toutes les animations sont coupées si l'utilisateur a demandé     */
/*   à réduire les mouvements (prefers-reduced-motion).                */
/* Les keyframes sont injectées ici pour ne pas modifier               */
/* tailwind.config.                                                    */
/* ================================================================== */

const KEYFRAMES = `
@keyframes sc-pop { 0% { transform: scale(.3); opacity: 0 } 60% { transform: scale(1.08); opacity: 1 } 100% { transform: scale(1) } }
@keyframes sc-draw { to { stroke-dashoffset: 0 } }
@keyframes sc-ring { 0% { transform: scale(.7); opacity: .55 } 100% { transform: scale(2.4); opacity: 0 } }
@keyframes sc-fall { 0% { transform: translate3d(0, -10px, 0) rotate(0deg); opacity: 0 } 10% { opacity: 1 } 100% { transform: translate3d(var(--dx), var(--dy), 0) rotate(var(--rot)); opacity: 0 } }
@keyframes sc-orbit { from { transform: rotate(var(--start)) translateX(var(--r)) rotate(calc(-1 * var(--start))) } to { transform: rotate(calc(var(--start) + 360deg)) translateX(var(--r)) rotate(calc(-1 * var(--start) - 360deg)) } }
@keyframes sc-rise { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
@keyframes sc-float { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-8px) } }
@keyframes sc-shine { 0% { transform: translateX(-120%) skewX(-20deg) } 100% { transform: translateX(220%) skewX(-20deg) } }
@keyframes sc-grow { from { width: 0 } }
@keyframes sc-flow { 0% { left: 0; opacity: 0 } 15% { opacity: 1 } 85% { opacity: 1 } 100% { left: 100%; opacity: 0 } }
.sc-pop { animation: sc-pop .7s cubic-bezier(.2,.9,.3,1.3) both }
.sc-draw { stroke-dasharray: 60; stroke-dashoffset: 60; animation: sc-draw .55s .45s ease-out forwards }
.sc-ring { animation: sc-ring 2.4s ease-out infinite }
.sc-fall { animation: sc-fall var(--dur) var(--delay) cubic-bezier(.25,.7,.4,1) both }
.sc-orbit { animation: sc-orbit var(--speed) linear infinite }
.sc-rise { animation: sc-rise .7s cubic-bezier(.2,.8,.2,1) both }
.sc-float { animation: sc-float 4s ease-in-out infinite }
.sc-flow { animation: sc-flow 2.4s linear infinite }
.sc-shine::after { content: ""; position: absolute; inset: 0; width: 40%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent); animation: sc-shine 2.8s 1.2s ease-in-out infinite }
@media (prefers-reduced-motion: reduce) {
  .sc-pop, .sc-draw, .sc-ring, .sc-fall, .sc-orbit, .sc-rise, .sc-float, .sc-flow, .sc-shine::after { animation: none !important }
  .sc-flow { display: none }
  .sc-draw { stroke-dashoffset: 0 }
  .sc-fall { display: none }
}
`;

const CONFETTI_COLORS = ["#af101a", "#7f1d1d", "#fca5a5", "#ffffff", "#f87171", "#fde2e2"];

/** Délai d'apparition progressive (en secondes) pour les blocs de la page. */
export const rise = (delay: number): CSSProperties => ({ animationDelay: `${delay}s` });

interface SuccessSceneProps {
  /** Icônes Font Awesome en orbite autour de la coche (classes complètes). */
  orbit: string[];
  /** Petite étiquette au-dessus du titre. */
  kicker: string;
  title: string;
  message: ReactNode;
  children?: ReactNode;
}

export default function SuccessScene({ orbit, kicker, title, message, children }: SuccessSceneProps) {
  const [burst, setBurst] = useState(0);

  // Confettis générés une fois par salve (rejouables au clic sur la coche).
  const confetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 36 + Math.random() * 0.4;
        const distance = 120 + Math.random() * 160;
        return {
          id: `${burst}-${i}`,
          color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
          size: 5 + Math.random() * 6,
          round: Math.random() > 0.6,
          style: {
            "--dx": `${Math.cos(angle) * distance}px`,
            "--dy": `${Math.sin(angle) * distance * 0.7 + 140}px`,
            "--rot": `${Math.round(Math.random() * 720 - 360)}deg`,
            "--dur": `${1.6 + Math.random() * 1.2}s`,
            "--delay": `${0.35 + Math.random() * 0.25}s`,
          } as CSSProperties,
        };
      }),
    [burst],
  );

  return (
    <section className="relative overflow-hidden rounded-xl bg-gradient-to-br from-gray-900 via-red-950 to-brand-red px-6 pb-10 pt-12 text-center text-white shadow-2xl shadow-brand-red/20 sm:px-10">
      <style>{KEYFRAMES}</style>

      {/* Décor */}
      <span className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full border border-white/10" aria-hidden="true" />
      <span className="pointer-events-none absolute -right-16 top-10 h-48 w-48 rounded-full border border-white/10" aria-hidden="true" />
      <span className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-white/5 blur-2xl" aria-hidden="true" />
      <span
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "radial-gradient(circle, #fff 1px, transparent 1.5px)", backgroundSize: "22px 22px" }}
        aria-hidden="true"
      />

      {/* Coche, ondes, orbite et confettis */}
      <div className="relative mx-auto flex h-48 w-48 items-center justify-center">
        <span className="sc-ring absolute h-28 w-28 rounded-full border-2 border-white/40" aria-hidden="true" />
        <span className="sc-ring absolute h-28 w-28 rounded-full border-2 border-white/30" style={{ animationDelay: "0.8s" }} aria-hidden="true" />
        <span className="sc-ring absolute h-28 w-28 rounded-full border-2 border-white/20" style={{ animationDelay: "1.6s" }} aria-hidden="true" />

        {orbit.map((icon, i) => (
          <span
            key={icon}
            className="sc-orbit absolute flex h-10 w-10 items-center justify-center rounded-lg bg-white/15 text-sm text-white shadow-lg ring-1 ring-white/25 backdrop-blur-sm"
            style={{ "--r": "92px", "--start": `${(360 / orbit.length) * i}deg`, "--speed": "18s" } as CSSProperties}
            aria-hidden="true"
          >
            <i className={icon} />
          </span>
        ))}

        <button
          key={burst}
          type="button"
          onClick={() => setBurst((b) => b + 1)}
          aria-label={title}
          className="sc-pop relative flex h-28 w-28 items-center justify-center rounded-full bg-white text-brand-red shadow-2xl shadow-black/30 outline-none ring-8 ring-white/15 transition hover:scale-105 focus-visible:ring-white/50"
        >
          <svg viewBox="0 0 52 52" className="h-14 w-14" aria-hidden="true">
            <path className="sc-draw" d="M14 27 l8 8 l16 -18" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        <div className="pointer-events-none absolute left-1/2 top-1/2" aria-hidden="true">
          {confetti.map((piece) => (
            <span
              key={piece.id}
              className="sc-fall absolute"
              style={{
                ...piece.style,
                width: piece.size,
                height: piece.round ? piece.size : piece.size * 0.45,
                background: piece.color,
                borderRadius: piece.round ? "9999px" : "2px",
              }}
            />
          ))}
        </div>
      </div>

      <p className="sc-rise relative mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[0.6875rem] font-bold uppercase tracking-widest ring-1 ring-white/25" style={rise(0.6)}>
        <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
        {kicker}
      </p>
      <h1 className="sc-rise relative mt-4 font-display text-3xl font-extrabold tracking-tight sm:text-4xl" style={rise(0.7)}>
        {title}
      </h1>
      <p className="sc-rise relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base" style={rise(0.8)}>
        {message}
      </p>
      {children && (
        <div className="sc-rise relative mt-6" style={rise(0.9)}>
          {children}
        </div>
      )}
    </section>
  );
}

/** Compteur animé de 0 à la valeur cible. */
export function useCountUp(target: number, durationMs = 1200, startDelayMs = 0): number {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const reduce = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setValue(target);
      return;
    }
    let frame = 0;
    let start = 0;
    const timer = window.setTimeout(() => {
      const step = (now: number) => {
        if (!start) start = now;
        const progress = Math.min(1, (now - start) / durationMs);
        setValue(Math.round(target * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    }, startDelayMs);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [target, durationMs, startDelayMs]);
  return value;
}

/** Référence lisible pour un signalement ou une source (ex. SIG-1022-4831). */
export function makeReference(prefix: string): string {
  const now = new Date();
  const day = `${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${day}-${rand}`;
}
