"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import WpmHistogram from "./WpmHistogram";
import type { GameResult } from "../lib/history";
import { doubleAllScores } from "../lib/history";
import {
  getReggieLevel,
  getNextLevel,
  getLevelProgress,
  getCumulativeScore,
  getTopScores,
  getFireTier,
} from "../lib/levels";
import {
  STORE_ITEMS,
  getPurchases,
  purchaseItem,
  getSpentBucks,
} from "../lib/store";

interface GameOverScreenProps {
  totalScore: number;
  phrasesCompleted: number;
  avgWpm: number;
  avgAccuracy: number;
  bestCombo: number;
  totalTime: number;
  onRestart: () => void;
  history: GameResult[];
  onHistoryRefresh: () => void;
}

function getMotivationalMessage(avgWpm: number, avgAccuracy: number): string {
  if (avgAccuracy >= 98 && avgWpm >= 80) {
    return "Reggie just shed a single tear of pride.";
  }
  if (avgAccuracy >= 95 && avgWpm >= 60) {
    return "The bald eagle soars. You ARE the legend.";
  }
  if (avgWpm >= 80) {
    return "Fingers of fury. Reggie approves.";
  }
  if (avgAccuracy >= 95) {
    return "Surgical precision. Reggie respects the craft.";
  }
  if (avgWpm >= 60 && avgAccuracy >= 80) {
    return "Solid run. Reggie nods silently.";
  }
  if (avgWpm >= 40) {
    return "Getting warmer. Reggie believes in you.";
  }
  if (avgAccuracy >= 80) {
    return "Slow and steady. Reggie admires the patience.";
  }
  return "Every legend starts somewhere. Reggie started bald.";
}

export default function GameOverScreen({
  totalScore,
  phrasesCompleted,
  avgWpm,
  avgAccuracy,
  bestCombo,
  totalTime,
  onRestart,
  history,
  onHistoryRefresh,
}: GameOverScreenProps) {
  const [purchases, setPurchases] = useState<string[]>([]);
  const [justBought, setJustBought] = useState<string | null>(null);

  useEffect(() => {
    setPurchases(getPurchases());
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") return;
      if (e.key === "Enter") {
        onRestart();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onRestart]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const message = getMotivationalMessage(avgWpm, avgAccuracy);
  const level = getReggieLevel(history);
  const nextLevel = getNextLevel(history);
  const progress = getLevelProgress(history);
  const cumulative = getCumulativeScore(history);
  const topScores = getTopScores(history);
  const fireTier = getFireTier(level.level);
  const overdrive = fireTier >= 8;

  const totalBucks = Math.floor(cumulative / 100);
  const spentBucks = getSpentBucks();
  const availableBucks = totalBucks - spentBucks;

  // Check if the current game is in the top scores list
  const currentGame = history.length > 0 ? history[history.length - 1] : null;

  const handleBuy = (itemId: string) => {
    const item = STORE_ITEMS.find((i) => i.id === itemId);
    if (!item) return;
    // Read latest state from localStorage to prevent race conditions
    const currentPurchases = getPurchases();
    if (currentPurchases.includes(itemId)) return;
    const currentSpent = getSpentBucks();
    const currentAvailable = totalBucks - currentSpent;
    if (currentAvailable < item.cost) return;
    purchaseItem(itemId);
    setPurchases(getPurchases());
    setJustBought(itemId);
    setTimeout(() => setJustBought(null), 2000);
  };

  const handleDoublePoints = () => {
    doubleAllScores();
    onHistoryRefresh();
  };

  return (
    <div className="min-h-screen w-full flex flex-col items-center px-6 sm:px-8 py-10 sm:py-12 overflow-y-auto">
      {/* Title */}
      <div className="text-center mb-8 sm:mb-12 game-over-reveal">
        <h1 className="font-display text-7xl sm:text-8xl md:text-9xl leading-none text-white">
          GAME
        </h1>
        <h1 className="font-display text-7xl sm:text-8xl md:text-9xl leading-none text-blast">
          OVER
        </h1>
      </div>

      {/* Level + Reggie Image */}
      <div className="flex flex-col items-center mb-8 sm:mb-12 stat-reveal fade-in-delay-1">
        <div className="relative inline-flex items-center justify-center mb-10">
          {/* Ambient backdrop glow */}
          {fireTier >= 5 && (
            <div
              className={`absolute rounded-full reggie-ambient reggie-ambient-${fireTier}`}
              style={{ inset: fireTier >= 7 ? "-60px" : "-40px" }}
            />
          )}

          {/* Spinning fire rings */}
          {fireTier >= 4 && (
            <div
              className={`absolute rounded-full reggie-ring reggie-ring-1${overdrive ? " overdrive" : ""}`}
              style={{ inset: "-6px" }}
            />
          )}
          {fireTier >= 5 && (
            <div
              className={`absolute rounded-full reggie-ring reggie-ring-2${overdrive ? " overdrive" : ""}`}
              style={{ inset: "-14px" }}
            />
          )}
          {fireTier >= 6 && (
            <div
              className={`absolute rounded-full reggie-ring reggie-ring-3${overdrive ? " overdrive" : ""}`}
              style={{ inset: "-22px" }}
            />
          )}
          {fireTier >= 7 && (
            <div
              className={`absolute rounded-full reggie-ring reggie-ring-4${overdrive ? " overdrive" : ""}`}
              style={{ inset: "-30px" }}
            />
          )}

          {/* Ember particles */}
          {fireTier >= 6 && (
            <>
              <span className="reggie-ember reggie-ember-1" />
              <span className="reggie-ember reggie-ember-2" />
              <span className="reggie-ember reggie-ember-3" />
              <span className="reggie-ember reggie-ember-4" />
            </>
          )}
          {fireTier >= 7 && (
            <>
              <span className="reggie-ember reggie-ember-5" />
              <span className="reggie-ember reggie-ember-6" />
            </>
          )}
          {fireTier >= 8 && (
            <>
              <span className="reggie-ember reggie-ember-7" />
              <span className="reggie-ember reggie-ember-8" />
            </>
          )}

          {/* Shake wrapper */}
          <div className={fireTier >= 8 ? "reggie-shake-wild" : fireTier >= 7 ? "reggie-shake-mild" : ""}>
            {/* Image container with glow */}
            <div
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-blast reggie-fire-${fireTier}`}
            >
              <Image
                src="/reggie.jpeg"
                alt="Reggie DesRoches"
                width={96}
                height={96}
                className={`w-full h-full object-cover${fireTier >= 8 ? " reggie-spin" : ""}`}
              />
            </div>
          </div>
        </div>
        <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-1">
          Level {level.level}
        </div>
        <div className={`font-display text-xl sm:text-2xl ${level.color} mb-1`}>
          {level.title}
        </div>
        <div className="font-mono text-xs text-ghost mb-3">
          {cumulative.toLocaleString()} lifetime points
        </div>
        {/* Progress bar */}
        <div className="w-48 sm:w-56">
          <div className="h-1.5 rounded-full bg-surface overflow-hidden">
            <div
              className="h-full rounded-full bg-blast transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
          {nextLevel ? (
            <div className="font-mono text-[10px] text-ghost mt-1 text-center">
              {progress}% to {nextLevel.title}
            </div>
          ) : (
            <div className="font-mono text-[10px] text-blast mt-1 text-center">
              MAX LEVEL
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="w-full max-w-4xl grid grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8 md:gap-12 mb-10 sm:mb-16">
        {/* Total Score + Reggie Bucks - Full width on mobile, spans 2 cols */}
        <div className="col-span-2 md:col-span-3 flex flex-col items-center stat-reveal fade-in-delay-1">
          <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-2">
            Total Score
          </div>
          <div className="font-mono text-4xl md:text-5xl font-bold text-white">
            {totalScore.toLocaleString()}
          </div>
          <div className="font-mono text-sm text-blast mt-1">
            {Math.floor(totalScore / 100)} Reggie Bucks earned
          </div>
        </div>

        {/* Phrases Completed */}
        <div className="flex flex-col items-center stat-reveal fade-in-delay-2">
          <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-2">
            Phrases
          </div>
          <div className="font-mono text-2xl font-bold text-white">
            {phrasesCompleted}
          </div>
        </div>

        {/* Average WPM */}
        <div className="flex flex-col items-center stat-reveal fade-in-delay-2">
          <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-2">
            Avg WPM
          </div>
          <div className="font-mono text-2xl font-bold text-white">
            {Math.round(avgWpm)}
          </div>
        </div>

        {/* Average Accuracy */}
        <div className="flex flex-col items-center stat-reveal fade-in-delay-3">
          <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-2">
            Accuracy
          </div>
          <div className="font-mono text-2xl font-bold text-white">
            {avgAccuracy.toFixed(1)}%
          </div>
        </div>

        {/* Best Combo */}
        <div className="flex flex-col items-center stat-reveal fade-in-delay-3">
          <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-2">
            Best Combo
          </div>
          <div className="font-mono text-2xl font-bold text-white">
            {bestCombo}x
          </div>
        </div>

        {/* Total Time */}
        <div className="flex flex-col items-center stat-reveal fade-in-delay-4">
          <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-2">
            Time
          </div>
          <div className="font-mono text-2xl font-bold text-white">
            {formatTime(totalTime)}
          </div>
        </div>
      </div>

      {/* WPM Histogram */}
      <div className="w-full max-w-4xl mb-8 sm:mb-12 stat-reveal fade-in-delay-5">
        <WpmHistogram
          history={history.slice(0, -1)}
          currentWpm={Math.round(avgWpm)}
        />
      </div>

      {/* Personal Best */}
      {(() => {
        const pastBest = history.slice(0, -1).reduce((max, g) => Math.max(max, g.wpm), 0);
        const currentWpm = Math.round(avgWpm);
        if (currentWpm > pastBest && history.length > 1) {
          return (
            <div className="font-mono text-sm text-blast mb-4 stat-reveal fade-in-delay-5 tracking-wider uppercase">
              New Personal Best!
            </div>
          );
        }
        return null;
      })()}

      {/* Leaderboard + Reggie Store side by side */}
      <div className="w-full max-w-5xl flex flex-col md:flex-row gap-6 md:gap-10 mb-8 sm:mb-10 stat-reveal fade-in-delay-5">
        {/* Leaderboard (Top 10) */}
        {topScores.length > 1 && (
          <div className="flex-1 min-w-0">
            <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-3 text-center">
              Top 10 Scores
            </div>
            <div className="space-y-1">
              {topScores.map((game, i) => {
                const isCurrent =
                  currentGame &&
                  game.timestamp === currentGame.timestamp &&
                  game.score === currentGame.score;
                return (
                  <div
                    key={`${game.timestamp}-${i}`}
                    className={`flex items-center font-mono text-xs px-3 py-1.5 rounded ${
                      isCurrent
                        ? "bg-blast/10 text-blast"
                        : "text-muted"
                    }`}
                  >
                    <span className="w-6 text-ghost">{i + 1}.</span>
                    <span className="flex-1 font-bold">
                      {game.score.toLocaleString()}
                    </span>
                    <span className="w-16 text-right">{game.wpm} wpm</span>
                    <span className="w-14 text-right">{game.accuracy}%</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Reggie Store */}
        <div className="flex-1 min-w-0">
          <div className="text-center mb-4">
            <div className="text-xs uppercase tracking-[0.2em] text-ghost mb-1">
              Reggie Store
            </div>
            <div className="font-mono text-sm text-blast">
              {availableBucks.toLocaleString()} Reggie Bucks available
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {STORE_ITEMS.map((item) => {
              const owned = purchases.includes(item.id);
              const canAfford = availableBucks >= item.cost;
              const wasJustBought = justBought === item.id;

              return (
                <div
                  key={item.id}
                  className={`relative border rounded px-4 py-3 transition-colors ${
                    owned
                      ? "border-blast/30 bg-blast/5"
                      : "border-surface hover:border-ghost"
                  }`}
                >
                  <div className="font-mono text-xs font-bold text-white mb-0.5">
                    {item.name}
                  </div>
                  <div className="font-mono text-[10px] text-muted mb-2 leading-relaxed">
                    {wasJustBought ? (
                      <span className="text-blast">{item.flavor}</span>
                    ) : (
                      item.description
                    )}
                  </div>
                  {owned ? (
                    <div className="font-mono text-[10px] uppercase tracking-wider text-blast">
                      Owned
                    </div>
                  ) : (
                    <button
                      onClick={() => handleBuy(item.id)}
                      disabled={!canAfford}
                      className={`font-mono text-[10px] uppercase tracking-wider px-3 py-1 rounded border transition-colors cursor-pointer ${
                        canAfford
                          ? "border-blast text-blast hover:bg-blast hover:text-white"
                          : "border-surface text-ghost cursor-not-allowed"
                      }`}
                    >
                      {item.cost} Reggie Bucks
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Motivational Message */}
      <div className="font-body text-sm text-muted mb-8 fade-in-delay-5 text-center italic">
        {message}
      </div>

      {/* Restart Controls */}
      <div className="flex flex-col items-center gap-4 fade-in-delay-5">
        <button
          onClick={onRestart}
          className="font-mono text-sm tracking-[0.2em] uppercase px-8 py-3 border border-blast text-blast rounded hover:bg-blast hover:text-white transition-colors duration-200 cursor-pointer"
        >
          Play Again
        </button>
        <div className="font-mono text-xs tracking-[0.2em] text-ghost prompt-pulse">
          ENTER TO RESTART &middot; TAB FOR MENU
        </div>
      </div>

      {/* Dev Tools */}
      <div className="mt-12 mb-4 border-t border-surface pt-6">
        <div className="font-mono text-[10px] uppercase tracking-wider text-ghost mb-3 text-center">
          Dev Tools
        </div>
        <button
          onClick={handleDoublePoints}
          className="font-mono text-[10px] uppercase tracking-wider px-4 py-2 rounded border border-ghost text-ghost hover:border-blast hover:text-blast transition-colors cursor-pointer"
        >
          2x Lifetime Points
        </button>
      </div>
    </div>
  );
}
