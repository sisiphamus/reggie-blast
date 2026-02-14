import type { GameResult } from "./history";

export interface ReggieLevel {
  level: number;
  title: string;
  minScore: number;
  color: string;
}

export const LEVELS: ReggieLevel[] = [
  { level: 1, title: "REGGIE CURIOUS", minScore: 0, color: "text-ghost" },
  { level: 2, title: "REGGIE FOLLOWER", minScore: 400, color: "text-ghost" },
  { level: 3, title: "REGGIE ENTHUSIAST", minScore: 1_000, color: "text-muted" },
  { level: 4, title: "REGGIE DEVOTEE", minScore: 2_000, color: "text-muted" },
  { level: 5, title: "BALD HEAD ACOLYTE", minScore: 4_000, color: "text-white" },
  { level: 6, title: "DOME DISCIPLE", minScore: 7_000, color: "text-white" },
  { level: 7, title: "CULT OF REGGIE", minScore: 11_000, color: "text-white" },
  { level: 8, title: "SHRINE KEEPER", minScore: 16_000, color: "text-white" },
  { level: 9, title: "CHROME DOME CRUSADER", minScore: 24_000, color: "text-blast" },
  { level: 10, title: "BALD EAGLE INCARNATE", minScore: 35_000, color: "text-blast" },
  { level: 11, title: "REGGIE'S RIGHT HAND", minScore: 50_000, color: "text-blast" },
  { level: 12, title: "THE SCALP WHISPERER", minScore: 70_000, color: "text-blast" },
  { level: 13, title: "TRANSCENDED BEYOND HAIR", minScore: 100_000, color: "text-blast" },
  { level: 14, title: "ONE WITH THE DOME", minScore: 150_000, color: "text-blast" },
  { level: 15, title: "REGGIE HIMSELF", minScore: 200_000, color: "text-blast" },
];

export function getCumulativeScore(history: GameResult[]): number {
  return history.reduce((sum, game) => sum + game.score, 0);
}

export function getReggieLevel(history: GameResult[]): ReggieLevel {
  const cumulative = getCumulativeScore(history);
  let current = LEVELS[0];
  for (const level of LEVELS) {
    if (cumulative >= level.minScore) {
      current = level;
    }
  }
  return current;
}

export function getNextLevel(history: GameResult[]): ReggieLevel | null {
  const current = getReggieLevel(history);
  const nextIndex = LEVELS.findIndex((l) => l.level === current.level) + 1;
  return nextIndex < LEVELS.length ? LEVELS[nextIndex] : null;
}

export function getLevelProgress(history: GameResult[]): number {
  const cumulative = getCumulativeScore(history);
  const current = getReggieLevel(history);
  const next = getNextLevel(history);
  if (!next) return 100;
  const range = next.minScore - current.minScore;
  const progress = cumulative - current.minScore;
  return Math.min(100, Math.round((progress / range) * 100));
}

export function getTopScores(history: GameResult[], count = 10): GameResult[] {
  return [...history].sort((a, b) => b.score - a.score).slice(0, count);
}

export function getFireTier(level: number): number {
  if (level <= 1) return 1;
  if (level <= 2) return 2;
  if (level <= 3) return 3;
  if (level <= 4) return 4;
  if (level <= 6) return 5;
  if (level <= 8) return 6;
  if (level <= 11) return 7;
  return 8;
}
