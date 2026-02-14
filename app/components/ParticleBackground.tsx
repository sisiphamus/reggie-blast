"use client";

import { useEffect, useRef } from "react";

interface ParticleBackgroundProps {
  intensity?: number;
  onTypeRef?: React.MutableRefObject<(() => void) | null>;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  color: string;
  isBlue: boolean;
}

export default function ParticleBackground({
  intensity = 1,
  onTypeRef,
}: ParticleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>(0);
  const dimensionsRef = useRef({ width: 0, height: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const updateDimensions = () => {
      dimensionsRef.current = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      canvas.width = dimensionsRef.current.width;
      canvas.height = dimensionsRef.current.height;
    };

    const createParticle = (isBlue: boolean): Particle => {
      const baseSpeed = 0.1 + intensity * 0.05;
      const angle = Math.random() * Math.PI * 2;
      const speed = baseSpeed * (0.5 + Math.random() * 0.5);
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;

      return {
        x: Math.random() * dimensionsRef.current.width,
        y: Math.random() * dimensionsRef.current.height,
        vx,
        vy,
        baseVx: vx,
        baseVy: vy,
        radius: 1 + Math.random() * 2,
        color: isBlue ? "rgba(230, 57, 70, 0.2)" : getRandomGray(),
        isBlue,
      };
    };

    const getRandomGray = (): string => {
      const brightness = Math.floor(34 + Math.random() * 34);
      const hex = brightness.toString(16).padStart(2, "0");
      return `#${hex}${hex}${hex}`;
    };

    const initParticles = () => {
      const blueCount = Math.floor(5 + intensity * 5);
      const grayCount = 60 - blueCount;

      particlesRef.current = [
        ...Array.from({ length: blueCount }, () => createParticle(true)),
        ...Array.from({ length: grayCount }, () => createParticle(false)),
      ];
    };

    const triggerBurst = () => {
      const centerX = dimensionsRef.current.width / 2;
      const centerY = dimensionsRef.current.height / 2;
      const burstRadius = 200;

      particlesRef.current.forEach((particle) => {
        const dx = particle.x - centerX;
        const dy = particle.y - centerY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < burstRadius) {
          const angle = Math.atan2(dy, dx);
          const burstStrength = (1 - distance / burstRadius) * 3;
          particle.vx += Math.cos(angle) * burstStrength;
          particle.vy += Math.sin(angle) * burstStrength;
        }
      });
    };

    const animate = () => {
      ctx.clearRect(0, 0, dimensionsRef.current.width, dimensionsRef.current.height);

      particlesRef.current.forEach((particle) => {
        particle.vx += (particle.baseVx - particle.vx) * 0.02;
        particle.vy += (particle.baseVy - particle.vy) * 0.02;

        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0) particle.x = dimensionsRef.current.width;
        if (particle.x > dimensionsRef.current.width) particle.x = 0;
        if (particle.y < 0) particle.y = dimensionsRef.current.height;
        if (particle.y > dimensionsRef.current.height) particle.y = 0;

        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();
      });

      animationFrameRef.current = requestAnimationFrame(animate);
    };

    updateDimensions();
    initParticles();
    animate();

    if (onTypeRef) {
      onTypeRef.current = triggerBurst;
    }

    const handleResize = () => {
      updateDimensions();
      initParticles();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (onTypeRef) {
        onTypeRef.current = null;
      }
    };
  }, [intensity, onTypeRef]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none"
      style={{ background: "var(--color-void)" }}
    />
  );
}
