/**
 * Runs `cb` on the visitor's first scroll, pointer move, touch or key press, or `fallbackMs`
 * after the page has loaded, whichever comes first. Used for non-critical visual JavaScript
 * (GSAP, the WebGL background) so it never competes with the first paint on slow phones.
 * Returns a cancel function.
 */
export function onFirstInteraction(cb: () => void, fallbackMs: number): () => void {
  const events = ["scroll", "pointermove", "pointerdown", "touchstart", "keydown", "wheel"] as const;
  let done = false;
  let timer = 0;
  const fire = () => {
    if (done) return;
    done = true;
    cancel();
    cb();
  };
  const arm = () => {
    timer = window.setTimeout(fire, fallbackMs);
  };
  const cancel = () => {
    events.forEach((e) => window.removeEventListener(e, fire));
    window.removeEventListener("load", arm);
    window.clearTimeout(timer);
  };
  events.forEach((e) => window.addEventListener(e, fire, { passive: true }));
  if (document.readyState === "complete") arm();
  else window.addEventListener("load", arm, { once: true });
  return cancel;
}
