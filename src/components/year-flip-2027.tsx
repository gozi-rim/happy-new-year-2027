"use client";

import React, { useEffect, useRef, useState } from "react";

type Phase = "idle" | "swap" | "done";

export function YearFlip2027() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [capShown, setCapShown] = useState(false);
  const [sparkShown, setSparkShown] = useState(false);
  const [cycleKey, setCycleKey] = useState(0);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) clearTimeout(id);
    timersRef.current = [];
  };

  const runSequence = () => {
    clearTimers();
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setPhase("done");
      setCapShown(true);
      setSparkShown(false);
      return;
    }

    setCycleKey((k) => k + 1);
    setPhase("idle");
    setCapShown(false);
    setSparkShown(false);

    timersRef.current.push(
      setTimeout(() => {
        setPhase("swap");
      }, 420)
    );
    timersRef.current.push(
      setTimeout(() => {
        setSparkShown(true);
      }, 860)
    );
    timersRef.current.push(
      setTimeout(() => {
        setCapShown(true);
      }, 940)
    );
    timersRef.current.push(
      setTimeout(() => {
        setPhase("done");
      }, 1180)
    );
    timersRef.current.push(
      setTimeout(() => {
        setSparkShown(false);
      }, 1260)
    );
  };

  useEffect(() => {
    runSequence();
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <button
      type="button"
      onClick={runSequence}
      aria-label="Replay 2026 to 2027 animation"
      title="Click to replay 2026 to 2027"
      className="group relative inline-flex cursor-pointer items-baseline bg-transparent p-0 pt-6 font-display text-[clamp(3.35rem,13vw,11.5rem)] leading-[0.86] font-semibold tracking-[-0.055em] text-ink-primary select-none tabular-nums focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus-ring md:pt-8"
    >
      <span aria-hidden="true">202</span>
      <span
        key={cycleKey}
        aria-hidden="true"
        className="relative inline-block overflow-visible"
      >
        {/* Invisible in-flow anchor locks exact typographic baseline with 202 */}
        <span className="invisible">7</span>

        {/* Outgoing 6: leans back when bumped, tumbles up and out */}
        {phase !== "done" && (
          <span
            className={`absolute inset-0 inline-block origin-bottom-left text-center ${
              phase === "swap"
                ? "animate-[six-tumble_680ms_cubic-bezier(0.22,1,0.36,1)_both]"
                : ""
            }`}
          >
            6
          </span>
        )}

        {/* Incoming 7: swings in from right, overshoots, snaps to exact baseline */}
        {phase !== "idle" && (
          <span
            className={`absolute inset-0 inline-block origin-bottom text-center ${
              phase === "swap"
                ? "animate-[seven-swing-in_740ms_var(--ease-snappy)_both]"
                : ""
            }`}
          >
            7
          </span>
        )}

        {/* Minimal monochrome 3-line kinetic spark on landing */}
        {sparkShown && (
          <svg
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[0.18em] -left-[0.16em] h-[0.22em] w-[0.22em] animate-[spark-pop_380ms_var(--ease-snappy)_both]"
          >
            <line
              x1="14"
              y1="2"
              x2="14"
              y2="9"
              stroke="var(--text-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="4"
              y1="8"
              x2="9"
              y2="12"
              stroke="var(--text-display-dim)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <line
              x1="2"
              y1="17"
              x2="8"
              y2="16"
              stroke="var(--text-primary)"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
          </svg>
        )}

        {/* Pure gozirim.tech monochrome Christmas cap (high contrast in both themes) */}
        {capShown && (
          <svg
            viewBox="0 0 88 68"
            fill="none"
            aria-hidden="true"
            className="pointer-events-none absolute -top-[0.24em] -right-[0.19em] h-[0.42em] w-[0.56em] origin-bottom-left animate-[cap-bounce_460ms_var(--ease-snappy)_both]"
          >
            {/* Carbon in light mode, warm silver in dark mode */}
            <path
              d="M16 48 C18 28, 36 12, 60 10 C68 9.5, 74 16, 78 26 C69 20, 61 20, 56 26 C52 31, 56 42, 58 48 Z"
              className="fill-[#121212] stroke-[#121212] dark:fill-[#acaba9] dark:stroke-[#121212]"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Subtle fold shade */}
            <path
              d="M36 22 C44 16, 52 14, 58 14"
              className="stroke-[#75706f] dark:stroke-[#eaeaea]"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {/* Crisp white brim with cutout stroke separating from the 7 */}
            <rect
              x="8"
              y="44"
              width="58"
              height="16"
              rx="8"
              className="fill-[#ffffff] stroke-[#121212] dark:fill-[#ffffff] dark:stroke-[#121212]"
              strokeWidth="3"
              strokeLinejoin="round"
            />
            {/* Matching pom-pom */}
            <circle
              cx="77"
              cy="28"
              r="7.5"
              className="fill-[#ffffff] stroke-[#121212] dark:fill-[#ffffff] dark:stroke-[#121212]"
              strokeWidth="3"
            />
          </svg>
        )}
      </span>
    </button>
  );
}
