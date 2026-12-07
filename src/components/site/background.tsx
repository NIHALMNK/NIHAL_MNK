"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const NeuralBackground = dynamic(() => import("./neural-background"), { ssr: false });

/** Loads the WebGL background only after the hero text has painted and the browser is idle. */
export function Background() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let cancelled = false;
    const start = () => !cancelled && setReady(true);
    const idle = () => {
      if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(start, { timeout: 2500 });
      else setTimeout(start, 600);
    };
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", idle);
    };
  }, []);
  return ready ? <NeuralBackground /> : null;
}
