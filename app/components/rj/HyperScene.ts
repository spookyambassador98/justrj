import * as THREE from "three";

/**
 * One fixed WebGL stage for the whole homepage.
 *
 *  - Neural field: somata in a brain-shaped volume, wired to their nearest
 *    neighbours with curved synapses. Action potentials run along the wires,
 *    light the soma they reach and cascade onward. The pointer fires neurons.
 *  - Penteract: the 5-cube, 32 vertices / 80 edges, rotated through five
 *    planes and perspective-projected 5D → 4D → 3D.
 *  - Dust: depth field so the camera move reads as space.
 *
 * Scroll writes targets into `target`; the render loop eases toward them.
 */

export type SceneState = {
  net: number; // neural field visibility 0..1
  spread: number; // 0 = compact brain, 1 = wired around the camera
  twist: number; // extra rotation driven by scroll
  penta: number; // penteract visibility
  pentaTurn: number; // scroll-driven 5D rotation
  collapse: number; // 1 = everything folds into one point (0D)
  hue: number; // global palette shift
};

const DOT_VERT = /* glsl */ `
  attribute float aSize;
  attribute float aGlow;
  attribute vec3 aColor;
  uniform float uPixel;
  uniform float uOpacity;
  varying vec3 vC;
  varying float vA;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPixel * aSize * (1.0 + aGlow * 2.4) * (9.0 / -mv.z);
    vC = mix(aColor, vec3(1.0), aGlow * 0.55);
    vA = uOpacity * (0.65 + 0.35 * aGlow);
  }
`;
const DOT_FRAG = /* glsl */ `
  varying vec3 vC;
  varying float vA;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float halo = smoothstep(0.5, 0.0, d);
    float core = smoothstep(0.16, 0.0, d);
    float a = (halo * halo * 0.7 + core) * vA;
    gl_FragColor = vec4(vC * a, a);
  }
`;

const PALETTE = [new THREE.Color("#7af0ff"), new THREE.Color("#b78cff"), new THREE.Color("#ff7ac8")];
function paletteAt(u: number, out = new THREE.Color()) {
  const x = Math.min(0.999, Math.max(0, u)) * (PALETTE.length - 1);
  const i = Math.floor(x);
  return out.copy(PALETTE[i]).lerp(PALETTE[i + 1], x - i);
}

// --- penteract geometry -----------------------------------------------------
const PENTA_VERTS: number[][] = [];
for (let i = 0; i < 32; i++) {
  PENTA_VERTS.push([0, 1, 2, 3, 4].map((b) => ((i >> b) & 1 ? 1 : -1)));
}
const PENTA_EDGES: [number, number, number][] = [];
for (let i = 0; i < 32; i++) {
  for (let b = 0; b < 5; b++) {
    const j = i ^ (1 << b);
    if (j > i) PENTA_EDGES.push([i, j, b]);
  }
}
export const AXIS_COLORS = ["#7af0ff", "#b78cff", "#ff7ac8", "#ffd27a", "#8affb4"];

// --- neural graph -------------------------------------------------------------
const SEG = 12; // samples per synapse curve
type Edge = { a: number; b: number; pts: Float32Array; len: number };
type Impulse = { edge: number; fwd: boolean; t: number; speed: number; alive: boolean };

function buildGraph(n: number) {
  const nodes: THREE.Vector3[] = [];
  // two lobes + a stem: reads as "brain" at a glance without being literal
  while (nodes.length < n) {
    const p = new THREE.Vector3(Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1);
    if (p.lengthSq() > 1) continue;
    if (Math.random() < 0.45) p.normalize().multiplyScalar(0.82 + Math.random() * 0.18); // cortex shell
    p.multiply(new THREE.Vector3(3.3, 2.1, 2.4));
    p.x += Math.sign(p.x || 1) * 0.25; // hemispheric fissure
    p.y += 0.15 * Math.sin(p.x * 1.7) + 0.1 * Math.cos(p.z * 2.1);
    nodes.push(p);
  }
  const edges: Edge[] = [];
  const adj: number[][] = nodes.map(() => []);
  const seen = new Set<string>();
  const link = (a: number, b: number) => {
    const key = a < b ? `${a}-${b}` : `${b}-${a}`;
    if (a === b || seen.has(key)) return;
    seen.add(key);
    const A = nodes[a], B = nodes[b];
    const mid = A.clone().add(B).multiplyScalar(0.5);
    const dir = B.clone().sub(A);
    const len = dir.length();
    const off = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)
      .cross(dir)
      .normalize()
      .multiplyScalar(len * (0.12 + Math.random() * 0.22));
    const ctrl = mid.add(off);
    const pts = new Float32Array((SEG + 1) * 3);
    for (let s = 0; s <= SEG; s++) {
      const t = s / SEG, u = 1 - t;
      pts[s * 3] = u * u * A.x + 2 * u * t * ctrl.x + t * t * B.x;
      pts[s * 3 + 1] = u * u * A.y + 2 * u * t * ctrl.y + t * t * B.y;
      pts[s * 3 + 2] = u * u * A.z + 2 * u * t * ctrl.z + t * t * B.z;
    }
    const id = edges.length;
    edges.push({ a, b, pts, len });
    adj[a].push(id);
    adj[b].push(id);
  };
  for (let i = 0; i < n; i++) {
    const near = nodes
      .map((p, j) => [p.distanceToSquared(nodes[i]), j] as const)
      .sort((x, y) => x[0] - y[0])
      .slice(1, 5);
    near.forEach(([, j]) => link(i, j));
    if (Math.random() < 0.06) link(i, Math.floor(Math.random() * n)); // long axon
  }
  return { nodes, edges, adj };
}

export class HyperScene {
  state: SceneState = { net: 0, spread: 0, twist: 0, penta: 0, pentaTurn: 0, collapse: 0, hue: 0 };
  target: SceneState = { net: 1, spread: 0, twist: 0, penta: 0, pentaTurn: 0, collapse: 0, hue: 0 };

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private group = new THREE.Group();
  private net = new THREE.Group();

  // neural field
  private graph: ReturnType<typeof buildGraph>;
  private synapses: THREE.LineSegments;
  private somaMat: THREE.ShaderMaterial;
  private somaGlow: Float32Array;
  private somaGeo: THREE.BufferGeometry;
  private impulses: Impulse[] = [];
  private impGeo: THREE.BufferGeometry;
  private impPos: Float32Array;
  private impGlow: Float32Array;
  private impMat: THREE.ShaderMaterial;
  private trail = 5;
  private fireClock = 0;
  private projected = new THREE.Vector3();

  // penteract
  private penta: THREE.LineSegments;
  private pentaDots: THREE.Points;
  private pentaPos: Float32Array;
  private pentaDotPos: Float32Array;

  private dust: THREE.Points;
  private core: THREE.Mesh;
  private mouse = new THREE.Vector2(-10, -10);
  private mouseEase = new THREE.Vector2();
  private mouseMoved = false;
  private raf = 0;
  private last = performance.now();
  private running = true;
  private reduced: boolean;
  private time = 0;

  constructor(private canvas: HTMLCanvasElement, opts: { mobile: boolean; reduced: boolean }) {
    this.reduced = opts.reduced;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.6 : 2));
    this.renderer.setClearColor(0x040408, 1);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    this.camera.position.set(0, 0, 9);
    this.scene.add(this.group);
    this.group.add(this.net);
    const pixel = this.renderer.getPixelRatio();

    // ---- Neural field ----
    this.graph = buildGraph(opts.mobile ? 210 : 380);
    const { nodes, edges } = this.graph;
    const ext = 3.6;

    const lp = new Float32Array(edges.length * SEG * 6);
    const lc = new Float32Array(edges.length * SEG * 6);
    const c = new THREE.Color();
    edges.forEach((e, k) => {
      for (let s = 0; s < SEG; s++) {
        const o = (k * SEG + s) * 6;
        lp.set(e.pts.subarray(s * 3, s * 3 + 6), o);
        for (let v = 0; v < 2; v++) {
          const x = e.pts[(s + v) * 3];
          paletteAt((x + ext) / (2 * ext), c);
          lc.set([c.r, c.g, c.b], o + v * 3);
        }
      }
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("position", new THREE.BufferAttribute(lp, 3));
    lg.setAttribute("color", new THREE.BufferAttribute(lc, 3));
    this.synapses = new THREE.LineSegments(
      lg,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.net.add(this.synapses);

    const dotMat = () =>
      new THREE.ShaderMaterial({
        vertexShader: DOT_VERT,
        fragmentShader: DOT_FRAG,
        uniforms: { uPixel: { value: pixel }, uOpacity: { value: 0 } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });

    const sp = new Float32Array(nodes.length * 3);
    const ss = new Float32Array(nodes.length);
    const sc = new Float32Array(nodes.length * 3);
    this.somaGlow = new Float32Array(nodes.length);
    nodes.forEach((p, i) => {
      sp.set([p.x, p.y, p.z], i * 3);
      ss[i] = 2.6 + Math.min(this.graph.adj[i].length, 6) * 0.7 + Math.random() * 1.5;
      paletteAt((p.x + ext) / (2 * ext), c);
      sc.set([c.r, c.g, c.b], i * 3);
    });
    this.somaGeo = new THREE.BufferGeometry();
    this.somaGeo.setAttribute("position", new THREE.BufferAttribute(sp, 3));
    this.somaGeo.setAttribute("aSize", new THREE.BufferAttribute(ss, 1));
    this.somaGeo.setAttribute("aColor", new THREE.BufferAttribute(sc, 3));
    this.somaGeo.setAttribute("aGlow", new THREE.BufferAttribute(this.somaGlow, 1));
    this.somaMat = dotMat();
    this.net.add(new THREE.Points(this.somaGeo, this.somaMat));

    const M = opts.mobile ? 110 : 240;
    this.impPos = new Float32Array(M * this.trail * 3);
    this.impGlow = new Float32Array(M * this.trail);
    const isz = new Float32Array(M * this.trail);
    const ic = new Float32Array(M * this.trail * 3);
    for (let i = 0; i < M; i++) {
      for (let k = 0; k < this.trail; k++) {
        isz[i * this.trail + k] = 3.6 * (1 - k / this.trail) + 0.5;
        ic.set([0.85, 0.95, 1], (i * this.trail + k) * 3);
      }
      this.impulses.push({ edge: 0, fwd: true, t: 0, speed: 0, alive: false });
    }
    this.impGeo = new THREE.BufferGeometry();
    this.impGeo.setAttribute("position", new THREE.BufferAttribute(this.impPos, 3));
    this.impGeo.setAttribute("aSize", new THREE.BufferAttribute(isz, 1));
    this.impGeo.setAttribute("aColor", new THREE.BufferAttribute(ic, 3));
    this.impGeo.setAttribute("aGlow", new THREE.BufferAttribute(this.impGlow, 1));
    this.impMat = dotMat();
    const impPts = new THREE.Points(this.impGeo, this.impMat);
    impPts.frustumCulled = false;
    this.net.add(impPts);
    for (let i = 0; i < M * 0.7; i++) this.spawn(Math.floor(Math.random() * nodes.length), Math.random());

    // ---- Penteract ----
    this.pentaPos = new Float32Array(PENTA_EDGES.length * 6);
    const colors = new Float32Array(PENTA_EDGES.length * 6);
    PENTA_EDGES.forEach(([, , axis], e) => {
      const cc = new THREE.Color(AXIS_COLORS[axis]);
      colors.set([cc.r, cc.g, cc.b, cc.r, cc.g, cc.b], e * 6);
    });
    const peg = new THREE.BufferGeometry();
    peg.setAttribute("position", new THREE.BufferAttribute(this.pentaPos, 3));
    peg.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    this.penta = new THREE.LineSegments(
      peg,
      new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.penta.frustumCulled = false;
    this.group.add(this.penta);
    this.pentaDotPos = new Float32Array(32 * 3);
    const pdg = new THREE.BufferGeometry();
    pdg.setAttribute("position", new THREE.BufferAttribute(this.pentaDotPos, 3));
    this.pentaDots = new THREE.Points(
      pdg,
      new THREE.PointsMaterial({ size: 0.09, color: 0xffffff, transparent: true, opacity: 0, map: dotTexture(), blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.pentaDots.frustumCulled = false;
    this.group.add(this.pentaDots);

    // ---- Singularity core (0D) ----
    this.core = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: dotTexture(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    this.scene.add(this.core);

    // ---- Dust ----
    const n = opts.mobile ? 600 : 1400;
    const dp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 7 + Math.random() * 30;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      dp.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) - 10], i * 3);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    this.dust = new THREE.Points(
      dg,
      new THREE.PointsMaterial({ size: 0.06, color: 0x9aa4ff, transparent: true, opacity: 0.45, map: dotTexture(), depthWrite: false, blending: THREE.AdditiveBlending })
    );
    this.scene.add(this.dust);

    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    window.addEventListener("pointerdown", this.onTap, { passive: true });
    document.addEventListener("visibilitychange", this.onVis);
    this.loop();
  }

  /** Start an action potential at `node`, along a random synapse. */
  private spawn(node: number, t0 = 0) {
    const imp = this.impulses.find((i) => !i.alive);
    if (!imp) return;
    const out = this.graph.adj[node];
    if (!out.length) return;
    const e = out[Math.floor(Math.random() * out.length)];
    imp.edge = e;
    imp.fwd = this.graph.edges[e].a === node;
    imp.t = t0;
    imp.speed = 0.55 + Math.random() * 0.6;
    imp.alive = true;
  }

  private nearestNodeToPointer() {
    let best = -1, bd = 0.02;
    const { nodes } = this.graph;
    const m = this.net.matrixWorld;
    for (let i = 0; i < nodes.length; i++) {
      this.projected.copy(nodes[i]).applyMatrix4(m).project(this.camera);
      const dx = this.projected.x - this.mouse.x, dy = this.projected.y - this.mouse.y;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = i; }
    }
    return best;
  }

  private onVis = () => {
    this.running = !document.hidden;
    if (this.running) {
      this.last = performance.now();
      this.loop();
    }
  };

  private onPointer = (e: PointerEvent) => {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
    this.mouseMoved = true;
  };

  private onTap = (e: PointerEvent) => {
    this.onPointer(e);
    const i = this.nearestNodeToPointer();
    if (i >= 0) {
      this.somaGlow[i] = 1;
      for (let k = 0; k < 4; k++) this.spawn(i);
    }
  };

  private resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.position.z = w / h < 0.8 ? 14 : 9; // keep the brain framed on portrait screens
    this.camera.updateProjectionMatrix();
  };

  private loop = () => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min((now - this.last) / 1000, 0.05);
    this.last = now;
    const speed = this.reduced ? 0.2 : 1;
    this.time += dt * speed;
    const t = this.time;
    const s = this.state;
    const g = this.target;
    const k = 1 - Math.pow(0.0015, dt);
    (Object.keys(s) as (keyof SceneState)[]).forEach((key) => {
      s[key] += (g[key] - s[key]) * k;
    });
    this.mouseEase.lerp(this.mouse.x > -5 ? this.mouse : new THREE.Vector2(), 1 - Math.pow(0.02, dt));

    // ---- neural field ----
    const vis = s.net;
    this.net.visible = vis > 0.005;
    if (this.net.visible) this.updateNet(dt * speed, vis);
    this.net.scale.setScalar((0.95 + s.spread * 1.7) * (1 - s.collapse * 0.98));
    this.net.rotation.y = t * 0.06 + s.twist * 1.2;
    this.net.rotation.z = Math.sin(t * 0.1) * 0.05;

    // ---- penteract ----
    if (s.penta > 0.005) {
      this.updatePenta(t * 0.25 + s.pentaTurn * 3.0, s.penta, s.collapse);
      this.penta.visible = this.pentaDots.visible = true;
    } else {
      this.penta.visible = this.pentaDots.visible = false;
    }
    (this.penta.material as THREE.LineBasicMaterial).opacity = s.penta;
    (this.pentaDots.material as THREE.PointsMaterial).opacity = s.penta;

    // ---- core ----
    const coreMat = this.core.material as THREE.MeshBasicMaterial;
    coreMat.opacity = s.collapse;
    this.core.scale.setScalar((0.6 + 0.12 * Math.sin(t * 3)) * (0.4 + s.collapse * 1.2));
    this.core.lookAt(this.camera.position);

    this.group.rotation.y = this.mouseEase.x * 0.3;
    this.group.rotation.x = -this.mouseEase.y * 0.2;
    this.dust.rotation.y = t * 0.008 + this.mouseEase.x * 0.05;
    this.dust.position.z = s.spread * 6;
    this.renderer.render(this.scene, this.camera);
  };

  private updateNet(dt: number, vis: number) {
    const { edges } = this.graph;
    (this.synapses.material as THREE.LineBasicMaterial).opacity = 0.42 * vis;
    this.somaMat.uniforms.uOpacity.value = vis;
    this.impMat.uniforms.uOpacity.value = vis;

    // pointer: the soma under the cursor fires every so often
    this.fireClock += dt;
    if (this.mouseMoved && this.fireClock > 0.22) {
      this.fireClock = 0;
      this.mouseMoved = false;
      this.net.updateMatrixWorld();
      const i = this.nearestNodeToPointer();
      if (i >= 0) {
        this.somaGlow[i] = 1;
        this.spawn(i);
        this.spawn(i);
      }
    }
    // spontaneous activity keeps the field alive
    if (Math.random() < dt * 14) this.spawn(Math.floor(Math.random() * this.graph.nodes.length));

    for (let i = 0; i < this.somaGlow.length; i++) this.somaGlow[i] *= Math.pow(0.12, dt);

    const T = this.trail;
    this.impulses.forEach((imp, i) => {
      if (!imp.alive) {
        for (let k = 0; k < T; k++) {
          this.impGlow[i * T + k] = 0;
          this.impPos.set([0, 0, -999], (i * T + k) * 3);
        }
        return;
      }
      const e = edges[imp.edge];
      imp.t += (imp.speed * dt * 2.2) / Math.max(0.6, e.len);
      if (imp.t >= 1) {
        const node = imp.fwd ? e.b : e.a;
        this.somaGlow[node] = Math.min(1, this.somaGlow[node] + 0.85);
        imp.alive = false;
        // cascade: most spikes propagate, some branch
        if (Math.random() < 0.88) this.spawn(node);
        if (Math.random() < 0.18) this.spawn(node);
        return;
      }
      for (let k = 0; k < T; k++) {
        const tt = Math.max(0, imp.t - k * 0.035);
        const u = imp.fwd ? tt : 1 - tt;
        const f = u * SEG;
        const s0 = Math.min(SEG - 1, Math.floor(f));
        const fr = f - s0;
        const p = e.pts;
        const o = (i * T + k) * 3;
        this.impPos[o] = p[s0 * 3] + (p[s0 * 3 + 3] - p[s0 * 3]) * fr;
        this.impPos[o + 1] = p[s0 * 3 + 1] + (p[s0 * 3 + 4] - p[s0 * 3 + 1]) * fr;
        this.impPos[o + 2] = p[s0 * 3 + 2] + (p[s0 * 3 + 5] - p[s0 * 3 + 2]) * fr;
        this.impGlow[i * T + k] = 1 - k / T;
      }
    });
    this.impGeo.attributes.position.needsUpdate = true;
    this.impGeo.attributes.aGlow.needsUpdate = true;
    this.somaGeo.attributes.aGlow.needsUpdate = true;
  }

  private updatePenta(a: number, vis: number, collapse: number) {
    const ang = [a * 0.7, a * 0.45, a * 0.33, a * 0.21, a * 0.6];
    const planes: [number, number][] = [[0, 4], [1, 3], [2, 4], [0, 3], [1, 2]];
    const out: number[][] = PENTA_VERTS.map((v0) => {
      const v = v0.slice();
      planes.forEach(([i, j], n) => {
        const c = Math.cos(ang[n]), sn = Math.sin(ang[n]);
        const vi = v[i], vj = v[j];
        v[i] = vi * c - vj * sn;
        v[j] = vi * sn + vj * c;
      });
      const k5 = 3 / (3.6 - v[4]);
      const x4 = [v[0] * k5, v[1] * k5, v[2] * k5, v[3] * k5];
      const k4 = 3 / (3.8 - x4[3]);
      const scale = 0.85 * (0.6 + 0.4 * vis) * (1 - collapse);
      return [x4[0] * k4 * scale, x4[1] * k4 * scale, x4[2] * k4 * scale];
    });
    PENTA_EDGES.forEach(([i, j], e) => {
      this.pentaPos.set(out[i], e * 6);
      this.pentaPos.set(out[j], e * 6 + 3);
    });
    out.forEach((p, i) => this.pentaDotPos.set(p, i * 3));
    this.penta.geometry.attributes.position.needsUpdate = true;
    this.pentaDots.geometry.attributes.position.needsUpdate = true;
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.running = false;
    window.removeEventListener("resize", this.resize);
    window.removeEventListener("pointermove", this.onPointer);
    window.removeEventListener("pointerdown", this.onTap);
    document.removeEventListener("visibilitychange", this.onVis);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      (m.material as THREE.Material | undefined)?.dispose?.();
    });
    this.renderer.dispose();
  }
}

let _dot: THREE.Texture | null = null;
function dotTexture() {
  if (_dot) return _dot;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,0.55)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  _dot = new THREE.CanvasTexture(c);
  return _dot;
}
