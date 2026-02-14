export interface GameResult {
  wpm: number;
  accuracy: number;
  score: number;
  duration: number;
  phrasesCompleted: number;
  bestCombo: number;
  caps: boolean;
  timestamp: number;
}

const STORAGE_KEY = "reggie-blast-history";
const MAX_ENTRIES = 100;

export function saveResult(result: GameResult): void {
  const history = getHistory();
  history.push(result);
  if (history.length > MAX_ENTRIES) {
    history.splice(0, history.length - MAX_ENTRIES);
  }
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch {
    // localStorage full or unavailable — silently fail
  }
}

export function getHistory(): GameResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as GameResult[];
  } catch {
    return [];
  }
}

export function clearHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // silently fail
  }
}

export function doubleAllScores(): void {
  const history = getHistory();
  const doubled = history.map((g) => ({ ...g, score: g.score * 2 }));
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(doubled));
  } catch { /* ignore */ }
}
