"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sparkles, Sun } from "lucide-react";
import { useCelebration } from "@/components/celebration-canvas";

export function CornerChrome() {
  const { celebrate, toastCount } = useCelebration();
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const nextDark = !isDark;
    root.classList.add("theme-switching");
    setIsDark(nextDark);
    root.classList.toggle("dark", nextDark);
    void root.offsetHeight;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.classList.remove("theme-switching");
      });
    });
    try {
      localStorage.setItem("gozirim-ny-theme", nextDark ? "dark" : "light");
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
  };

  const glassPillClass =
    "border border-[rgba(18,18,18,0.12)] bg-[rgba(247,247,245,0.48)] shadow-[0_8px_28px_rgba(18,18,18,0.07),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-md backdrop-saturate-150 dark:border-[rgba(255,255,255,0.16)] dark:bg-[rgba(24,24,24,0.46)] dark:shadow-[0_10px_32px_rgba(0,0,0,0.48),inset_0_1px_0_rgba(255,255,255,0.14)]";

  return (
    <>
      {/* Top-left anchor: Brand wordmark */}
      <a
        href="https://gozirim.tech"
        target="_blank"
        rel="noreferrer"
        className={`fixed top-4 left-4 z-40 inline-flex min-h-[44px] items-center rounded-full px-4 font-display text-sm font-semibold tracking-[-0.03em] text-ink-primary transition-colors duration-150 ease-snappy hover:bg-[rgba(239,239,237,0.82)] dark:hover:bg-[rgba(44,44,44,0.75)] md:top-6 md:left-6 ${glassPillClass}`}
        aria-label="Visit gozirim.tech"
      >
        gozirim.tech
      </a>

      {/* Top-right anchor: Desktop section pill + theme toggle */}
      <nav
        aria-label="Primary sections"
        className="fixed top-4 right-4 z-40 flex items-center gap-2 md:top-6 md:right-6"
      >
        <div
          className={`hidden items-center gap-1 rounded-full p-1 md:flex ${glassPillClass}`}
        >
          <a
            href="#letter"
            className="inline-flex min-h-[36px] items-center rounded-full px-3.5 text-sm font-medium text-ink-secondary transition-colors duration-150 ease-snappy hover:bg-[rgba(18,18,18,0.07)] hover:text-ink-primary dark:hover:bg-[rgba(255,255,255,0.1)]"
          >
            Letter
          </a>
          <a
            href="#card-studio"
            className="inline-flex min-h-[36px] items-center rounded-full px-3.5 text-sm font-medium text-ink-secondary transition-colors duration-150 ease-snappy hover:bg-[rgba(18,18,18,0.07)] hover:text-ink-primary dark:hover:bg-[rgba(255,255,255,0.1)]"
          >
            Card Studio
          </a>
          <a
            href="#wish-wall"
            className="inline-flex min-h-[36px] items-center rounded-full px-3.5 text-sm font-medium text-ink-secondary transition-colors duration-150 ease-snappy hover:bg-[rgba(18,18,18,0.07)] hover:text-ink-primary dark:hover:bg-[rgba(255,255,255,0.1)]"
          >
            Wish Wall
          </a>
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label="Toggle color theme"
          className={`inline-flex h-11 w-11 items-center justify-center rounded-full text-ink-primary transition-transform duration-150 ease-snappy hover:bg-[rgba(239,239,237,0.82)] active:scale-[0.98] dark:hover:bg-[rgba(44,44,44,0.75)] ${glassPillClass}`}
        >
          {mounted && isDark ? (
            <Sun className="h-[18px] w-[18px]" strokeWidth={1.75} />
          ) : (
            <Moon className="h-[18px] w-[18px]" strokeWidth={1.75} />
          )}
        </button>
      </nav>

      {/* Bottom-right anchor (desktop): Toast trigger */}
      <div className="fixed right-6 bottom-6 z-30 hidden lg:block">
        <button
          type="button"
          onClick={() => celebrate()}
          className={`group inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 text-sm font-medium text-ink-primary transition-all duration-150 ease-snappy hover:-translate-y-0.5 hover:bg-[rgba(239,239,237,0.7)] active:scale-[0.98] dark:hover:bg-[rgba(44,44,44,0.65)] ${glassPillClass}`}
        >
          <Sparkles
            className="h-4 w-4 transition-transform duration-200 ease-snappy group-hover:rotate-12 group-hover:scale-110"
            strokeWidth={1.75}
          />
          <span>Toast to 2027</span>
          {toastCount > 0 && (
            <span className="rounded-full bg-elevated px-2 py-0.5 text-xs text-ink-secondary tabular-nums">
              {toastCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile floating bottom dock */}
      <nav
        aria-label="Mobile section navigation"
        className={`fixed right-3 bottom-3 left-3 z-40 flex items-center justify-between gap-1 rounded-full p-1.5 md:hidden ${glassPillClass}`}
      >
        <a
          href="#letter"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full px-2 text-xs font-medium text-ink-primary transition-colors duration-150 ease-snappy hover:bg-[rgba(18,18,18,0.07)] dark:hover:bg-[rgba(255,255,255,0.1)]"
        >
          Letter
        </a>
        <a
          href="#card-studio"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full px-2 text-xs font-medium text-ink-primary transition-colors duration-150 ease-snappy hover:bg-[rgba(18,18,18,0.07)] dark:hover:bg-[rgba(255,255,255,0.1)]"
        >
          Cards
        </a>
        <a
          href="#wish-wall"
          className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full px-2 text-xs font-medium text-ink-primary transition-colors duration-150 ease-snappy hover:bg-[rgba(18,18,18,0.07)] dark:hover:bg-[rgba(255,255,255,0.1)]"
        >
          Wishes
        </a>
        <button
          type="button"
          onClick={() => celebrate()}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-xs font-medium text-accent-ink transition-transform duration-150 ease-snappy active:scale-[0.98]"
        >
          <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Toast</span>
        </button>
      </nav>
    </>
  );
}
