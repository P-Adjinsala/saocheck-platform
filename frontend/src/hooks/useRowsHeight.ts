import { useCallback, useLayoutEffect, useRef, useState } from "react";

/**
 * Limite la hauteur d'une liste (ou d'une grille) à ses `count` premiers éléments, mesurés à l'écran :
 * les suivants défilent dans la liste au lieu d'allonger la page.
 * Dans une grille, la hauteur va jusqu'au bas de la rangée qui contient le dernier élément visible.
 * `deps` : valeur qui change quand le contenu change (la liste revient alors en haut).
 * La liste doit être positionnée (classe relative, comprise dans scrollListClass) : les positions sont mesurées depuis elle.
 */
export default function useRowsHeight<T extends HTMLElement>(count: number, deps: unknown) {
  const ref = useRef<T>(null);
  const [maxHeight, setMaxHeight] = useState<number | undefined>(undefined);

  const measure = useCallback(() => {
    const list = ref.current;
    if (!list) return;
    const items = Array.from(list.children).slice(0, count) as HTMLElement[];
    if (list.children.length <= count || items.length === 0) {
      setMaxHeight(undefined);
      return;
    }
    const bottom = Math.max(...items.map((item) => item.offsetTop + item.offsetHeight));
    const paddingBottom = Number.parseFloat(getComputedStyle(list).paddingBottom) || 0;
    setMaxHeight(Math.ceil(bottom + paddingBottom));
  }, [count]);

  useLayoutEffect(() => {
    const list = ref.current;
    if (!list) return;
    list.scrollTop = 0;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    Array.from(list.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [measure, deps]);

  return { ref, maxHeight };
}

/** Style de la liste : hauteur mesurée, sans dépasser 70 % de l'écran (mobile). */
export const rowsHeightStyle = (maxHeight: number | undefined) =>
  maxHeight ? { maxHeight: `min(${maxHeight}px, 70vh)` } : undefined;

/** Classes communes : défilement vertical avec une barre fine et discrète (relative : la mesure en dépend). */
export const scrollListClass = "relative overflow-y-auto [scrollbar-color:#d1d5db_transparent] [scrollbar-width:thin]";
