import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Group,
  IcosahedronGeometry,
  LineLoop,
  LineSegments,
  Points,
  ShaderMaterial,
  WireframeGeometry,
} from "three";

/**
 * The hero orb: two wireframe shells (orange-gold outside, blue inside) with soft pulses
 * travelling along their edges, glowing nodes on the outer shell's vertices, two thin orbit
 * rings and a small star field. It is a plain Group that the neural background adds to its
 * own scene, so it shares that renderer, canvas and animation loop.
 *
 * Positions are in "orb units": the outer ring has radius RING_R. The caller scales and
 * places the group in pixels with `place()`.
 */

/** Shared uniforms owned by the neural background: time, theme colours, pixel ratio. */
export type SharedUniforms = {
  uTime: { value: number };
  uA: { value: Color };
  uB: { value: Color };
  uPR: { value: number };
};

export const RING_R = 1.85;

// Value noise used to wobble the shells, from the reference.
const NOISE = `
  float h(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float vn(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h(i), h(i + vec3(1.0, 0.0, 0.0)), f.x), mix(h(i + vec3(0.0, 1.0, 0.0)), h(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
               mix(mix(h(i + vec3(0.0, 0.0, 1.0)), h(i + vec3(1.0, 0.0, 1.0)), f.x), mix(h(i + vec3(0.0, 1.0, 1.0)), h(i + vec3(1.0, 1.0, 1.0)), f.x), f.y), f.z); }
  vec3 wobble(vec3 p){ float n = vn(p * 1.8 + uTime * 0.3); return p + normalize(p) * (n - 0.5) * uStr; }
`;

export function createOrb(shared: SharedUniforms, mobile: boolean) {
  const uniforms = {
    ...shared,
    uOp: { value: 0 },
    uStr: { value: 0.38 },
  };
  const group = new Group();
  const geometries: BufferGeometry[] = [];
  const materials: ShaderMaterial[] = [];

  const material = (vertexShader: string, fragmentShader: string, extra: Record<string, { value: unknown }> = {}) => {
    const m = new ShaderMaterial({
      uniforms: { ...uniforms, ...extra },
      vertexShader,
      fragmentShader,
      transparent: true,
      depthWrite: false,
    });
    materials.push(m);
    return m;
  };

  // One wireframe shell: every edge carries its own pulse phase and speed.
  const shell = (radius: number, detail: number, outer: boolean) => {
    const ico = new IcosahedronGeometry(radius, detail);
    const wire = new WireframeGeometry(ico);
    ico.dispose();
    const n = wire.getAttribute("position").count;
    const t = new Float32Array(n);
    const ph = new Float32Array(n);
    for (let i = 0; i < n; i += 2) {
      const r = Math.random();
      t[i] = 0; t[i + 1] = 1;
      ph[i] = r; ph[i + 1] = r;
    }
    wire.setAttribute("aT", new BufferAttribute(t, 1));
    wire.setAttribute("aPh", new BufferAttribute(ph, 1));
    geometries.push(wire);
    const mat = material(
      `uniform float uTime; uniform float uStr; attribute float aT; attribute float aPh;
        varying float vT; varying float vP; varying float vF;
        ${NOISE}
        void main(){ vT = aT; vP = aPh; vec3 p = wobble(position);
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          vec3 nrm = normalize(normalMatrix * normalize(position));
          vF = pow(1.0 - abs(dot(nrm, normalize(-mv.xyz))), 1.6);
          gl_Position = projectionMatrix * mv; }`,
      `uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uOp; uniform float uOuter;
        varying float vT; varying float vP; varying float vF;
        void main(){
          vec3 base = mix(uA, uB, uOuter); vec3 other = mix(uB, uA, uOuter);
          // Only about a third of the edges carry a pulse at any time, so it stays soft.
          float head = fract(uTime * (0.12 + 0.22 * vP) + vP * 7.0);
          float pulse = smoothstep(0.22, 0.0, abs(vT - head)) * step(0.62, fract(vP * 13.0));
          vec3 c = mix(base, other, pulse * 0.45);
          float a = (0.16 + vF * 0.55 + pulse * 0.6) * uOp;
          gl_FragColor = vec4(c, a); }`,
      { uOuter: { value: outer ? 1 : 0 } },
    );
    return { lines: new LineSegments(wire, mat), wire };
  };

  const outer = shell(1.25, mobile ? 2 : 3, true);
  const inner = shell(0.68, mobile ? 1 : 2, false);
  const shells = new Group();
  shells.add(outer.lines, inner.lines);
  group.add(shells);

  // Glowing nodes on the outer shell's vertices; they share the shell's wobble.
  const pos = outer.wire.getAttribute("position");
  const seen = new Set<string>();
  const nodes: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const key = `${x.toFixed(3)},${y.toFixed(3)},${z.toFixed(3)}`;
    if (seen.has(key)) continue;
    seen.add(key);
    nodes.push(x, y, z);
  }
  const nodeGeo = new BufferGeometry();
  nodeGeo.setAttribute("position", new BufferAttribute(new Float32Array(nodes), 3));
  const nodePh = new Float32Array(nodes.length / 3).map(() => Math.random());
  nodeGeo.setAttribute("aPh", new BufferAttribute(nodePh, 1));
  geometries.push(nodeGeo);
  const nodeMat = material(
    `uniform float uTime; uniform float uStr; uniform float uPR; uniform float uScale; attribute float aPh; varying float vP;
      ${NOISE}
      void main(){ vP = aPh; vec4 mv = modelViewMatrix * vec4(wobble(position), 1.0);
        gl_PointSize = (2.5 + 1.5 * sin(uTime * 1.6 + aPh * 6.2832)) * uPR * uScale;
        gl_Position = projectionMatrix * mv; }`,
    `uniform vec3 uA; uniform vec3 uB; uniform float uOp; varying float vP;
      void main(){ float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard;
        float core = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(mix(uB, uA, step(0.85, vP)), core * 0.9 * uOp); }`,
    { uScale: { value: 1 } },
  );
  shells.add(new Points(nodeGeo, nodeMat));

  // Two thin orbit rings, each with a slow bright arc.
  const ring = (radius: number, segments: number, colourB: boolean) => {
    const p = new Float32Array(segments * 3);
    const t = new Float32Array(segments);
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      p[i * 3] = Math.cos(a) * radius;
      p[i * 3 + 1] = 0;
      p[i * 3 + 2] = Math.sin(a) * radius;
      t[i] = i / segments;
    }
    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(p, 3));
    g.setAttribute("aT", new BufferAttribute(t, 1));
    geometries.push(g);
    const m = material(
      `attribute float aT; varying float vT;
        void main(){ vT = aT; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      `uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uOp; uniform float uRingB; uniform float uSpeed;
        varying float vT;
        void main(){ float d = fract(vT - uTime * uSpeed); float arc = smoothstep(0.75, 1.0, d);
          gl_FragColor = vec4(mix(uA, uB, uRingB), (0.2 + arc * 0.55) * uOp); }`,
      { uRingB: { value: colourB ? 1 : 0 }, uSpeed: { value: colourB ? 0.05 : -0.07 } },
    );
    return new LineLoop(g, m);
  };
  const segs = mobile ? 72 : 128;
  const ringA = ring(1.6, segs, false);
  const ringB = ring(RING_R, segs, true);
  ringA.rotation.set(1.15, 0, 0.35);
  ringB.rotation.set(1.35, 0, -0.5);
  const rings = new Group();
  rings.add(ringA, ringB);
  group.add(rings);

  // A small star field around the orb.
  const starCount = mobile ? 90 : 240;
  const sp = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 2.1 + Math.random() * 1.6, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    sp[i * 3] = r * Math.sin(ph) * Math.cos(th);
    sp[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
    sp[i * 3 + 2] = r * Math.cos(ph);
  }
  const starGeo = new BufferGeometry();
  starGeo.setAttribute("position", new BufferAttribute(sp, 3));
  geometries.push(starGeo);
  const starMat = material(
    `uniform float uPR; void main(){ gl_PointSize = 1.6 * uPR; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    `uniform vec3 uA; uniform float uOp; void main(){ float d = length(gl_PointCoord - vec2(0.5)); if (d > 0.5) discard;
      gl_FragColor = vec4(uA, smoothstep(0.5, 0.1, d) * 0.55 * uOp); }`,
  );
  const stars = new Points(starGeo, starMat);
  group.add(stars);

  let spin = 0;

  return {
    group,
    /** Advances rotation. `scrollVel` is pixels scrolled since the last frame; px/py is the smoothed pointer (-1..1). */
    tick(scrollVel: number, px: number, py: number) {
      spin += (Math.max(-0.08, Math.min(0.08, scrollVel * 0.0012)) - spin) * 0.08;
      shells.rotation.y += 0.0025 + spin;
      shells.rotation.x = 0.25 + py * 0.3;
      shells.rotation.z = px * 0.15;
      inner.lines.rotation.y -= 0.006;
      inner.lines.rotation.x += 0.003;
      rings.rotation.y += 0.0015 + spin * 0.5;
      stars.rotation.y += 0.0006;
    },
    /** Places the orb: centre and outer-ring radius in camera units, plus overall opacity. */
    place(x: number, y: number, z: number, scale: number, opacity: number, pxPerUnit: number) {
      group.position.set(x, y, z);
      group.scale.setScalar(scale);
      uniforms.uOp.value = opacity;
      group.visible = opacity > 0.005;
      // Node glow grows a little with the orb's on-screen size.
      (nodeMat.uniforms.uScale as { value: number }).value = Math.max(0.7, Math.min(1.4, (scale * pxPerUnit) / 160));
    },
    dispose() {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
    },
  };
}
