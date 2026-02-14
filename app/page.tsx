"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import ParticleBackground from "./components/ParticleBackground";
import StartScreen from "./components/StartScreen";
import TypingArea from "./components/TypingArea";
import ScoreDisplay from "./components/ScoreDisplay";
import GameOverScreen from "./components/GameOverScreen";
import { saveResult, getHistory, type GameResult } from "./lib/history";

type GameState = "start" | "playing" | "gameover";

const DEFAULT_DURATION = 30;
const CONFETTI_COLORS = ["#E63946", "#FF6B35", "#FFD700", "#FFFFFF"];

interface FallingReggie {
  id: number;
  x: number;
  rot: number;
  dur: number;
}

interface ConfettiParticle {
  id: number;
  cx: number;
  cy: number;
  cr: number;
  color: string;
  w: number;
  h: number;
  delay: number;
  dur: number;
}

interface ConfettiBurst {
  id: number;
  particles: ConfettiParticle[];
}

function generateConfetti(burstId: number): ConfettiBurst {
  const particles: ConfettiParticle[] = [];
  for (let i = 0; i < 25; i++) {
    const angle = Math.random() * Math.PI * 2;
    const distance = 80 + Math.random() * 280;
    particles.push({
      id: i,
      cx: Math.cos(angle) * distance,
      cy: Math.sin(angle) * distance - 120,
      cr: (Math.random() - 0.5) * 720,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      w: 4 + Math.random() * 5,
      h: 6 + Math.random() * 8,
      delay: Math.random() * 0.15,
      dur: 1.2 + Math.random() * 1,
    });
  }
  return { id: burstId, particles };
}

export default function Home() {
  const [gameState, setGameState] = useState<GameState>("start");
  const [duration, setDuration] = useState(DEFAULT_DURATION);
  const [score, setScore] = useState(0);
  const [phrasesCompleted, setPhrasesCompleted] = useState(0);
  const [currentCombo, setCurrentCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DEFAULT_DURATION);
  const [isShaking, setIsShaking] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [particleIntensity, setParticleIntensity] = useState(0);
  const [capsMode, setCapsMode] = useState(false);
  const [history, setHistory] = useState<GameResult[]>([]);
  const [fallingReggies, setFallingReggies] = useState<FallingReggie[]>([]);
  const [confettiBursts, setConfettiBursts] = useState<ConfettiBurst[]>([]);

  const onTypeRef = useRef<(() => void) | null>(null);
  const wpmAccumulatorRef = useRef<number[]>([]);
  const accuracyAccumulatorRef = useRef<number[]>([]);
  const totalTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const gameStartTimeRef = useRef<number>(0);
  const reggieIdRef = useRef(0);
  const confettiIdRef = useRef(0);

  // Load persisted preferences on mount
  useEffect(() => {
    try {
      const savedCaps = localStorage.getItem("reggie-blast-caps");
      if (savedCaps !== null) setCapsMode(JSON.parse(savedCaps));
    } catch { /* ignore */ }
    setHistory(getHistory());
  }, []);

  const handleCapsChange = useCallback((caps: boolean) => {
    setCapsMode(caps);
    try {
      localStorage.setItem("reggie-blast-caps", JSON.stringify(caps));
    } catch { /* ignore */ }
  }, []);

  const handleStart = useCallback((selectedDuration?: number) => {
    const gameDuration = selectedDuration ?? duration;
    if (selectedDuration) setDuration(selectedDuration);

    setGameState("playing");
    setScore(0);
    setPhrasesCompleted(0);
    setCurrentCombo(0);
    setBestCombo(0);
    setTimeLeft(gameDuration);
    setParticleIntensity(1);
    setFallingReggies([]);
    setConfettiBursts([]);
    wpmAccumulatorRef.current = [];
    accuracyAccumulatorRef.current = [];
    gameStartTimeRef.current = Date.now();

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  }, [duration]);

  // End game when timer hits 0
  useEffect(() => {
    if (gameState === "playing" && timeLeft === 0) {
      totalTimeRef.current = Math.round(
        (Date.now() - gameStartTimeRef.current) / 1000
      );
      setGameState("gameover");
      setParticleIntensity(0);
      if (timerRef.current) clearInterval(timerRef.current);

      // Save result to history
      const avgW =
        wpmAccumulatorRef.current.length > 0
          ? wpmAccumulatorRef.current.reduce((a, b) => a + b, 0) /
            wpmAccumulatorRef.current.length
          : 0;
      const avgA =
        accuracyAccumulatorRef.current.length > 0
          ? accuracyAccumulatorRef.current.reduce((a, b) => a + b, 0) /
            accuracyAccumulatorRef.current.length
          : 0;

      saveResult({
        wpm: Math.round(avgW),
        accuracy: Math.round(avgA),
        score,
        duration,
        phrasesCompleted,
        bestCombo,
        caps: capsMode,
        timestamp: Date.now(),
      });
      setHistory(getHistory());
    }
  }, [timeLeft, gameState, score, duration, phrasesCompleted, bestCombo, capsMode]);

  // Falling Reggie on word complete
  const handleWordComplete = useCallback(() => {
    const id = reggieIdRef.current++;
    const x = 5 + Math.random() * 90;
    const rot = Math.random() > 0.5 ? 180 + Math.random() * 360 : -(180 + Math.random() * 360);
    const dur = 1.4 + Math.random() * 0.8;
    setFallingReggies((prev) => [...prev, { id, x, rot, dur }]);
    setTimeout(() => {
      setFallingReggies((prev) => prev.filter((r) => r.id !== id));
    }, dur * 1000 + 100);
  }, []);

  const handlePhraseComplete = useCallback(
    (stats: { wpm: number; accuracy: number; time: number }) => {
      wpmAccumulatorRef.current.push(stats.wpm);
      accuracyAccumulatorRef.current.push(stats.accuracy);

      const accuracyBonus = Math.round(stats.accuracy * 0.5);
      const speedBonus = Math.round(stats.wpm * 2);
      const phraseScore = 100 + accuracyBonus + speedBonus;

      setScore((prev) => prev + phraseScore);
      setPhrasesCompleted((prev) => prev + 1);

      // Screen shake + flash
      setIsShaking(true);
      setIsFlashing(true);
      setParticleIntensity(3);

      setTimeout(() => {
        setIsShaking(false);
        setParticleIntensity(1);
      }, 500);
      setTimeout(() => setIsFlashing(false), 350);

      // Confetti burst
      const burst = generateConfetti(confettiIdRef.current++);
      setConfettiBursts((prev) => [...prev, burst]);
      setTimeout(() => {
        setConfettiBursts((prev) => prev.filter((b) => b.id !== burst.id));
      }, 2500);
    },
    []
  );

  const handleType = useCallback(() => {
    if (onTypeRef.current) {
      onTypeRef.current();
    }
  }, []);

  const handleComboChange = useCallback((combo: number) => {
    setCurrentCombo(combo);
    setBestCombo((prev) => Math.max(prev, combo));

    if (combo >= 15) {
      setParticleIntensity(2);
    } else {
      setParticleIntensity(1);
    }
  }, []);

  const handleRestart = useCallback(() => {
    handleStart();
  }, [handleStart]);

  // Global Tab to restart
  useEffect(() => {
    const handleTabRestart = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        e.preventDefault();
        if (gameState === "playing") {
          if (timerRef.current) clearInterval(timerRef.current);
          setGameState("start");
          setParticleIntensity(0);
        }
        if (gameState === "gameover") {
          setGameState("start");
          setParticleIntensity(0);
        }
      }
    };

    window.addEventListener("keydown", handleTabRestart);
    return () => window.removeEventListener("keydown", handleTabRestart);
  }, [gameState, handleStart]);

  const avgWpm =
    wpmAccumulatorRef.current.length > 0
      ? wpmAccumulatorRef.current.reduce((a, b) => a + b, 0) /
        wpmAccumulatorRef.current.length
      : 0;

  const avgAccuracy =
    accuracyAccumulatorRef.current.length > 0
      ? accuracyAccumulatorRef.current.reduce((a, b) => a + b, 0) /
        accuracyAccumulatorRef.current.length
      : 0;

  return (
    <div className={`relative ${isShaking ? "screen-shake" : ""}`}>
      <ParticleBackground
        intensity={particleIntensity}
        onTypeRef={onTypeRef}
      />

      {/* Flash overlay */}
      {isFlashing && (
        <div className="fixed inset-0 z-40 bg-blast blast-flash pointer-events-none" />
      )}

      {/* Falling Reggie heads */}
      {fallingReggies.map((r) => (
        <div
          key={r.id}
          className="reggie-falling"
          style={{
            left: `${r.x}%`,
            "--fall-rot": `${r.rot}deg`,
            "--fall-dur": `${r.dur}s`,
          } as React.CSSProperties}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/reggie.jpeg" alt="" />
        </div>
      ))}

      {/* Confetti bursts */}
      {confettiBursts.map((burst) => (
        <div key={burst.id} className="fixed inset-0 pointer-events-none z-50">
          {burst.particles.map((p) => (
            <div
              key={p.id}
              className="confetti-particle"
              style={{
                left: "50%",
                top: "45%",
                width: `${p.w}px`,
                height: `${p.h}px`,
                background: p.color,
                "--cx": `${p.cx}px`,
                "--cy": `${p.cy}px`,
                "--cr": `${p.cr}deg`,
                "--cdelay": `${p.delay}s`,
                "--cd": `${p.dur}s`,
              } as React.CSSProperties}
            />
          ))}
        </div>
      ))}

      <div className={`relative z-10 ${gameState === "gameover" ? "min-h-screen overflow-y-auto" : "min-h-screen flex flex-col"}`}>
        {gameState === "start" && (
          <StartScreen
            onStart={handleStart}
            defaultDuration={duration}
            capsMode={capsMode}
            onCapsChange={handleCapsChange}
            history={history}
          />
        )}

        {gameState === "playing" && (
          <>
            <ScoreDisplay
              score={score}
              phrasesCompleted={phrasesCompleted}
              currentCombo={currentCombo}
              bestCombo={bestCombo}
              isVisible={true}
            />

            {/* Timer */}
            <div className="w-full flex justify-center mt-2 mb-4">
              <div
                className={`font-mono text-lg tabular-nums ${
                  timeLeft <= 10 ? "text-error" : "text-muted"
                }`}
              >
                {Math.floor(timeLeft / 60)}:
                {(timeLeft % 60).toString().padStart(2, "0")}
              </div>
            </div>

            <div className="flex-1 flex items-center justify-center">
              <TypingArea
                onPhraseComplete={handlePhraseComplete}
                onType={handleType}
                onComboChange={handleComboChange}
                onWordComplete={handleWordComplete}
                isActive={gameState === "playing" && timeLeft > 0}
                capsMode={capsMode}
              />
            </div>
          </>
        )}

        {gameState === "gameover" && (
          <GameOverScreen
            totalScore={score}
            phrasesCompleted={phrasesCompleted}
            avgWpm={avgWpm}
            avgAccuracy={avgAccuracy}
            bestCombo={bestCombo}
            totalTime={totalTimeRef.current}
            onRestart={handleRestart}
            history={history}
            onHistoryRefresh={() => setHistory(getHistory())}
          />
        )}
      </div>
    </div>
  );
}
