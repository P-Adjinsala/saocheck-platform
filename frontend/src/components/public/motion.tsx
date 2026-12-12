import { useEffect, useRef, useState, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from "react";

/* ================================================================== */
/* Animations partagées du portail public                              */
/* ------------------------------------------------------------------ */
/* - <PortalMotionStyles /> injecte les keyframes une seule fois       */
/*   (dans PublicLayout) : aucune section n'a besoin de son propre      */
/*   bloc <style>, et tailwind.config reste inchangé.                   */
/* - <Reveal> fait apparaître un bloc quand il entre à l'écran.        */
/* - <CountUp> fait défiler un nombre jusqu'à sa valeur.               */
/* Si l'appareil demande moins d'animations (réglage Windows « Effets  */
/* d'animation » coupé), on garde les fondus et les compteurs, sans    */
/* déplacement ni mouvement continu.                                   */
/* ================================================================== */

const KEYFRAMES = `
@keyframes pt-rise { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: none } }
@keyframes pt-fade { from { opacity: 0 } to { opacity: 1 } }
@keyframes pt-drop { from { opacity: 0; transform: translateY(-8px) scale(.98) } to { opacity: 1; transform: none } }
@keyframes pt-slide-in { from { transform: translateX(100%) } to { transform: none } }
@keyframes pt-float { 0%, 100% { transform: translateY(0) } 50% { transform: translateY(-16px) } }
@keyframes pt-shine { 0% { transform: translateX(-130%) skewX(-20deg) } 60%, 100% { transform: translateX(260%) skewX(-20deg) } }
@keyframes pt-scan { 0% { transform: translateY(-120%) } 100% { transform: translateY(220%) } }
@keyframes pt-pulse-ring { 0% { transform: scale(.8); opacity: .6 } 100% { transform: scale(2.2); opacity: 0 } }
@keyframes pt-progress { from { transform: scaleX(0) } to { transform: scaleX(1) } }
@keyframes pt-zoom-out { from { transform: scale(1.08) } to { transform: none } }
@keyframes pt-pop { 0% { opacity: 0; transform: scale(1.8) rotate(-8deg) } 60% { opacity: 1; transform: scale(.94) rotate(0) } 100% { opacity: 1; transform: none } }

.pt-reveal { opacity: 0; transform: translateY(24px); transition: opacity .8s cubic-bezier(.2,.8,.2,1), transform .8s cubic-bezier(.2,.8,.2,1) }
.pt-reveal.is-visible { opacity: 1; transform: none }
.pt-rise { animation: pt-rise .8s cubic-bezier(.2,.8,.2,1) both }
.pt-fade { animation: pt-fade .25s ease-out both }
.pt-drop { animation: pt-drop .22s cubic-bezier(.2,.8,.2,1) both }
.pt-slide-in { animation: pt-slide-in .35s cubic-bezier(.2,.8,.2,1) both }
.pt-float { animation: pt-float 7s ease-in-out infinite }
.pt-float-slow { animation: pt-float 11s ease-in-out infinite }
.pt-shine { position: relative; overflow: hidden }
.pt-shine::after { content: ""; position: absolute; inset: 0; width: 45%; background: linear-gradient(90deg, transparent, rgba(255,255,255,.35), transparent); animation: pt-shine 3.6s 1.5s ease-in-out infinite; pointer-events: none }
.pt-scan { animation: pt-scan 2.8s ease-in-out infinite }
.pt-pulse-ring { animation: pt-pulse-ring 2.2s ease-out infinite }
.pt-pop { animation: pt-pop .6s .3s cubic-bezier(.2,.9,.3,1.2) both }
.pt-zoom-out { animation: pt-zoom-out 1.8s cubic-bezier(.2,.8,.2,1) both }

@media (prefers-reduced-motion: reduce) {
  .pt-reveal { transform: none !important; transition: opacity .6s ease-out !important }
  .pt-rise, .pt-drop, .pt-pop { animation-name: pt-fade !important }
  .pt-slide-in, .pt-float, .pt-float-slow, .pt-shine::after, .pt-scan, .pt-pulse-ring, .pt-zoom-out { animation: none !important }
}
`;

export function PortalMotionStyles() {
  return <style>{KEYFRAMES}</style>;
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

/** Vrai dès que l'élément est entré une fois dans l'écran. */
function useInView<T extends Element>(options: IntersectionObserverInit = { rootMargin: "0px 0px -12% 0px" }) {
  const ref = useRef<T | null>(null);
  const optionsRef = useRef(options); // options figées au premier rendu
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || inView) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        setInView(true);
        observer.disconnect();
      }
    }, optionsRef.current);
    observer.observe(node);
    return () => observer.disconnect();
  }, [inView]);

  return { ref, inView };
}

/**
 * Fait apparaître son contenu en fondu montant à l'entrée dans l'écran.
 * Les autres attributs (id, data-*, aria-*…) sont transmis à l'élément rendu.
 * À ne pas combiner avec des classes de transformation au survol sur le même élément :
 * placer ces effets sur un enfant.
 */
export function Reveal({
  children,
  delay = 0,
  as: Tag = "div",
  className = "",
  style,
  ...rest
}: {
  children: ReactNode;
  /** Délai en millisecondes (utile pour décaler les éléments d'une grille). */
  delay?: number;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
} & Omit<HTMLAttributes<HTMLElement>, "children" | "className" | "style">) {
  const { ref, inView } = useInView<HTMLElement>();
  return (
    <Tag
      {...rest}
      ref={ref}
      className={`pt-reveal ${inView ? "is-visible" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms`, ...style }}
    >
      {children}
    </Tag>
  );
}

/** Nombre qui défile de 0 à `value` quand il devient visible. */
export function CountUp({ value, duration = 1400, className = "" }: { value: number; duration?: number; className?: string }) {
  const { ref, inView } = useInView<HTMLSpanElement>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now;
      const progress = Math.min(1, (now - start) / duration);
      setCurrent(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {current}
    </span>
  );
}
