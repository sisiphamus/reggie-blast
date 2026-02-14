"use client";

import { useEffect, useState } from "react";

interface ScoreDisplayProps {
  score: number;
  phrasesCompleted: number;
  currentCombo: number;
  bestCombo: number;
  isVisible: boolean;
}

export default function ScoreDisplay({
  score,
  phrasesCompleted,
  currentCombo,
  bestCombo,
  isVisible,
}: ScoreDisplayProps) {
  const [scorePop, setScorePop] = useState(false);

  useEffect(() => {
    if (score > 0) {
      setScorePop(true);
      const timer = setTimeout(() => setScorePop(false), 300);
      return () => clearTimeout(timer);
    }
  }, [score]);

  if (!isVisible) return null;

  return (
    <div className="w-full px-8 py-6 flex items-start justify-between">
      {/* Left: Score + Reggie Bucks */}
      <div className="flex flex-col items-start">
        <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-1">
          Score
        </div>
        <div
          className={`font-mono text-2xl md:text-3xl font-bold text-white ${
            scorePop ? "score-pop" : ""
          }`}
        >
          {score.toLocaleString()}
        </div>
        <div className="font-mono text-xs text-blast mt-1">
          {Math.floor(score / 100)} Reggie Bucks
        </div>
      </div>

      {/* Center: Combo (if active) */}
      {currentCombo >= 5 && (
        <div className="flex flex-col items-center">
          <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-1">
            Combo
          </div>
          <div className="font-display text-xl text-blast">
            {currentCombo}x
          </div>
        </div>
      )}

      {/* Right: Phrases Completed */}
      <div className="flex flex-col items-end">
        <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-1">
          Phrases
        </div>
        <div className="font-mono text-2xl md:text-3xl font-bold text-white">
          {phrasesCompleted}
        </div>
      </div>
    </div>
  );
}
