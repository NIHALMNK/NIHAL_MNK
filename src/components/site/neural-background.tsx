"use client";

import { useEffect, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  LineSegments,
  PerspectiveCamera,
  Points,
  Scene,
  ShaderMaterial,
  Vector3,
  WebGLRenderer,
} from "three";

/**
 * Neural-network background: nodes and edges, light pulses travelling along the edges,
 * the camera flies forward as the page scrolls, with a slight pointer parallax.
 * Phones get fewer nodes and a lower pixel ratio. Reduced motion renders one still frame.
 * Rendering pauses while the tab is hidden.
 */
export default function NeuralBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = () => window.innerWidth < 760;
    const pixelRatio = () => Math.min(window.devicePixelRatio || 1, isMobile() ? 1.5 : 2);

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
    } catch {
      return; // No WebGL: the page simply has a flat background.
    }
    renderer.setClearColor(0x000000, 0);

    const scene = new Scene();
    const cam = new PerspectiveCamera(55, 1, 0.1, 60);
    cam.position.set(0, 0, 6);

    const cssColor = (name: string) => getComputedStyle(root).getPropertyValue(name).trim() || "#7FB2FF";
    const uniforms = {
      uTime: { value: 0 },
      uA: { value: new Color(cssColor("--gl-a")) },
      uB: { value: new Color(cssColor("--gl-b")) },
      uOp: { value: 0.75 },
      uPR: { value: pixelRatio() },
    };

    // Nodes scattered through a long tunnel; each joins its two nearest neighbours.
    const count = isMobile() ? 260 : 700;
    const nodes: Vector3[] = [];
    for (let i = 0; i < count; i++) {
      nodes.push(new Vector3((Math.random() - 0.5) * 18, (Math.random() - 0.5) * 11, 4 - Math.random() * 40));
    }
    const edges: [number, number][] = [];
    const seen = new Set<string>();
    for (let i = 0; i < count; i++) {
      let b1 = -1, b2 = -1, d1 = Infinity, d2 = Infinity;
      for (let k = 0; k < count; k++) {
        if (k === i) continue;
        const d = nodes[i].distanceToSquared(nodes[k]);
        if (d < d1) { d2 = d1; b2 = b1; d1 = d; b1 = k; } else if (d < d2) { d2 = d; b2 = k; }
      }
      for (const [k, d] of [[b1, d1], [b2, d2]] as const) {
        if (k < 0 || d > 7) continue;
        const lo = Math.min(i, k), hi = Math.max(i, k), key = `${lo}_${hi}`;
        if (!seen.has(key)) { seen.add(key); edges.push([lo, hi]); }
      }
    }

    const fade = "float fade = smoothstep(0.8, 3.0, vD) * (1.0 - smoothstep(12.0, 26.0, vD));";

    const lp = new Float32Array(edges.length * 6);
    const lt = new Float32Array(edges.length * 2);
    const lph = new Float32Array(edges.length * 2);
    edges.forEach(([a, b], n) => {
      const A = nodes[a], B = nodes[b], ph = Math.random();
      lp.set([A.x, A.y, A.z, B.x, B.y, B.z], n * 6);
      lt[n * 2] = 0; lt[n * 2 + 1] = 1;
      lph[n * 2] = ph; lph[n * 2 + 1] = ph;
    });
    const lineGeo = new BufferGeometry();
    lineGeo.setAttribute("position", new BufferAttribute(lp, 3));
    lineGeo.setAttribute("aT", new BufferAttribute(lt, 1));
    lineGeo.setAttribute("aPh", new BufferAttribute(lph, 1));
    const lineMat = new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `attribute float aT; attribute float aPh; varying float vT; varying float vP; varying float vD;
        void main(){ vT = aT; vP = aPh; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uOp; varying float vT; varying float vP; varying float vD;
        void main(){ ${fade} float head = fract(uTime * 0.3 + vP); float pulse = smoothstep(0.2, 0.0, abs(vT - head));
          gl_FragColor = vec4(mix(uA, uB, pulse), (0.14 + pulse * 0.8) * uOp * fade); }`,
    });
    scene.add(new LineSegments(lineGeo, lineMat));

    const np = new Float32Array(count * 3);
    const nph = new Float32Array(count);
    nodes.forEach((v, n) => { np[n * 3] = v.x; np[n * 3 + 1] = v.y; np[n * 3 + 2] = v.z; nph[n] = Math.random(); });
    const nodeGeo = new BufferGeometry();
    nodeGeo.setAttribute("position", new BufferAttribute(np, 3));
    nodeGeo.setAttribute("aPh", new BufferAttribute(nph, 1));
    const nodeMat = new ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `uniform float uTime; uniform float uPR; attribute float aPh; varying float vP; varying float vD;
        void main(){ vP = aPh; vec4 mv = modelViewMatrix * vec4(position, 1.0); vD = -mv.z;
          gl_PointSize = min((6.0 + 4.0 * sin(uTime * 1.4 + aPh * 6.2832)) * uPR * (6.0 / max(vD, 0.1)), 26.0 * uPR);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 uA; uniform vec3 uB; uniform float uOp; varying float vP; varying float vD;
        void main(){ ${fade} float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard;
          float core = smoothstep(0.5, 0.0, d); gl_FragColor = vec4(mix(uA, uB, step(0.88, vP)), core * uOp * fade); }`,
    });
    scene.add(new Points(nodeGeo, nodeMat));

    let px = 0, py = 0, cx = 0, cy = 0, z = 6;

    const draw = () => {
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, window.scrollY / max));
      const tz = 6 - p * 34;
      z += (tz - z) * (reduce ? 1 : 0.07);
      cam.position.set(Math.sin(p * 7) * 1.2 + cx * 0.8, Math.cos(p * 5) * 0.6 - cy * 0.5, z);
      cam.rotation.y = -cx * 0.06 + Math.sin(p * 7) * 0.04;
      cam.rotation.x = cy * 0.04;
      renderer.render(scene, cam);
    };

    const resize = () => {
      const w = window.innerWidth, h = window.innerHeight;
      renderer.setPixelRatio(pixelRatio());
      uniforms.uPR.value = pixelRatio();
      renderer.setSize(w, h, false);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      if (reduce) draw();
    };
    resize();

    const readColors = () => {
      uniforms.uA.value.set(cssColor("--gl-a"));
      uniforms.uB.value.set(cssColor("--gl-b"));
      if (reduce) draw();
    };
    const themeObserver = new MutationObserver(readColors);
    themeObserver.observe(root, { attributes: true, attributeFilter: ["data-theme"] });

    const onPointer = (e: PointerEvent) => {
      px = (e.clientX / window.innerWidth) * 2 - 1;
      py = (e.clientY / window.innerHeight) * 2 - 1;
    };

    let raf = 0;
    const t0 = performance.now();
    const frame = (now: number) => {
      raf = 0;
      if (document.hidden) return; // resumed by visibilitychange
      cx += (px - cx) * 0.05;
      cy += (py - cy) * 0.05;
      uniforms.uTime.value = (now - t0) * 0.001;
      draw();
      raf = requestAnimationFrame(frame);
    };
    const onVisibility = () => {
      if (!document.hidden && !raf && !reduce) raf = requestAnimationFrame(frame);
    };

    window.addEventListener("resize", resize);
    if (reduce) {
      draw(); // one still frame
    } else {
      window.addEventListener("pointermove", onPointer, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      raf = requestAnimationFrame(frame);
    }
    canvas.style.opacity = "1";

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("visibilitychange", onVisibility);
      themeObserver.disconnect();
      lineGeo.dispose(); nodeGeo.dispose(); lineMat.dispose(); nodeMat.dispose();
      renderer.dispose();
    };
  }, []);

  return <canvas ref={ref} className="gl" aria-hidden="true" style={{ opacity: 0, transition: "opacity 1.2s ease" }} />;
}
