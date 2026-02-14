"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import type { GameResult } from "../lib/history";
import { getReggieLevel, getFireTier } from "../lib/levels";

interface StartScreenProps {
  onStart: (duration: number) => void;
  defaultDuration: number;
  capsMode: boolean;
  onCapsChange: (caps: boolean) => void;
  history: GameResult[];
}

const DURATION_OPTIONS = [15, 30, 60];

export default function StartScreen({ onStart, defaultDuration, capsMode, onCapsChange, history }: StartScreenProps) {
  const [selectedDuration, setSelectedDuration] = useState(defaultDuration);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab") return;
      onStart(selectedDuration);
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onStart, selectedDuration]);

  const level = getReggieLevel(history);
  const fireTier = getFireTier(level.level);
  const overdrive = fireTier >= 8;

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-void">
      <div className="flex flex-col items-center gap-8">
        {/* Title Block */}
        <div className="flex flex-col items-center leading-none">
          <h1 className="title-slam font-display text-7xl uppercase text-white sm:text-8xl md:text-9xl">
            REGGIE
          </h1>
          <h1 className="title-slam font-display text-7xl uppercase text-blast sm:text-8xl md:text-9xl">
            BLAST
          </h1>
        </div>

        {/* Reggie Portrait + Level */}
        <div className="subtitle-reveal flex flex-col items-center">
          <div className="relative inline-flex items-center justify-center mb-12">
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

          <div className="text-xs uppercase tracking-[0.2em] text-ghost mt-2">
            Level {level.level}
          </div>
          <div className={`font-display text-lg sm:text-xl ${level.color} mt-1`}>
            {level.title}
          </div>
        </div>

        {/* Tagline */}
        <p className="subtitle-reveal font-body text-lg text-muted">
          Type the legend. Become the legend.
        </p>

        {/* Time Selector */}
        <div className="subtitle-reveal flex items-center gap-6 font-mono text-sm">
          {DURATION_OPTIONS.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDuration(d)}
              className={`px-4 py-2 rounded transition-colors ${
                selectedDuration === d
                  ? "text-blast bg-blast-glow"
                  : "text-ghost hover:text-muted"
              }`}
            >
              {d}s
            </button>
          ))}
        </div>

        {/* Caps Toggle */}
        <div className="subtitle-reveal flex items-center gap-4 font-mono text-sm">
          <button
            onClick={() => onCapsChange(false)}
            className={`px-4 py-2 rounded transition-colors ${
              !capsMode
                ? "text-blast bg-blast-glow"
                : "text-ghost hover:text-muted"
            }`}
          >
            no caps
          </button>
          <button
            onClick={() => onCapsChange(true)}
            className={`px-4 py-2 rounded transition-colors ${
              capsMode
                ? "text-blast bg-blast-glow"
                : "text-ghost hover:text-muted"
            }`}
          >
            caps
          </button>
        </div>

        {/* Prompt */}
        <p className="prompt-pulse font-mono text-sm uppercase tracking-[0.3em] text-ghost">
          PRESS ANY KEY TO BEGIN
        </p>
      </div>
    </div>
  );
}
