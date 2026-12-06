"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

const LABELS = ["0D · Point", "1D · Line", "2D · Plane", "3D · Volume", "4D · Hypercube"];

// 16 vertices of a tesseract; coordinate d is "unfolded" only once the loader
// passes stage d — so the same object grows point → line → square → cube → 4D.
const V: number[][] = [];
for (let i = 0; i < 16; i++) V.push([0, 1, 2, 3].map((b) => ((i >> b) & 1 ? 1 : -1)));
const E: [number, number, number][] = [];
for (let i = 0; i < 16; i++)
  for (let b = 0; b < 4; b++) {
    const j = i ^ (1 << b);
    if (j > i) E.push([i, j, b]);
  }
const AX = ["#7af0ff", "#b78cff", "#ff7ac8", "#ffd27a"];

type Props = {
  /** 0..1, real asset progress */
  progress: () => number;
  onDone: () => void;
  reduced: boolean;
};

export function Preloader({ progress, onDone, reduced }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const c = canvas.current!;
    const g = c.getContext("2d")!;
    const dpr = Math.min(window.devicePixelRatio, 2);
    const resize = () => {
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    const start = performance.now();
    const minMs = reduced ? 600 : 2600;
    let shown = 0;
    let raf = 0;
    let finished = false;
    let explode = 0;
    const state = { explode: 0 };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const t = (now - start) / 1000;
      const timeCap = Math.min(1, (now - start) / minMs);
      const target = Math.min(progress(), timeCap);
      shown += (target - shown) * 0.08;
      if (target >= 0.999 && shown > 0.995) shown = 1;

      const stage = shown * 4; // 0..4
      if (count.current) count.current.textContent = String(Math.round(shown * 100)).padStart(3, "0");
      if (label.current) label.current.textContent = LABELS[Math.min(4, Math.floor(stage + 0.02))];
      if (bar.current) bar.current.style.transform = `scaleX(${shown})`;

      explode = state.explode;
      const w = c.width, h = c.height;
      g.clearRect(0, 0, w, h);
      const unit = Math.min(w, h) * (0.16 + explode * 1.6);
      const a = t * 0.6, b = t * 0.37, cw = t * 0.5;
      const P = V.map((v) => {
        const k = [0, 1, 2, 3].map((d) => Math.max(0, Math.min(1, stage - d)));
        let [x, y, z, ww] = v.map((q, d) => q * k[d]);
        // 4D rotation XW / YW
        let x1 = x * Math.cos(cw) - ww * Math.sin(cw);
        let w1 = x * Math.sin(cw) + ww * Math.cos(cw);
        x = x1; ww = w1;
        // 3D rotation
        let y1 = y * Math.cos(a) - z * Math.sin(a);
        let z1 = y * Math.sin(a) + z * Math.cos(a);
        y = y1; z = z1;
        x1 = x * Math.cos(b) - z * Math.sin(b);
        z1 = x * Math.sin(b) + z * Math.cos(b);
        x = x1; z = z1;
        const p4 = 2.4 / (3 - ww);
        x *= p4; y *= p4; z *= p4;
        const p3 = 3.4 / (4 - z);
        return [w / 2 + x * p3 * unit, h / 2 + y * p3 * unit, p3];
      });
      g.lineCap = "round";
      E.forEach(([i, j, ax]) => {
        if (stage <= ax) return;
        const grow = Math.min(1, stage - ax);
        g.strokeStyle = AX[ax];
        g.globalAlpha = (0.35 + 0.65 * grow) * (1 - explode);
        g.lineWidth = dpr * (0.8 + P[i][2] * 0.6);
        g.beginPath();
        g.moveTo(P[i][0], P[i][1]);
        g.lineTo(P[j][0], P[j][1]);
        g.stroke();
      });
      g.globalAlpha = 1 - explode;
      P.forEach(([x, y, s]) => {
        g.fillStyle = "#fff";
        g.beginPath();
        g.arc(x, y, dpr * (1.2 + s * 1.1), 0, Math.PI * 2);
        g.fill();
      });
      g.globalAlpha = 1;

      if (shown === 1 && !finished) {
        finished = true;
        exit();
      }
    };
    raf = requestAnimationFrame(draw);

    const exit = () => {
      const tl = gsap.timeline({
        onComplete: () => {
          cancelAnimationFrame(raf);
          onDone();
        },
      });
      tl.to(".pl-meta", { opacity: 0, y: -12, duration: 0.4, stagger: 0.04, ease: "power2.in" })
        .to(state, { explode: 1, duration: 1.0, ease: "expo.in" }, "<0.1")
        .to(".pl-shutter-a", { yPercent: -100, duration: 1.0, ease: "expo.inOut" }, "-=0.45")
        .to(".pl-shutter-b", { yPercent: 100, duration: 1.0, ease: "expo.inOut" }, "<")
        .to(root.current, { autoAlpha: 0, duration: 0.2 }, "-=0.15");
    };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [progress, onDone, reduced]);

  return (
    <div ref={root} className="pl" aria-live="polite" aria-label="Loading">
      <div className="pl-shutter pl-shutter-a" />
      <div className="pl-shutter pl-shutter-b" />
      <canvas ref={canvas} className="pl-canvas" />
      <div className="pl-meta pl-tl">
        <span>Rauf Pashabayli</span>
        <span className="pl-dim">Portfolio · MMXXVI</span>
      </div>
      <div className="pl-meta pl-tr">
        <span className="pl-dim">Unfolding</span>
        <span ref={label}>0D · Point</span>
      </div>
      <div className="pl-meta pl-bl">
        <span className="pl-dim">Live production demos</span>
        <span>Not slide decks</span>
      </div>
      <div className="pl-meta pl-br">
        <span ref={count} className="pl-count">000</span>
      </div>
      <div className="pl-meta pl-bar"><div ref={bar} /></div>
    </div>
  );
}
