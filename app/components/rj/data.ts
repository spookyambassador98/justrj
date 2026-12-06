import { projectsData, mobileShot, type Project } from "../../projects/data";
import { FEATURED_IDS } from "../production/featured";

export type Card = {
  id: string;
  index: string;
  title: string;
  accent: string;
  hook: string;
  year: string;
  tech: string[];
  link: string;
  problem: string;
  build: string;
  result: string;
  image: string;
  imageFull: string;
};

function toCard(p: Project, i: number): Card {
  const full = typeof p.image === "string" ? p.image : p.image.en;
  return {
    id: p.id,
    index: String(i + 1).padStart(2, "0"),
    title: p.title.en,
    accent: p.accent.en,
    hook: p.hook.en,
    year: p.year,
    tech: p.tech,
    link: p.link,
    problem: p.problem.en,
    build: p.build.en,
    result: p.result.en,
    image: mobileShot(full) ?? full,
    imageFull: full,
  };
}

const byId = new Map(projectsData.map((p) => [p.id, p]));

export const LIVE: Card[] = FEATURED_IDS.map((id, i) => toCard(byId.get(id)!, i));

export const ARCHIVE: Card[] = projectsData
  .filter((p) => !(FEATURED_IDS as readonly string[]).includes(p.id))
  .map((p, i) => toCard(p, i));
