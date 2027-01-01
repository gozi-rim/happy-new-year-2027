"use client";

import React from "react";
import Image from "next/image";
import { ArrowDownRight, Sparkles } from "lucide-react";
import { useCelebration } from "@/components/celebration-canvas";
import { YearFlip2027 } from "@/components/year-flip-2027";

interface HeroSectionProps {
  recipient?: string;
  sender?: string;
  customWish?: string;
}

export function HeroSection({
  recipient,
  sender,
  customWish,
}: HeroSectionProps) {
  const { celebrate } = useCelebration();

  const hasPersonalCard = Boolean(recipient && recipient.trim().length > 0);
  const displayRecipient = recipient?.trim() ?? "";
  const displaySender = sender?.trim() || "Blessed Onyenaucheya (Gozirim)";
  const displayWish =
    customWish?.trim() || "here is to a great 2027";

  return (
    <section
      id="top"
      className="mx-auto w-full max-w-6xl px-5 pt-20 pb-12 sm:px-8 md:pt-28 md:pb-24"
    >
      {hasPersonalCard && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-strong bg-surface px-4 py-3 text-sm text-ink-secondary md:mb-8">
          <span>
            A 2027 keepsake card from{" "}
            <strong className="font-medium text-ink-primary">
              {displaySender}
            </strong>
          </span>
          <a
            href="#card-studio"
            className="inline-flex min-h-[36px] items-center rounded-full border border-border-subtle bg-elevated px-3.5 text-xs font-medium text-ink-primary transition-colors duration-150 ease-snappy hover:border-border-strong"
          >
            Make your own card
          </a>
        </div>
      )}

      <div className="flex flex-col items-start gap-4 md:gap-6">
        <div className="flex w-full justify-end pr-3 pt-2 animate-[hero-enter_520ms_var(--ease-snappy)_both] md:pr-6 md:pt-4">
          <YearFlip2027 />
        </div>

        <div
          style={{ animationDelay: "80ms" }}
          className="group relative w-full overflow-hidden rounded-lg border border-border-subtle bg-elevated animate-[hero-enter_520ms_var(--ease-snappy)_both]"
        >
          <Image
            src="/images/hero-2027-still-life.jpg"
            alt="Brushed dark aluminum desk block embossed with 2027 beside folded matte-black and off-white cotton paper ribbons and a glass prism on pale stone paper"
            width={1600}
            height={900}
            priority
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 92vw, 1152px"
            className="aspect-[16/9] w-full object-cover object-center transition-transform duration-700 ease-snappy group-hover:scale-[1.015]"
          />
        </div>

        <div className="mt-1 grid w-full grid-cols-1 gap-5 md:mt-2 md:gap-8 lg:grid-cols-12 lg:items-end">
          <div
            style={{ animationDelay: "150ms" }}
            className="lg:col-span-8 animate-[hero-enter_520ms_var(--ease-snappy)_both]"
          >
            <h1 className="font-display text-[clamp(2.1rem,5.2vw,4.35rem)] leading-[1.04] font-semibold tracking-[-0.035em] text-ink-primary">
              {hasPersonalCard
                ? `Happy New Year, ${displayRecipient}`
                : "Happy New Year"}
              <br />
              <span className="text-ink-dim">{displayWish}</span>
            </h1>
          </div>

          <div
            style={{ animationDelay: "220ms" }}
            className="flex flex-col gap-4 md:gap-5 lg:col-span-4 animate-[hero-enter_520ms_var(--ease-snappy)_both]"
          >
            <p className="max-w-[44ch] text-base leading-relaxed text-ink-secondary">
              Wishing friends, family, and fellow builders steady health, clear
              thinking, and work you feel proud to sign your name to.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 md:gap-3">
              <a
                href="#card-studio"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-accent-ink transition-all duration-150 ease-snappy hover:-translate-y-0.5 active:scale-[0.98] sm:px-5"
              >
                <span>Make a 2027 Card</span>
                <ArrowDownRight className="h-4 w-4" strokeWidth={1.75} />
              </a>
              <button
                type="button"
                onClick={() => celebrate()}
                className="group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-strong bg-transparent px-4 text-sm font-medium text-ink-primary transition-all duration-150 ease-snappy hover:-translate-y-0.5 hover:bg-elevated active:scale-[0.98] sm:px-5"
              >
                <Sparkles
                  className="h-4 w-4 transition-transform duration-200 ease-snappy group-hover:rotate-12 group-hover:scale-110"
                  strokeWidth={1.75}
                />
                <span>Toast to 2027</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
