"use client";

import type { GameResult } from "../lib/history";

interface WpmHistogramProps {
  history: GameResult[];
  currentWpm: number;
}

const BAR_HEIGHT = 72;
const MIN_BAR_PX = 3;

export default function WpmHistogram({ history, currentWpm }: WpmHistogramProps) {
  const pastGames = history.slice(-9);
  const allWpms = [...pastGames.map((g) => g.wpm), currentWpm];
  const maxWpm = Math.max(...allWpms, 1);

  const barPx = (wpm: number) =>
    Math.max(Math.round((wpm / maxWpm) * BAR_HEIGHT), MIN_BAR_PX);

  return (
    <div className="w-full max-w-xs sm:max-w-sm mx-auto">
      {/* Max WPM label */}
      <div className="font-mono text-[10px] text-ghost mb-1 text-right tabular-nums">
        {Math.round(maxWpm)} wpm
      </div>

      {/* Bars — each bar is a direct flex child so items-end works */}
      <div
        className="flex items-end gap-1 sm:gap-1.5"
        style={{ height: `${BAR_HEIGHT}px` }}
      >
        {pastGames.map((game, i) => (
          <div
            key={i}
            className="flex-1 min-w-0 rounded-sm bg-ghost"
            style={{ height: `${barPx(game.wpm)}px` }}
          />
        ))}
        <div
          className="flex-1 min-w-0 rounded-sm bg-blast"
          style={{ height: `${barPx(currentWpm)}px` }}
        />
      </div>

      {/* WPM labels — separate row keeps layout clean */}
      <div className="flex gap-1 sm:gap-1.5 mt-1.5">
        {pastGames.map((game, i) => (
          <div
            key={i}
            className="flex-1 min-w-0 text-center font-mono text-[9px] sm:text-[10px] text-ghost tabular-nums leading-none truncate"
          >
            {Math.round(game.wpm)}
          </div>
        ))}
        <div className="flex-1 min-w-0 text-center font-mono text-[9px] sm:text-[10px] text-blast font-bold tabular-nums leading-none">
          {Math.round(currentWpm)}
        </div>
      </div>

      {/* Axis label */}
      <div className="mt-3 text-center">
        <span className="font-mono text-[10px] text-ghost tracking-widest uppercase">
          Recent Games
        </span>
      </div>
    </div>
  );
}
