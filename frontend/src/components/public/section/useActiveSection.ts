import { useEffect, useState } from "react";

// Renvoie l'identifiant de la section affichée à l'écran (éléments marqués data-toc).
export default function useActiveSection(): string {
  const [active, setActive] = useState("");

  useEffect(() => {
    const targets = Array.from(document.querySelectorAll<HTMLElement>("[data-toc]"));
    if (targets.length === 0 || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length > 0) setActive(visible[0].target.id);
      },
      { rootMargin: "-15% 0px -70% 0px" },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return active;
}
