"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { PHRASES } from "./phrases";

interface TypingAreaProps {
  onPhraseComplete: (stats: { wpm: number; accuracy: number; time: number }) => void;
  onType: () => void;
  onComboChange: (combo: number) => void;
  onWordComplete?: () => void;
  isActive: boolean;
  capsMode: boolean;
}

interface CharState {
  char: string;
  status: "untyped" | "correct" | "error";
  typedChar: string | null;
  flash: boolean;
}

export default function TypingArea({
  onPhraseComplete,
  onType,
  onComboChange,
  onWordComplete,
  isActive,
  capsMode,
}: TypingAreaProps) {
  const [currentPhrase, setCurrentPhrase] = useState<string>("");
  const [charStates, setCharStates] = useState<CharState[]>([]);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);
  const [combo, setCombo] = useState(0);
  const [caretStyle, setCaretStyle] = useState<React.CSSProperties>({ opacity: 0 });
  const [isIdle, setIsIdle] = useState(false);

  const startTimeRef = useRef<number | null>(null);
  const totalKeystrokesRef = useRef(0);
  const correctKeystrokesRef = useRef(0);
  const lastPhraseRef = useRef<string>("");
  const comboRef = useRef(0);
  const charSpansRef = useRef<(HTMLSpanElement | null)[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Update caret position based on current character position
  const updateCaretPosition = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    // If at end of phrase, position after last char
    const targetIndex = currentPosition < charSpansRef.current.length
      ? currentPosition
      : charSpansRef.current.length - 1;

    const span = charSpansRef.current[targetIndex];
    if (!span) return;

    const containerRect = container.getBoundingClientRect();
    const spanRect = span.getBoundingClientRect();

    const left = currentPosition < charSpansRef.current.length
      ? spanRect.left - containerRect.left
      : spanRect.right - containerRect.left;

    setCaretStyle({
      left: `${left}px`,
      top: `${spanRect.top - containerRect.top}px`,
      height: `${spanRect.height}px`,
      opacity: 1,
    });
  }, [currentPosition]);

  // Update caret whenever position or phrase changes
  useEffect(() => {
    // Small delay to allow DOM to settle after state change
    requestAnimationFrame(updateCaretPosition);
  }, [currentPosition, currentPhrase, updateCaretPosition]);

  // Also update on resize
  useEffect(() => {
    window.addEventListener("resize", updateCaretPosition);
    return () => window.removeEventListener("resize", updateCaretPosition);
  }, [updateCaretPosition]);

  // Idle detection for caret blink
  const resetIdleTimer = useCallback(() => {
    setIsIdle(false);
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => setIsIdle(true), 500);
  }, []);

  // Initialize with a random phrase
  const loadNewPhrase = useCallback(() => {
    let newPhrase: string;
    do {
      newPhrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
    } while (newPhrase === lastPhraseRef.current && PHRASES.length > 1);

    if (!capsMode) {
      newPhrase = newPhrase.toLowerCase();
    }

    lastPhraseRef.current = newPhrase;
    setCurrentPhrase(newPhrase);
    charSpansRef.current = new Array(newPhrase.length).fill(null);
    setCharStates(
      newPhrase.split("").map((char) => ({
        char,
        status: "untyped",
        typedChar: null,
        flash: false,
      }))
    );
    setCurrentPosition(0);
    startTimeRef.current = null;
    totalKeystrokesRef.current = 0;
    correctKeystrokesRef.current = 0;
    // combo intentionally NOT reset — persists between phrases
    setWpm(0);
    setAccuracy(100);
    setIsIdle(true);
  }, [capsMode]);

  // Load initial phrase
  useEffect(() => {
    loadNewPhrase();
  }, [loadNewPhrase]);

  // Calculate WPM
  const calculateWPM = useCallback(() => {
    if (!startTimeRef.current) return 0;
    const timeElapsed = (Date.now() - startTimeRef.current) / 1000 / 60;
    if (timeElapsed === 0) return 0;
    const wordsTyped = correctKeystrokesRef.current / 5;
    return Math.round(wordsTyped / timeElapsed);
  }, []);

  // Calculate accuracy
  const calculateAccuracy = useCallback(() => {
    if (totalKeystrokesRef.current === 0) return 100;
    return Math.round((correctKeystrokesRef.current / totalKeystrokesRef.current) * 100);
  }, []);

  // Handle phrase completion
  const completePhraseAndLoadNext = useCallback(() => {
    const finalWPM = calculateWPM();
    const finalAccuracy = calculateAccuracy();
    const timeElapsed = startTimeRef.current
      ? (Date.now() - startTimeRef.current) / 1000
      : 0;

    onPhraseComplete({
      wpm: finalWPM,
      accuracy: finalAccuracy,
      time: timeElapsed,
    });

    setTimeout(() => {
      loadNewPhrase();
    }, 300);
  }, [calculateWPM, calculateAccuracy, onPhraseComplete, loadNewPhrase]);

  // Keyboard event handler
  useEffect(() => {
    if (!isActive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Tab" || e.key === "Escape") return;

      // Start timer on first keystroke
      if (!startTimeRef.current && e.key !== "Backspace") {
        startTimeRef.current = Date.now();
      }

      resetIdleTimer();

      // Handle backspace
      if (e.key === "Backspace") {
        e.preventDefault();
        if (currentPosition > 0) {
          const newPosition = currentPosition - 1;
          setCurrentPosition(newPosition);
          setCharStates((prev) => {
            const newStates = [...prev];
            newStates[newPosition] = {
              ...newStates[newPosition],
              status: "untyped",
              typedChar: null,
              flash: false,
            };
            return newStates;
          });
          onType();
        }
        return;
      }

      // Only process printable characters
      if (e.key.length !== 1) return;

      // Don't type past end of phrase
      if (currentPosition >= currentPhrase.length) return;

      e.preventDefault();
      onType();

      const expectedChar = currentPhrase[currentPosition];
      const typedChar = e.key;

      totalKeystrokesRef.current++;

      if (typedChar === expectedChar) {
        // Correct character
        correctKeystrokesRef.current++;
        comboRef.current++;

        setCharStates((prev) => {
          const newStates = [...prev];
          newStates[currentPosition] = {
            ...newStates[currentPosition],
            status: "correct",
            typedChar,
            flash: true,
          };
          return newStates;
        });

        // Remove flash after animation
        const pos = currentPosition;
        setTimeout(() => {
          setCharStates((prev) => {
            const newStates = [...prev];
            if (newStates[pos]) {
              newStates[pos] = { ...newStates[pos], flash: false };
            }
            return newStates;
          });
        }, 300);

        const newPosition = currentPosition + 1;
        setCurrentPosition(newPosition);

        setWpm(calculateWPM());
        setAccuracy(calculateAccuracy());
        setCombo(comboRef.current);
        onComboChange(comboRef.current);

        // Notify on word completion (space typed correctly)
        if (expectedChar === " " && onWordComplete) {
          onWordComplete();
        }

        // Check if phrase is complete
        if (newPosition === currentPhrase.length) {
          completePhraseAndLoadNext();
        }
      } else {
        // Incorrect character — advance cursor, show wrong char
        comboRef.current = 0;

        setCharStates((prev) => {
          const newStates = [...prev];
          newStates[currentPosition] = {
            ...newStates[currentPosition],
            status: "error",
            typedChar,
            flash: false,
          };
          return newStates;
        });

        const newPosition = currentPosition + 1;
        setCurrentPosition(newPosition);

        setAccuracy(calculateAccuracy());
        setCombo(0);
        onComboChange(0);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [
    isActive,
    currentPhrase,
    currentPosition,
    onType,
    onComboChange,
    onWordComplete,
    calculateWPM,
    calculateAccuracy,
    completePhraseAndLoadNext,
    resetIdleTimer,
  ]);

  return (
    <div className="w-full max-w-4xl mx-auto px-6">
      {/* Phrase display */}
      <div className="mb-8">
        <div ref={containerRef} className="relative text-2xl md:text-3xl lg:text-4xl font-mono text-center leading-relaxed tracking-wide">
          {/* Smooth caret */}
          <div className={`typing-caret ${isIdle ? "idle" : ""}`} style={caretStyle} />

          {charStates.map((charState, index) => {
            let className = "";

            if (charState.status === "correct") {
              className = "text-white";
            } else if (charState.status === "error") {
              className = "char-error";
            } else {
              className = "text-ghost";
            }

            // Show the typed wrong character or the expected character
            const displayChar = charState.status === "error" && charState.typedChar
              ? charState.typedChar
              : charState.char;

            return (
              <span
                key={index}
                ref={(el) => { charSpansRef.current[index] = el; }}
                className={className}
              >
                {displayChar}
              </span>
            );
          })}
        </div>
      </div>

      {/* Separator line */}
      <div className="w-full h-px bg-ghost mb-6"></div>

      {/* Stats */}
      <div className="flex justify-between items-center font-mono text-sm text-muted">
        <div>{wpm} WPM</div>
        <div>{accuracy}% ACCURACY</div>
      </div>

      {/* Combo display */}
      {combo >= 5 && (
        <div className="mt-4 text-center">
          <div className="text-blast font-display text-xl combo-slide">
            x{combo}
          </div>
        </div>
      )}
    </div>
  );
}
