import { Instrument_Serif, JetBrains_Mono, Unbounded } from "next/font/google";

export const display = Unbounded({ subsets: ["latin"], weight: "variable", variable: "--rj-display", display: "swap" });
export const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--rj-serif", display: "swap" });
export const mono = JetBrains_Mono({ subsets: ["latin"], weight: "variable", variable: "--rj-mono", display: "swap" });

export const fontVars = `${display.variable} ${serif.variable} ${mono.variable}`;
