"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Sparkles } from "lucide-react";

interface CelebrationContextValue {
  celebrate: (message?: string) => void;
  toastCount: number;
}

const RANDOM_TOAST_WISHES = [
  "Cheers to a steady, well-built 2027",
  "May your builds pass on the first push",
  "Here is to calm mornings and sharp ideas",
  "Wishing you steady health and open doors",
  "Less noise, deeper craft, better rest",
  "May 2027 bring work you are proud to sign",
  "To unhurried weekends and good company",
  "Clean deploys, clear minds, kind people",
  "May every bold idea find its footing",
  "Wishing your home peace and quiet joy",
  "Here is to finishing what actually matters",
  "Steady energy, honest work, bright days",
  "May your curiosity stay sharp all year",
  "Good health, good friends, great coffee",
];

const CelebrationContext = createContext<CelebrationContextValue | null>(null);

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  spin: number;
  tilt: number;
  tiltSpeed: number;
  phase: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: "ribbon" | "sheet" | "diamond" | "star";
}

export function useCelebration() {
  const ctx = useContext(CelebrationContext);
  if (!ctx) {
    throw new Error("useCelebration must be used within CelebrationProvider");
  }
  return ctx;
}

function spawnCannonBurst(
  list: Particle[],
  originX: number,
  originY: number,
  baseAngle: number,
  spreadAngle: number,
  count: number,
  speedMin: number,
  speedMax: number,
  palette: string[]
) {
  const shapes: Particle["shape"][] = ["ribbon", "sheet", "diamond", "star"];
  for (let i = 0; i < count; i++) {
    const angle = baseAngle + (Math.random() - 0.5) * spreadAngle;
    const speed = speedMin + Math.random() * (speedMax - speedMin);
    list.push({
      x: originX + (Math.random() - 0.5) * 44,
      y: originY + (Math.random() - 0.5) * 28,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: 8 + Math.random() * 10,
      h: 6 + Math.random() * 16,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.24,
      tilt: Math.random() * Math.PI * 2,
      tiltSpeed: 0.08 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      color: palette[Math.floor(Math.random() * palette.length)],
      alpha: 0.98,
      life: 0,
      maxLife: 130 + Math.random() * 80,
      shape: shapes[i % shapes.length],
    });
  }
}

export function CelebrationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);
  const waveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastWishIndexRef = useRef<number>(-1);
  const [toastCount, setToastCount] = useState(0);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusKey, setStatusKey] = useState(0);
  const statusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showStatus = useCallback((text: string) => {
    setStatusMessage(text);
    setStatusKey((k) => k + 1);
    if (statusTimerRef.current) {
      clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = setTimeout(() => {
      setStatusMessage(null);
    }, 3600);
  }, []);

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const currentCanvas = canvasRef.current;
      if (!currentCanvas) return;
      const context = currentCanvas.getContext("2d");
      if (!context) return;

      const w = window.innerWidth;
      const h = window.innerHeight;
      context.clearRect(0, 0, w, h);

      const next: Particle[] = [];
      for (const p of particlesRef.current) {
        p.life += 1;
        p.vy += 0.17;
        p.vx *= 0.986;
        p.vy *= 0.992;
        p.x += p.vx + Math.sin(p.life * 0.08 + p.phase) * 0.9;
        p.y += p.vy;
        p.angle += p.spin;
        p.tilt += p.tiltSpeed;

        const lifeRatio = p.life / p.maxLife;
        const fade = lifeRatio > 0.72 ? 1 - (lifeRatio - 0.72) / 0.28 : 1;
        p.alpha = Math.max(0, fade * 0.98);

        if (p.life < p.maxLife && p.y < h + 60) {
          context.save();
          context.translate(p.x, p.y);
          context.rotate(p.angle);
          const flutter = 0.25 + Math.abs(Math.cos(p.tilt)) * 0.75;
          context.scale(1, flutter);
          context.globalAlpha = p.alpha;
          context.fillStyle = p.color;

          if (p.shape === "sheet") {
            context.fillRect(-p.w / 2, -p.w / 2, p.w, p.w * 0.85);
          } else if (p.shape === "diamond") {
            const r = p.w * 0.65;
            context.beginPath();
            context.moveTo(0, -r);
            context.lineTo(r * 0.72, 0);
            context.lineTo(0, r);
            context.lineTo(-r * 0.72, 0);
            context.closePath();
            context.fill();
          } else if (p.shape === "star") {
            const r = p.w * 0.68;
            const inner = r * 0.34;
            context.beginPath();
            context.moveTo(0, -r);
            context.lineTo(inner, -inner);
            context.lineTo(r, 0);
            context.lineTo(inner, inner);
            context.lineTo(0, r);
            context.lineTo(-inner, inner);
            context.lineTo(-r, 0);
            context.lineTo(-inner, -inner);
            context.closePath();
            context.fill();
          } else {
            context.fillRect(-p.w * 0.42, -p.h / 2, p.w * 0.84, p.h);
          }

          context.restore();
          next.push(p);
        }
      }

      particlesRef.current = next;
      if (next.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        context.clearRect(0, 0, w, h);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  const celebrate = useCallback(
    (message?: string) => {
      let toastText = message;
      if (!toastText) {
        let nextIdx = Math.floor(Math.random() * RANDOM_TOAST_WISHES.length);
        if (RANDOM_TOAST_WISHES.length > 1 && nextIdx === lastWishIndexRef.current) {
          nextIdx = (nextIdx + 1) % RANDOM_TOAST_WISHES.length;
        }
        lastWishIndexRef.current = nextIdx;
        toastText = RANDOM_TOAST_WISHES[nextIdx];
      }

      setToastCount((prev) => prev + 1);
      showStatus(toastText);

      if (typeof window === "undefined") return;
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = window.innerWidth;
      const height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const isDark = document.documentElement.classList.contains("dark");
      const palette = isDark
        ? ["#ffffff", "#eaeaea", "#acaba9", "#6fa88a", "#75706f"]
        : ["#121212", "#2c2c2c", "#75706f", "#acaba9", "#2e5a44"];

      // Wave 1: Left cannon + Right cannon + Center fountain (~180 particles)
      spawnCannonBurst(
        particlesRef.current,
        width * 0.08,
        height * 0.88,
        -Math.PI * 0.32,
        Math.PI * 0.34,
        58,
        12,
        22,
        palette
      );
      spawnCannonBurst(
        particlesRef.current,
        width * 0.92,
        height * 0.88,
        -Math.PI * 0.68,
        Math.PI * 0.34,
        58,
        12,
        22,
        palette
      );
      spawnCannonBurst(
        particlesRef.current,
        width * 0.5,
        height * 0.42,
        -Math.PI * 0.5,
        Math.PI * 1.15,
        64,
        8,
        18,
        palette
      );

      startLoop();

      // Wave 2: Secondary volley after 220ms (~90 particles)
      if (waveTimerRef.current) clearTimeout(waveTimerRef.current);
      waveTimerRef.current = setTimeout(() => {
        spawnCannonBurst(
          particlesRef.current,
          width * 0.25,
          height * 0.62,
          -Math.PI * 0.42,
          Math.PI * 0.55,
          45,
          10,
          19,
          palette
        );
        spawnCannonBurst(
          particlesRef.current,
          width * 0.75,
          height * 0.62,
          -Math.PI * 0.58,
          Math.PI * 0.55,
          45,
          10,
          19,
          palette
        );
        startLoop();
      }, 220);
    },
    [showStatus, startLoop]
  );

  useEffect(() => {
    return () => {
      stopLoop();
      if (statusTimerRef.current) clearTimeout(statusTimerRef.current);
      if (waveTimerRef.current) clearTimeout(waveTimerRef.current);
    };
  }, [stopLoop]);

  return (
    <CelebrationContext.Provider value={{ celebrate, toastCount }}>
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 h-full w-full"
      />
      {statusMessage && (
        <div
          key={statusKey}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 z-50 inline-flex items-center gap-2 rounded-full border border-border-strong bg-accent px-5 py-2.5 text-sm font-medium whitespace-nowrap text-accent-ink ring-1 ring-border-subtle shadow-[var(--shadow-subtle)] animate-[toast-in_220ms_var(--ease-snappy)_both] md:bottom-6"
        >
          <Sparkles className="h-4 w-4 shrink-0" strokeWidth={1.9} />
          <span>{statusMessage}</span>
        </div>
      )}
    </CelebrationContext.Provider>
  );
}
