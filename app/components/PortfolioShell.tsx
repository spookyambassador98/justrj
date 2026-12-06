"use client";

import { useCallback, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence } from "framer-motion";
import { SignalLockIntro } from "./motion/SignalLockIntro";
import { InstrumentCursor } from "./motion/InstrumentCursor";
import { SmoothScroll } from "./motion/SmoothScroll";
import { LiquidCurtain } from "./motion/LiquidCurtain";
import { ScrollProgress } from "./motion/ScrollProgress";
import { RecruiterModeProvider } from "./RecruiterMode";
import { HireStrip } from "./ui/HireStrip";
import { SilentTracker } from "./SilentTracker";
import { useLang } from "./LanguageProvider";
import { markIntroReady, isIntroReady } from "@/lib/motion/ready";

type Phase = "intro" | "app";

function ShellInner({ children }: { children: React.ReactNode }) {
  // Arriving from the homepage (which has its own preloader) skips the intro.
  const [phase, setPhase] = useState<Phase>(() => (isIntroReady() ? "app" : "intro"));
  const { lang } = useLang();

  const onIntroDone = useCallback(() => {
    markIntroReady();
    setPhase("app");
  }, []);

  return (
    <>
      <SmoothScroll />
      {phase === "app" && <InstrumentCursor />}
      <LiquidCurtain />
      <ScrollProgress />
      <div className="site-grain" aria-hidden />

      <div
        aria-hidden={phase === "intro"}
        style={{
          pointerEvents: phase === "intro" ? "none" : "auto",
        }}
      >
        {children}
      </div>

      <AnimatePresence mode="wait">
        {phase === "intro" && (
          <SignalLockIntro key="intro" onDone={onIntroDone} />
        )}
      </AnimatePresence>

      {phase === "app" && <HireStrip lang={lang} />}
      <SilentTracker />
    </>
  );
}

export function PortfolioShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // The homepage runs its own experience (preloader, WebGL stage, scroll engine).
  if (pathname === "/") {
    return (
      <RecruiterModeProvider>
        {children}
        <SilentTracker />
      </RecruiterModeProvider>
    );
  }
  return (
    <RecruiterModeProvider>
      <ShellInner>{children}</ShellInner>
    </RecruiterModeProvider>
  );
}
