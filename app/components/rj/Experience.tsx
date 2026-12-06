"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { siteConfig } from "../../site.config";
import { markIntroReady } from "@/lib/motion/ready";
import { Preloader } from "./Preloader";
import { HyperScene, AXIS_COLORS, type SceneState } from "./HyperScene";
import { LIVE, ARCHIVE } from "./data";
import { fontVars } from "./fonts";
import "./rj.css";

gsap.registerPlugin(ScrollTrigger);

const EMAIL = siteConfig.links.email;
const LINKEDIN = siteConfig.links.linkedin;

const AXES = [
  { key: "x", name: "Interface", items: ["Next.js", "React"] },
  { key: "y", name: "Language", items: ["TypeScript"] },
  { key: "z", name: "Data", items: ["PostgreSQL", "Firebase"] },
  { key: "w", name: "Proof", items: ["Playwright"] },
  { key: "v", name: "Leverage", items: ["Cursor", "Claude"] },
];

const MANIFESTO =
  "I architect and ship production web products with Claude and Cursor — live demos, not slide decks. Auth, queues, scoring, realtime, failure paths — validated end to end.";

type Chapter = { id: string; dim: number; label: string; scene: Partial<SceneState> };
const CHAPTERS: Chapter[] = [
  { id: "top", dim: 4, label: "Hopf fibration", scene: { hopf: 1, spread: 0, penta: 0, collapse: 0, hue: 0 } },
  { id: "manifesto", dim: 4, label: "Linked circles", scene: { hopf: 1, spread: 0.18, penta: 0, collapse: 0, hue: 0.08 } },
  { id: "work", dim: 3, label: "Rotating ring", scene: { hopf: 0.32, spread: 1, penta: 0, collapse: 0, hue: 0.18 } },
  { id: "archive", dim: 2, label: "Redacted planes", scene: { hopf: 0.22, spread: 1.35, penta: 0, collapse: 0, hue: 0.42 } },
  { id: "stack", dim: 5, label: "Penteract", scene: { hopf: 0, spread: 0.6, penta: 1, collapse: 0, hue: 0.6 } },
  { id: "contact", dim: 0, label: "Singularity", scene: { hopf: 0.7, spread: 0, penta: 0.4, hue: 0.75 } },
];

function splitChars(text: string, cls = "ch") {
  return text.split("").map((c, i) => (
    <span key={i} className={cls} aria-hidden>
      {c === " " ? " " : c}
    </span>
  ));
}

export function Experience() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<HyperScene | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const progressRef = useRef(0);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(0);
  const [reduced, setReduced] = useState(false);
  const dimNum = useRef<HTMLSpanElement>(null);
  const dimLabel = useRef<HTMLSpanElement>(null);
  const dimState = useRef({ v: 4 });

  const getProgress = useCallback(() => progressRef.current, []);

  // ---- boot: WebGL + asset preload ----------------------------------------
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const mobile = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
    document.documentElement.classList.add("rj-lock");
    window.scrollTo(0, 0);
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";

    const urls = [...LIVE, ...ARCHIVE].map((c) => c.image);
    const total = urls.length + 2;
    let done = 0;
    const tick = () => {
      done++;
      progressRef.current = done / total;
    };
    urls.forEach((u) => {
      const img = new Image();
      img.onload = img.onerror = tick;
      img.src = u;
    });
    document.fonts?.ready.then(tick, tick) ?? tick();

    try {
      sceneRef.current = new HyperScene(glRef.current!, { mobile, reduced: mq.matches });
      sceneRef.current.target.hopf = 1;
    } catch {
      document.documentElement.classList.add("rj-nogl");
    }
    tick();

    // safety: never trap a visitor behind the loader
    const bail = window.setTimeout(() => (progressRef.current = 1), 9000);
    return () => {
      window.clearTimeout(bail);
      sceneRef.current?.dispose();
      sceneRef.current = null;
      document.documentElement.classList.remove("rj-lock");
    };
  }, []);

  const onLoaded = useCallback(() => {
    setLoaded(true);
    markIntroReady();
  }, []);

  // ---- after loader: scroll engine + choreography ---------------------------
  useEffect(() => {
    if (!loaded) return;
    document.documentElement.classList.remove("rj-lock");
    const lenis = new Lenis({ lerp: reduced ? 1 : 0.09, smoothWheel: !reduced });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const scene = sceneRef.current;
    const setScene = (s: Partial<SceneState>) => {
      if (scene) Object.assign(scene.target, s);
    };

    const ctx = gsap.context(() => {
      // Hero entrance
      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .from(".hero .ch", { yPercent: 120, rotateX: -90, opacity: 0, duration: 1.4, stagger: 0.035 })
        .from(".hero .reveal", { y: 30, opacity: 0, duration: 1.2, stagger: 0.08 }, "-=1.0")
        .from(".hud, .dim", { opacity: 0, duration: 1 }, "-=1.0");

      // Global 4D twist follows the whole page
      ScrollTrigger.create({
        start: 0,
        end: "max",
        onUpdate: (self) => setScene({ twist: self.progress * 3 }),
      });

      // Hero parallax out
      gsap.to(".hero-inner", {
        yPercent: -18,
        opacity: 0.0,
        ease: "none",
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
      });

      // Manifesto: words ignite as you read
      gsap.fromTo(
        ".mf-word",
        { opacity: 0.12, filter: "blur(6px)" },
        {
          opacity: 1,
          filter: "blur(0px)",
          stagger: 0.08,
          ease: "none",
          scrollTrigger: { trigger: ".manifesto", start: "top 70%", end: "bottom 60%", scrub: true },
        }
      );

      // ---- Work: 3D ring --------------------------------------------------
      const cards = gsap.utils.toArray<HTMLElement>(".orbit-card");
      const n = cards.length;
      const step = 360 / n;
      const ring = document.querySelector<HTMLElement>(".orbit");
      let last = -1;
      const renderRing = (p: number) => {
        const rot = -p * (n - 1) * step;
        if (ring) ring.style.setProperty("--rot", `${rot}deg`);
        cards.forEach((el, i) => {
          let rel = (((i * step + rot) % 360) + 540) % 360 - 180; // -180..180
          const f = Math.cos((rel * Math.PI) / 180);
          el.style.opacity = Math.abs(rel) > 110 ? "0" : String(Math.max(0.08, (f + 1) / 2) ** 1.6);
          el.style.filter = `brightness(${0.35 + 0.65 * Math.max(0, f)}) saturate(${0.4 + 0.6 * Math.max(0, f)})`;
          el.style.pointerEvents = Math.abs(rel) < step / 2 ? "auto" : "none";
          el.style.visibility = Math.abs(rel) > 110 ? "hidden" : "visible";
        });
        const idx = Math.round(p * (n - 1));
        if (idx !== last) {
          last = idx;
          setActive(idx);
        }
      };
      renderRing(0);
      ScrollTrigger.create({
        trigger: ".work",
        start: "top top",
        end: () => `+=${window.innerHeight * (n - 0.2)}`,
        pin: ".work-pin",
        scrub: 0.6,
        snap: reduced ? undefined : { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.6 }, ease: "power2.inOut", delay: 0.05 },
        onUpdate: (self) => renderRing(self.progress),
      });

      // ---- Archive: card fan --------------------------------------------
      const fan = gsap.utils.toArray<HTMLElement>(".fan-card");
      const mid = (fan.length - 1) / 2;
      const small = window.innerWidth < 820;
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: ".archive",
          start: "top top",
          end: () => `+=${window.innerHeight * 1.6}`,
          pin: ".archive-pin",
          scrub: 0.8,
        },
      });
      fan.forEach((el, i) => {
        const o = i - mid;
        gsap.set(el, { rotate: (i % 2 ? 1 : -1) * (2 + i), y: i * -3, zIndex: i });
        tl.to(
          el,
          {
            rotate: o * (small ? 6 : 7),
            x: `${o * (small ? 7 : 9)}vw`,
            y: `${Math.abs(o) ** 1.8 * (small ? 1 : 0.7)}vw`,
            ease: "power3.inOut",
            duration: 1,
          },
          0
        );
      });
      tl.from(".archive-foot", { opacity: 0, y: 20, duration: 0.4 }, 0.7);

      // ---- Stack: 5D -------------------------------------------------------
      ScrollTrigger.create({
        trigger: ".stack",
        start: "top bottom",
        end: "bottom top",
        scrub: true,
        onUpdate: (self) => setScene({ pentaTurn: self.progress }),
      });
      gsap.from(".axis", {
        opacity: 0,
        x: -30,
        stagger: 0.1,
        duration: 1,
        ease: "expo.out",
        scrollTrigger: { trigger: ".axes", start: "top 80%" },
      });

      // ---- Contact: fold to 0D ---------------------------------------------
      ScrollTrigger.create({
        trigger: ".contact",
        start: "top bottom",
        end: "center center",
        scrub: true,
        onUpdate: (self) => setScene({ collapse: self.progress }),
        onLeaveBack: () => setScene({ collapse: 0 }),
      });
      gsap.from(".contact .ch", {
        yPercent: 110,
        opacity: 0,
        stagger: 0.03,
        duration: 1.2,
        ease: "expo.out",
        scrollTrigger: { trigger: ".contact", start: "top 60%" },
      });

      // Chapter → scene state + dimension meter (created after the pins so
      // their start/end account for pin spacing)
      CHAPTERS.forEach((c, i) => {
        ScrollTrigger.create({
          trigger: `#${c.id}`,
          start: "top 55%",
          end: "bottom 45%",
          onToggle: (self) => {
            if (!self.isActive) return;
            setScene(c.scene);
            gsap.to(dimState.current, {
              v: c.dim,
              duration: 1.1,
              ease: "power3.inOut",
              onUpdate: () => {
                if (dimNum.current) dimNum.current.textContent = dimState.current.v.toFixed(2);
              },
            });
            if (dimLabel.current) dimLabel.current.textContent = c.label;
            document.querySelectorAll(".dim-tick").forEach((el, k) => el.classList.toggle("on", k === i));
          },
        });
      });

      // Generic reveals
      gsap.utils.toArray<HTMLElement>(".up").forEach((el) => {
        gsap.from(el, { y: 40, opacity: 0, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%" } });
      });
    });

    // Magnetic buttons
    const mags = Array.from(document.querySelectorAll<HTMLElement>(".mag"));
    const offs = mags.map((el) => {
      const move = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        gsap.to(el, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.5, ease: "power3.out" });
      };
      const leave = () => gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)" });
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerleave", leave);
      return () => {
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerleave", leave);
      };
    });

    ScrollTrigger.refresh();
    return () => {
      offs.forEach((f) => f());
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [loaded, reduced]);

  // ---- cursor -----------------------------------------------------------------
  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const dot = document.querySelector<HTMLElement>(".cur-dot")!;
    const ring = document.querySelector<HTMLElement>(".cur-ring")!;
    const label = document.querySelector<HTMLElement>(".cur-label")!;
    const xd = gsap.quickTo(dot, "x", { duration: 0.08 });
    const yd = gsap.quickTo(dot, "y", { duration: 0.08 });
    const xr = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" });
    const yr = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" });
    const move = (e: PointerEvent) => {
      xd(e.clientX);
      yd(e.clientY);
      xr(e.clientX);
      yr(e.clientY);
      const t = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor], a, button");
      const txt = t?.dataset.cursor ?? "";
      ring.classList.toggle("big", !!t);
      ring.classList.toggle("has-label", !!txt);
      label.textContent = txt;
    };
    window.addEventListener("pointermove", move);
    document.documentElement.classList.add("rj-cursor");
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.classList.remove("rj-cursor");
    };
  }, []);

  // ---- ring tilt on pointer -------------------------------------------------
  useEffect(() => {
    const stage = document.querySelector<HTMLElement>(".orbit-stage");
    if (!stage) return;
    const move = (e: PointerEvent) => {
      const x = e.clientX / window.innerWidth - 0.5;
      const y = e.clientY / window.innerHeight - 0.5;
      gsap.to(stage, { "--tx": `${-y * 10}deg`, "--ty": `${x * 14}deg`, duration: 1, ease: "power3.out" });
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) lenisRef.current.scrollTo(el, { duration: 1.6 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const cur = LIVE[active];

  return (
    <div className={`rj ${fontVars}`}>
      <canvas ref={glRef} className="gl" aria-hidden />
      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />

      {!loaded && <Preloader progress={getProgress} onDone={onLoaded} reduced={reduced} />}

      <div className="cur-dot" aria-hidden />
      <div className="cur-ring" aria-hidden>
        <span className="cur-label" />
      </div>

      <header className="hud">
        <a href="#top" onClick={go("top")} className="hud-mark" data-cursor="top">
          <span>RJ</span>
          <i />
        </a>
        <nav className="hud-nav" aria-label="Sections">
          <a href="#work" onClick={go("work")}><em>01</em>Work</a>
          <a href="#archive" onClick={go("archive")}><em>02</em>Archive</a>
          <a href="#stack" onClick={go("stack")}><em>03</em>Stack</a>
          <a href="#contact" onClick={go("contact")}><em>04</em>Contact</a>
        </nav>
        <a className="hud-cta mag" href={`mailto:${EMAIL}`} data-cursor="write">
          <span className="pulse" /> Open to work
        </a>
      </header>

      <aside className="dim" aria-hidden>
        <div className="dim-read">
          <span className="dim-k">Dimension</span>
          <span className="dim-v">
            <span ref={dimNum}>4.00</span>
            <b>D</b>
          </span>
          <span ref={dimLabel} className="dim-l">Hopf fibration</span>
        </div>
        <div className="dim-ticks">
          {CHAPTERS.map((c, i) => (
            <span key={c.id} className={`dim-tick${i === 0 ? " on" : ""}`}>
              {c.dim}
            </span>
          ))}
        </div>
      </aside>

      <main>
        {/* ---------- HERO ---------- */}
        <section id="top" className="hero">
          <div className="hero-inner">
            <p className="kicker reveal">
              <span>AI-native product engineer</span>
              <span className="sep" />
              <span>Full-stack builder</span>
            </p>
            <h1 className="hero-title" aria-label="Rauf Pashabayli">
              <span className="line">{splitChars("Rauf")}</span>
              <span className="line line-2">
                <em className="serif">{splitChars("Pasha")}</em>
                {splitChars("bayli")}
              </span>
            </h1>
            <div className="hero-foot">
              <p className="hero-sub reveal">
                Live production demos, not slide decks. 0→1 web products shipped with Claude &amp; Cursor —
                auth, queues, scoring, realtime, validated end to end.
              </p>
              <div className="hero-ctas reveal">
                <a href="#work" onClick={go("work")} className="btn btn-solid mag" data-cursor="dive">
                  See live work
                </a>
                <a href={`mailto:${EMAIL}`} className="btn btn-ghost mag" data-cursor="write">
                  {EMAIL}
                </a>
              </div>
            </div>
          </div>
          <div className="hero-meta reveal">
            <span>Fig. 01 — S³ fibred into linked circles, rotated in 4D, projected to your screen</span>
            <span className="scroll-cue">
              Scroll to unfold <i />
            </span>
          </div>
        </section>

        {/* ---------- MANIFESTO ---------- */}
        <section id="manifesto" className="manifesto">
          <p className="label up">00 — Method</p>
          <p className="mf-text">
            {MANIFESTO.split(" ").map((w, i) => (
              <span key={i} className="mf-word">
                {w}{" "}
              </span>
            ))}
          </p>
          <div className="mf-stats up">
            <div><b>05</b><span>systems live in production</span></div>
            <div><b>07</b><span>more under NDA</span></div>
            <div><b>&lt;24h</b><span>reply time</span></div>
          </div>
        </section>

        {/* ---------- WORK ---------- */}
        <section id="work" className="work">
          <div className="work-pin">
            <div className="work-head">
              <p className="label">01 — Live current</p>
              <h2 className="h2">
                Five systems, <em className="serif">running</em> right now
              </h2>
            </div>
            <div className="orbit-stage">
              <div className="orbit" style={{ ["--n" as string]: LIVE.length }}>
                {LIVE.map((c, i) => (
                  <a
                    key={c.id}
                    className="orbit-card"
                    style={{ ["--i" as string]: i }}
                    href={c.link}
                    target="_blank"
                    rel="noreferrer"
                    data-cursor="open live"
                    aria-label={`${c.title} — open live demo`}
                  >
                    <img src={c.image} alt={`${c.title} screenshot`} loading="eager" draggable={false} />
                    <span className="rc-glare" />
                    <span className="rc-chrome">
                      <i /><i /><i />
                      <em>{c.link.replace(/^https?:\/\//, "")}</em>
                    </span>
                    <span className="rc-index">{c.index}</span>
                  </a>
                ))}
              </div>
            </div>
            <div className="work-info" key={cur.id}>
              <div className="wi-top">
                <span className="wi-n">
                  {cur.index}<i>/{String(LIVE.length).padStart(2, "0")}</i>
                </span>
                <span className="wi-accent">{cur.accent} · {cur.year}</span>
              </div>
              <h3 className="wi-title">{cur.title}</h3>
              <p className="wi-hook">{cur.hook}</p>
              <dl className="wi-pbr">
                <div><dt>Problem</dt><dd>{cur.problem}</dd></div>
                <div><dt>Build</dt><dd>{cur.build}</dd></div>
              </dl>
              <ul className="wi-tech">
                {cur.tech.map((t) => <li key={t}>{t}</li>)}
              </ul>
              <div className="wi-links">
                <a href={cur.link} target="_blank" rel="noreferrer" className="btn btn-solid btn-sm mag" data-cursor="go">
                  Open live ↗
                </a>
                <a href={`/projects#${cur.id}`} className="btn btn-ghost btn-sm" data-cursor="read">
                  Case study
                </a>
              </div>
            </div>
            <div className="work-progress">
              {LIVE.map((c, i) => (
                <span key={c.id} className={i === active ? "on" : ""} />
              ))}
            </div>
          </div>
        </section>

        {/* ---------- ARCHIVE ---------- */}
        <section id="archive" className="archive">
          <div className="archive-pin">
            <div className="archive-head">
              <p className="label">02 — Redacted archive</p>
              <h2 className="h2">
                Seven more, <em className="serif">under NDA</em>
              </h2>
            </div>
            <div className="fan">
              {ARCHIVE.map((c) => (
                <a
                  key={c.id}
                  className="fan-card"
                  href={`mailto:${EMAIL}?subject=${encodeURIComponent(`NDA walkthrough — ${c.title}`)}`}
                  data-cursor="request"
                  aria-label={`${c.title} — request an NDA walkthrough`}
                >
                  <span className="fc-img">
                    <img src={c.image} alt="" loading="eager" draggable={false} />
                  </span>
                  <span className="fc-bars"><i /><i /><i /></span>
                  <span className="fc-body">
                    <span className="fc-tag">Under NDA · {c.year}</span>
                    <span className="fc-title">{c.title}</span>
                    <span className="fc-accent">{c.accent}</span>
                  </span>
                  <span className="fc-stamp">Classified</span>
                </a>
              ))}
            </div>
            <div className="archive-foot">
              <p>Walkthroughs on request — real captures, real stack, no invented metrics.</p>
              <div className="row">
                <a className="btn btn-solid btn-sm mag" href={`mailto:${EMAIL}?subject=${encodeURIComponent("NDA walkthrough request")}`} data-cursor="write">
                  Request access
                </a>
                <a className="btn btn-ghost btn-sm" href="/projects" data-cursor="browse">
                  All case studies →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ---------- STACK ---------- */}
        <section id="stack" className="stack">
          <div className="stack-grid">
            <div className="stack-copy">
              <p className="label up">03 — Fifth dimension</p>
              <h2 className="h2 up">
                Five axes. <em className="serif">One</em> shape.
              </h2>
              <p className="stack-sub up">
                A penteract has 32 vertices and 80 edges. Every edge here runs along one axis of how I ship — turn
                any of them off and the shape collapses.
              </p>
            </div>
            <ol className="axes">
              {AXES.map((a, i) => (
                <li key={a.key} className="axis" style={{ ["--c" as string]: AXIS_COLORS[i] }}>
                  <span className="ax-k">{a.key}</span>
                  <span className="ax-n">{a.name}</span>
                  <span className="ax-items">{a.items.join(" · ")}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- CONTACT ---------- */}
        <section id="contact" className="contact">
          <p className="label up">04 — Singularity</p>
          <h2 className="contact-title" aria-label="Let's build the next one">
            <span className="line">{splitChars("Let's build")}</span>
            <span className="line"><em className="serif">{splitChars("the next one")}</em></span>
          </h2>
          <a href={`mailto:${EMAIL}`} className="contact-mail mag" data-cursor="write">
            {EMAIL}
          </a>
          <div className="contact-meta up">
            <div><span>Status</span><b>{siteConfig.hire.status.en}</b></div>
            <div><span>Format</span><b>{siteConfig.hire.availability.en}</b></div>
            <div><span>Focus</span><b>AI-native product · Full-stack</b></div>
            <div><span>Reply</span><b>{siteConfig.hire.reply.en}</b></div>
          </div>
          <div className="contact-links up">
            <a href={LINKEDIN} target="_blank" rel="noreferrer" data-cursor="connect">LinkedIn ↗</a>
            <a href="/resume.pdf" target="_blank" rel="noreferrer" data-cursor="read">Résumé ↗</a>
            <a href="/projects" data-cursor="browse">Case studies →</a>
          </div>
          <footer className="foot">
            <span>© {new Date().getFullYear()} {siteConfig.name} · {siteConfig.monogram}</span>
            <span>Built with Claude &amp; Cursor · WebGL, 0D → 5D</span>
            <a href="#top" onClick={go("top")}>Back to 4D ↑</a>
          </footer>
        </section>
      </main>
    </div>
  );
}
