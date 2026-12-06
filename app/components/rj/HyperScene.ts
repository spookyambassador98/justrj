import * as THREE from "three";

/**
 * One fixed WebGL stage for the whole homepage.
 *
 *  - Hopf fibration: the 3-sphere sliced into linked circles, rotated in 4D
 *    and stereographically projected. Every fiber is computed on the GPU.
 *  - Penteract: the 5-cube, 32 vertices / 80 edges, rotated through five
 *    planes and perspective-projected 5D → 4D → 3D.
 *  - Dust: depth field so the camera move reads as space.
 *
 * Scroll writes targets into `state`; the render loop eases toward them.
 */

export type SceneState = {
  hopf: number; // visibility 0..1
  spread: number; // 0 = tight sphere, 1 = blown out around the camera
  twist: number; // extra 4D rotation driven by scroll
  penta: number; // penteract visibility
  pentaTurn: number; // scroll-driven 5D rotation
  collapse: number; // 1 = everything folds into one point (0D)
  hue: number; // global palette shift
};

const HOPF_VERT = /* glsl */ `
  attribute vec2 aBase;   // x = eta (0..pi/2), y = phi (0..2pi)
  attribute float aT;     // position along the fiber (0..2pi)
  uniform mat4 uRot;
  uniform float uTime;
  uniform float uScale;
  uniform float uSpread;
  uniform float uCollapse;
  uniform float uBead;
  uniform float uPixel;
  varying float vAlpha;
  varying vec3 vColor;
  uniform float uHue;

  vec3 hsl2rgb(vec3 c) {
    vec3 rgb = clamp(abs(mod(c.x * 6.0 + vec3(0.0, 4.0, 2.0), 6.0) - 3.0) - 1.0, 0.0, 1.0);
    return c.z + c.y * (rgb - 0.5) * (1.0 - abs(2.0 * c.z - 1.0));
  }

  void main() {
    float eta = aBase.x;
    float phi = aBase.y;
    float t = aT + uBead * uTime;
    vec4 p = vec4(cos(eta) * cos(t + phi), cos(eta) * sin(t + phi), sin(eta) * cos(t), sin(eta) * sin(t));
    p = uRot * p;
    float d = max(1.0 - p.w, 0.06);
    vec3 q = p.xyz / d;
    float r = length(q);
    // soft-compress the far tails so the sculpture stays framed
    q *= (1.0 / (1.0 + 0.16 * r)) * (1.0 + uSpread * 2.4);
    q *= uScale * (1.0 - uCollapse);
    vec4 mv = modelViewMatrix * vec4(q, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPixel * (2.2 + 2.0 * sin(t * 3.0 + phi) * 0.5) * (6.0 / -mv.z);
    float hue = fract(phi / 6.2831 * 0.55 + eta * 0.35 + uHue);
    vColor = hsl2rgb(vec3(hue, 0.85, 0.62));
    vAlpha = smoothstep(0.06, 0.5, d) * (1.0 - smoothstep(4.5, 9.0, r));
  }
`;

const HOPF_FRAG = /* glsl */ `
  uniform float uOpacity;
  uniform float uIsPoint;
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    float a = vAlpha * uOpacity;
    if (uIsPoint > 0.5) {
      vec2 c = gl_PointCoord - 0.5;
      float m = smoothstep(0.5, 0.0, length(c));
      a *= m * m;
    }
    gl_FragColor = vec4(vColor * a, a);
  }
`;

function rot4(a: number, b: number, c: number, d: number) {
  // product of rotations in XW, YZ, XY, ZW planes
  const m = new THREE.Matrix4();
  const r = (i: number, j: number, ang: number) => {
    const e = new THREE.Matrix4().identity();
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const el = e.elements; // column-major
    el[i * 4 + i] = ca;
    el[j * 4 + j] = ca;
    el[j * 4 + i] = -sa;
    el[i * 4 + j] = sa;
    return e;
  };
  m.identity()
    .multiply(r(0, 3, a))
    .multiply(r(1, 2, b))
    .multiply(r(0, 1, c))
    .multiply(r(2, 3, d));
  return m;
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

export class HyperScene {
  state: SceneState = { hopf: 0, spread: 0, twist: 0, penta: 0, pentaTurn: 0, collapse: 0, hue: 0 };
  target: SceneState = { hopf: 1, spread: 0, twist: 0, penta: 0, pentaTurn: 0, collapse: 0, hue: 0 };

  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera: THREE.PerspectiveCamera;
  private hopfLines: THREE.LineSegments;
  private hopfPoints: THREE.Points;
  private hopfMatLine: THREE.ShaderMaterial;
  private hopfMatPoint: THREE.ShaderMaterial;
  private penta: THREE.LineSegments;
  private pentaDots: THREE.Points;
  private pentaPos: Float32Array;
  private pentaDotPos: Float32Array;
  private dust: THREE.Points;
  private core: THREE.Mesh;
  private group = new THREE.Group();
  private mouse = new THREE.Vector2();
  private mouseEase = new THREE.Vector2();
  private raf = 0;
  private clock = new THREE.Clock();
  private running = true;
  private reduced: boolean;

  constructor(private canvas: HTMLCanvasElement, opts: { mobile: boolean; reduced: boolean }) {
    this.reduced = opts.reduced;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.mobile ? 1.6 : 2));
    this.renderer.setClearColor(0x040408, 1);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    this.camera.position.set(0, 0, 9);
    this.scene.add(this.group);

    // ---- Hopf fibration ----
    const rings = opts.mobile ? 7 : 11;
    const perRing = opts.mobile ? 12 : 18;
    const segs = opts.mobile ? 110 : 160;
    const base: number[] = [];
    const ts: number[] = [];
    const pBase: number[] = [];
    const pT: number[] = [];
    for (let r = 0; r < rings; r++) {
      const eta = 0.12 + (r / (rings - 1)) * (Math.PI / 2 - 0.24);
      const n = Math.max(6, Math.round(perRing * Math.sin(eta * 2) + 4));
      for (let k = 0; k < n; k++) {
        const phi = (k / n) * Math.PI * 2 + r * 0.37;
        for (let s = 0; s < segs; s++) {
          const t0 = (s / segs) * Math.PI * 2;
          const t1 = ((s + 1) / segs) * Math.PI * 2;
          base.push(eta, phi, eta, phi);
          ts.push(t0, t1);
        }
        for (let b = 0; b < 5; b++) {
          pBase.push(eta, phi);
          pT.push((b / 5) * Math.PI * 2 + k);
        }
      }
    }
    const uniforms = () => ({
      uRot: { value: new THREE.Matrix4() },
      uTime: { value: 0 },
      uScale: { value: 1.25 },
      uSpread: { value: 0 },
      uCollapse: { value: 0 },
      uOpacity: { value: 0 },
      uBead: { value: 0 },
      uIsPoint: { value: 0 },
      uHue: { value: 0 },
      uPixel: { value: this.renderer.getPixelRatio() },
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute("aBase", new THREE.Float32BufferAttribute(base, 2));
    lg.setAttribute("aT", new THREE.Float32BufferAttribute(ts, 1));
    lg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(ts.length * 3), 3));
    lg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    this.hopfMatLine = new THREE.ShaderMaterial({
      vertexShader: HOPF_VERT,
      fragmentShader: HOPF_FRAG,
      uniforms: uniforms(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.hopfLines = new THREE.LineSegments(lg, this.hopfMatLine);
    this.group.add(this.hopfLines);

    const pg = new THREE.BufferGeometry();
    pg.setAttribute("aBase", new THREE.Float32BufferAttribute(pBase, 2));
    pg.setAttribute("aT", new THREE.Float32BufferAttribute(pT, 1));
    pg.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(pT.length * 3), 3));
    pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50);
    this.hopfMatPoint = new THREE.ShaderMaterial({
      vertexShader: HOPF_VERT,
      fragmentShader: HOPF_FRAG,
      uniforms: uniforms(),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.hopfMatPoint.uniforms.uIsPoint.value = 1;
    this.hopfMatPoint.uniforms.uBead.value = 0.35;
    this.hopfPoints = new THREE.Points(pg, this.hopfMatPoint);
    this.group.add(this.hopfPoints);

    // ---- Penteract ----
    this.pentaPos = new Float32Array(PENTA_EDGES.length * 6);
    const colors = new Float32Array(PENTA_EDGES.length * 6);
    PENTA_EDGES.forEach(([, , axis], e) => {
      const c = new THREE.Color(AXIS_COLORS[axis]);
      colors.set([c.r, c.g, c.b, c.r, c.g, c.b], e * 6);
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
      new THREE.PointsMaterial({
        size: 0.09,
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        map: dotTexture(),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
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
    const n = opts.mobile ? 700 : 1600;
    const dp = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const r = 6 + Math.random() * 30;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      dp.set([r * Math.sin(ph) * Math.cos(th), r * Math.sin(ph) * Math.sin(th), r * Math.cos(ph) - 10], i * 3);
    }
    const dg = new THREE.BufferGeometry();
    dg.setAttribute("position", new THREE.BufferAttribute(dp, 3));
    this.dust = new THREE.Points(
      dg,
      new THREE.PointsMaterial({ size: 0.06, color: 0x9aa4ff, transparent: true, opacity: 0.5, map: dotTexture(), depthWrite: false, blending: THREE.AdditiveBlending })
    );
    this.scene.add(this.dust);

    this.resize();
    window.addEventListener("resize", this.resize);
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    document.addEventListener("visibilitychange", this.onVis);
    this.loop();
  }

  private onVis = () => {
    this.running = !document.hidden;
    if (this.running) {
      this.clock.getDelta();
      this.loop();
    }
  };

  private onPointer = (e: PointerEvent) => {
    this.mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  };

  private resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // keep the sculpture framed on portrait screens
    this.camera.position.z = w / h < 0.8 ? 13 : 9;
    this.camera.updateProjectionMatrix();
  };

  private time = 0;

  private loop = () => {
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const speed = this.reduced ? 0.15 : 1;
    this.time += dt * speed;
    const t = this.time;
    const s = this.state;
    const g = this.target;
    const k = 1 - Math.pow(0.0015, dt); // frame-rate independent ease
    (Object.keys(s) as (keyof SceneState)[]).forEach((key) => {
      s[key] += (g[key] - s[key]) * k;
    });

    this.mouseEase.lerp(this.mouse, 1 - Math.pow(0.02, dt));

    // Hopf
    const R = rot4(t * 0.21 + s.twist * 2.2, t * 0.13 + s.twist * 1.1, t * 0.05, 0.6 + s.twist * 0.8);
    for (const m of [this.hopfMatLine, this.hopfMatPoint]) {
      m.uniforms.uRot.value.copy(R);
      m.uniforms.uTime.value = t;
      m.uniforms.uSpread.value = s.spread;
      m.uniforms.uCollapse.value = s.collapse;
      m.uniforms.uHue.value = s.hue + t * 0.01;
    }
    this.hopfMatLine.uniforms.uOpacity.value = s.hopf * 0.85;
    this.hopfMatPoint.uniforms.uOpacity.value = s.hopf;
    this.hopfLines.visible = this.hopfPoints.visible = s.hopf > 0.005;

    // Penteract
    if (s.penta > 0.005) {
      this.updatePenta(t * 0.25 + s.pentaTurn * 3.0, s.penta, s.collapse);
      this.penta.visible = this.pentaDots.visible = true;
    } else {
      this.penta.visible = this.pentaDots.visible = false;
    }
    (this.penta.material as THREE.LineBasicMaterial).opacity = s.penta;
    (this.pentaDots.material as THREE.PointsMaterial).opacity = s.penta;

    // Core singularity
    const coreMat = this.core.material as THREE.MeshBasicMaterial;
    coreMat.opacity = s.collapse;
    const pulse = 0.6 + 0.12 * Math.sin(t * 3);
    this.core.scale.setScalar(pulse * (0.4 + s.collapse * 1.2));
    this.core.lookAt(this.camera.position);

    // Camera parallax
    this.group.rotation.y = this.mouseEase.x * 0.35 + t * 0.03;
    this.group.rotation.x = -this.mouseEase.y * 0.22;
    this.dust.rotation.y = t * 0.008 + this.mouseEase.x * 0.05;
    this.dust.position.z = s.spread * 6;
    this.renderer.render(this.scene, this.camera);
  };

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
      // 5D → 4D → 3D perspective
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
    document.removeEventListener("visibilitychange", this.onVis);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      m.geometry?.dispose?.();
      const mat = m.material as THREE.Material | undefined;
      mat?.dispose?.();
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
