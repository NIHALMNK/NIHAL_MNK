"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { onFirstInteraction } from "@/lib/defer";

const NeuralBackground = dynamic(() => import("./neural-background"), { ssr: false });

/**
 * The WebGL background loads after the hero text has painted: on the first scroll, touch,
 * pointer move or key press, or a few seconds after load. This keeps the three.js chunk
 * off the critical path on slow phones.
 */
export function Background() {
  const [ready, setReady] = useState(false);
  useEffect(() => onFirstInteraction(() => setReady(true), 3500), []);
  return ready ? <NeuralBackground /> : null;
}
