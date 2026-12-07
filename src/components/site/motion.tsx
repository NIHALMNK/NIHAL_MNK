"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll animation for the whole site (the hero line reveal is pure CSS so it paints
 * without waiting for JavaScript):
 * - `.rv` sections fade up as they enter
 * - `.tile` art drifts (parallax)
 * - `.scard` / `.pcard` stacking cards scale down as the next card covers them
 * - `[data-fill]` words brighten as the about text scrolls through
 * - `.magnet` buttons follow the pointer on desktop
 * Content stays fully visible when JavaScript is off or motion is reduced.
 */
export function Motion() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const fine = window.matchMedia("(pointer: fine)").matches;
    const cleanups: (() => void)[] = [];

    const ctx = gsap.context(() => {
      const rv = gsap.utils.toArray<HTMLElement>(".rv");
      gsap.set(rv, { opacity: 0, y: 44 });
      ScrollTrigger.batch(rv, {
        start: "top 92%",
        once: true,
        onEnter: (els) =>
          gsap.to(els, { opacity: 1, y: 0, duration: 0.9, stagger: 0.1, ease: "power3.out", overwrite: true }),
      });

      gsap.utils.toArray<HTMLElement>(".tile").forEach((tile) => {
        const art = tile.querySelector(".tile-art, .tile-img");
        if (!art) return;
        gsap.to(art, {
          yPercent: -9,
          ease: "none",
          scrollTrigger: { trigger: tile, start: "top bottom", end: "bottom top", scrub: true },
        });
      });

      for (const sel of [".scard", ".pcard"]) {
        const cards = gsap.utils.toArray<HTMLElement>(sel);
        cards.forEach((card, i) => {
          const next = cards[i + 1];
          if (!next || next.parentElement !== card.parentElement) return;
          gsap.to(card, {
            scale: 0.94,
            ease: "none",
            scrollTrigger: { trigger: next, start: "top 88%", end: "top 24%", scrub: true },
          });
        });
      }

      gsap.utils.toArray<HTMLElement>("[data-fill]").forEach((el) => {
        const words = el.querySelectorAll("span");
        if (!words.length) return;
        gsap.fromTo(
          words,
          { opacity: 0.2 },
          {
            opacity: 1,
            ease: "none",
            stagger: 0.1,
            scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 55%", scrub: true },
          },
        );
      });

      if (fine) {
        gsap.utils.toArray<HTMLElement>(".magnet").forEach((m) => {
          const move = (e: PointerEvent) => {
            const b = m.getBoundingClientRect();
            gsap.to(m, {
              x: (e.clientX - b.left - b.width / 2) * 0.25,
              y: (e.clientY - b.top - b.height / 2) * 0.35,
              duration: 0.3,
            });
          };
          const leave = () => gsap.to(m, { x: 0, y: 0, duration: 0.5, ease: "elastic.out(1,0.5)" });
          m.addEventListener("pointermove", move);
          m.addEventListener("pointerleave", leave);
          cleanups.push(() => {
            m.removeEventListener("pointermove", move);
            m.removeEventListener("pointerleave", leave);
          });
        });
      }
    });

    // Fonts and images change layout heights; recompute trigger positions once they settle.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh).catch(() => {});

    return () => {
      window.removeEventListener("load", refresh);
      cleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
