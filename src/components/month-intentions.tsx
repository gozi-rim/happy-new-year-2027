"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Reveal } from "@/components/reveal";

interface MonthNote {
  num: string;
  short: string;
  full: string;
  theme: string;
  note: string;
  practice: string;
}

const MONTH_NOTES: MonthNote[] = [
  {
    num: "01",
    short: "Jan",
    full: "January",
    theme: "Clear the workbench",
    note: "Close lingering tabs, archive half-built branches, and pick two priorities that genuinely matter this quarter.",
    practice: "Write one honest page about what stays and what stops.",
  },
  {
    num: "02",
    short: "Feb",
    full: "February",
    theme: "Build steady foundations",
    note: "Strengthen the quiet habits: consistent sleep, legible design tokens, clean commits, and unhurried mornings.",
    practice: "Refactor one fragile workflow before adding anything new.",
  },
  {
    num: "03",
    short: "Mar",
    full: "March",
    theme: "Ship something small",
    note: "Momentum favors finished work over oversized plans. Release a crisp tool, essay, or hardware prototype into the open.",
    practice: "Share your work before it feels entirely safe.",
  },
  {
    num: "04",
    short: "Apr",
    full: "April",
    theme: "Read widely, copy rarely",
    note: "Study architecture, print books, and industrial objects outside the usual timeline to sharpen your eye.",
    practice: "Save ten real-world references that solve a problem cleanly.",
  },
  {
    num: "05",
    short: "May",
    full: "May",
    theme: "Listen closer",
    note: "Ask better questions in meetings and user interviews. Most costly mistakes start as skipped assumptions.",
    practice: "Watch someone actually use what you built without explaining it.",
  },
  {
    num: "06",
    short: "Jun",
    full: "June",
    theme: "Half-year check",
    note: "Measure energy alongside output. Keep the collaborations that sharpen you and gracefully step back from noise.",
    practice: "Take a full screen-free weekend to reset your pace.",
  },
  {
    num: "07",
    short: "Jul",
    full: "July",
    theme: "Learn the layer below",
    note: "Dip into electronics, browser internals, or SQL indexing. Understanding fundamentals turns guesswork into calm craft.",
    practice: "Build one tiny weekend experiment from first principles.",
  },
  {
    num: "08",
    short: "Aug",
    full: "August",
    theme: "Tighten the copy",
    note: "Clear writing is clear thinking. Cut filler from interfaces, emails, documentation, and promises.",
    practice: "Rewrite one confusing screen in half the words.",
  },
  {
    num: "09",
    short: "Sep",
    full: "September",
    theme: "Invest in people",
    note: "Reply to the old message, mentor someone starting out, and celebrate friends when they land hard milestones.",
    practice: "Send three unprompted notes of gratitude.",
  },
  {
    num: "10",
    short: "Oct",
    full: "October",
    theme: "Polish the edges",
    note: "Keyboard focus rings, loading states, mobile tap targets, and error messages are where real respect shows up.",
    practice: "Fix five small rough edges nobody asked you to notice.",
  },
  {
    num: "11",
    short: "Nov",
    full: "November",
    theme: "Protect what works",
    note: "Resist the urge to rebuild everything right before year-end. Document your systems and bank the wins.",
    practice: "Write down what worked well so next year starts ahead.",
  },
  {
    num: "12",
    short: "Dec",
    full: "December",
    theme: "Rest without guilt",
    note: "Step back from the keyboard, gather with family, enjoy good food, and arrive at 2028 genuinely rested.",
    practice: "Close the laptop early and toast the year you lived.",
  },
];

export function MonthIntentions() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const active = MONTH_NOTES[selectedIndex];

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let next = index;
    if (event.key === "ArrowRight") next = (index + 1) % MONTH_NOTES.length;
    else if (event.key === "ArrowLeft")
      next = (index - 1 + MONTH_NOTES.length) % MONTH_NOTES.length;
    else if (event.key === "ArrowDown") next = (index + 3) % MONTH_NOTES.length;
    else if (event.key === "ArrowUp")
      next = (index - 3 + MONTH_NOTES.length) % MONTH_NOTES.length;
    else return;

    event.preventDefault();
    setSelectedIndex(next);
  };

  return (
    <section
      id="letter"
      className="mx-auto w-full max-w-6xl border-t border-border-subtle px-5 py-16 sm:px-8 md:py-24"
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left column: Editorial portrait + personal letter */}
        <Reveal className="flex flex-col gap-6 lg:col-span-5">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-3xl">
            A note for the year ahead
          </h2>

          <div className="group overflow-hidden rounded-lg border border-border-subtle bg-elevated">
            <Image
              src="/images/studio-letter-detail.jpg"
              alt="Matte black aluminum fountain pen resting diagonally on an open linen notebook beside a dark ceramic espresso cup on pale stone"
              width={1200}
              height={1600}
              sizes="(max-width: 1024px) 100vw, 440px"
              className="aspect-[3/4] w-full object-cover object-center transition-transform duration-700 ease-snappy group-hover:scale-[1.02]"
            />
          </div>

          <div className="space-y-4 text-base leading-relaxed text-ink-secondary">
            <p>
              Another year opens quietly on a blank page. Before the calendar
              fills up with deadlines and launches, thank you for being part of
              my orbit in 2026, whether we worked together on a product, traded
              ideas online, or checked in over a call.
            </p>
            <p>
              For 2027, my wish is simple: good health for you and your people,
              patience for the craft you are building, and the wisdom to enjoy
              ordinary days while chasing ambitious ones.
            </p>
            <p className="pt-1 font-display text-sm font-semibold tracking-[-0.015em] text-ink-primary">
              Blessed Onyenaucheya (Gozirim)
            </p>
          </div>
        </Reveal>

        {/* Right column: Interactive 12-Month Craft Calendar */}
        <Reveal
          delayMs={100}
          className="flex flex-col justify-between gap-8 lg:col-span-7 lg:pt-12"
        >
          <div className="space-y-2">
            <p className="text-xs font-medium tracking-[0.06em] text-ink-muted uppercase tabular-nums">
              2027 Monthly Index
            </p>
            <p className="max-w-[54ch] text-base text-ink-secondary">
              Twelve small anchors for a calmer, more deliberate year. Pick any
              month to read its note.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="2027 monthly intentions"
            className="grid grid-cols-3 gap-2.5 sm:grid-cols-4"
          >
            {MONTH_NOTES.map((item, index) => {
              const isSelected = index === selectedIndex;
              return (
                <button
                  key={item.num}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls="month-detail-panel"
                  onClick={() => setSelectedIndex(index)}
                  onKeyDown={(e) => handleKeyDown(e, index)}
                  className={`flex min-h-[68px] flex-col items-start justify-between rounded-xl border p-3.5 text-left transition-all duration-150 ease-snappy hover:-translate-y-0.5 active:scale-[0.98] ${
                    isSelected
                      ? "border-accent bg-accent text-accent-ink"
                      : "border-border-subtle bg-surface text-ink-primary hover:border-border-strong hover:bg-elevated"
                  }`}
                >
                  <span
                    className={`text-xs font-medium tabular-nums ${
                      isSelected ? "text-accent-ink/75" : "text-ink-muted"
                    }`}
                  >
                    {item.num}
                  </span>
                  <span className="font-display text-base font-semibold tracking-[-0.02em]">
                    {item.short}
                  </span>
                </button>
              );
            })}
          </div>

          <div
            id="month-detail-panel"
            role="tabpanel"
            aria-live="polite"
            className="rounded-xl border border-border-subtle bg-surface p-6 transition-all duration-200 ease-snappy sm:p-8"
          >
            <div
              key={active.num}
              className="animate-[panel-swap_220ms_var(--ease-snappy)_both]"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border-subtle pb-4">
                <h3 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink-primary">
                  {active.full} 2027
                </h3>
                <span className="text-sm font-medium text-ink-muted tabular-nums">
                  {active.num} / 12
                </span>
              </div>

              <div className="mt-5 space-y-4">
                <p className="font-display text-lg font-medium tracking-[-0.015em] text-ink-primary">
                  {active.theme}
                </p>
                <p className="max-w-[60ch] text-base leading-relaxed text-ink-secondary">
                  {active.note}
                </p>
                <p className="rounded-lg border border-border-subtle bg-elevated px-4 py-3 text-sm text-ink-primary">
                  <span className="font-medium text-ink-muted">Practice: </span>
                  {active.practice}
                </p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
