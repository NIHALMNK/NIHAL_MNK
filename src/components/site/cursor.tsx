"use client";

import { useEffect, useRef } from "react";

/** A ring that trails the pointer and grows over links and buttons. Pointer devices only. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let x = 0, y = 0, tx = 0, ty = 0, on = false, raf = 0;
    const move = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!on) {
        on = true;
        x = tx;
        y = ty;
        el.classList.add("show");
        raf = requestAnimationFrame(loop);
      }
    };
    const over = (e: PointerEvent) => {
      const t = e.target as Element | null;
      el.classList.toggle("big", Boolean(t?.closest?.("a, button, select, input, textarea, label")));
    };
    const leave = () => {
      on = false;
      el.classList.remove("show");
      cancelAnimationFrame(raf);
    };
    const loop = () => {
      x += (tx - x) * 0.2;
      y += (ty - y) * 0.2;
      el.style.transform = `translate3d(${x - 20}px, ${y - 20}px, 0)`;
      if (on) raf = requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div ref={ref} className="cur" aria-hidden="true" />;
}
