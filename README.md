# Reggie Blast

A typing speed game where every keystroke celebrates the absolute legend that is Reggie.

Built as a fun tribute, this game tests how fast and accurately you can type phrases within a timed session. But unlike boring typing tests, this one rewards you with confetti explosions, falling "Reggie" animations, and escalating visual chaos as your combo streak grows.

## Gameplay

- **Timed typing challenges** (default 30 seconds, configurable)
- **Phrase-by-phrase typing** with per-character correct/error tracking and a moving caret
- **Combo system** rewarding consecutive correct keystrokes with escalating visual effects
- **WPM and accuracy tracking** accumulated across phrases
- **Game history** persisted to localStorage so you can track improvement over time
- **Caps mode toggle** for extra challenge

## The Vibes

This is not a minimal typing test. When you complete a phrase:
- 25 confetti particles burst with random angles, distances, rotation, and delays
- "Reggie" text falls from the sky
- Screen shake and flash effects fire
- Particle intensity scales with your combo streak

The visual personality is over-the-top on purpose. Archivo Black + Space Grotesk + Space Mono fonts in a red/orange/gold color scheme.

## Screens

- **Start screen** with game setup
- **Playing state** with live WPM, accuracy, combo, and timer
- **Game over** with full stats breakdown

## Tech

Next.js, TypeScript, React, CSS animations, localStorage for persistence
