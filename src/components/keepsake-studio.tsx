"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Download, PenLine } from "lucide-react";
import { useCelebration } from "@/components/celebration-canvas";
import { Reveal } from "@/components/reveal";

export type PaperStock = "stone" | "carbon" | "linen";

interface StockConfig {
  id: PaperStock;
  label: string;
  shortLabel: string;
  bg: string;
  fg: string;
  dim: string;
  muted: string;
  border: string;
  swatch: string;
}

const PAPER_STOCKS: Record<PaperStock, StockConfig> = {
  stone: {
    id: "stone",
    label: "Stone Paper",
    shortLabel: "Stone",
    bg: "#f7f7f5",
    fg: "#121212",
    dim: "#75706f",
    muted: "#5b5756",
    border: "rgba(18, 18, 18, 0.14)",
    swatch: "#f7f7f5",
  },
  carbon: {
    id: "carbon",
    label: "Carbon Ink",
    shortLabel: "Carbon",
    bg: "#121212",
    fg: "#eaeaea",
    dim: "#75706f",
    muted: "#acaba9",
    border: "rgba(234, 234, 234, 0.16)",
    swatch: "#121212",
  },
  linen: {
    id: "linen",
    label: "Warm Linen",
    shortLabel: "Linen",
    bg: "#efefed",
    fg: "#121212",
    dim: "#5b5756",
    muted: "#5b5756",
    border: "rgba(18, 18, 18, 0.18)",
    swatch: "#efefed",
  },
};

const QUICK_WISHES = [
  "here is to a great 2027",
  "steady health and clear days",
  "fewer bugs, deeper calm",
  "open doors and good company",
];

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function KeepsakeStudio({
  initialRecipient = "",
  initialSender = "",
  initialWish = "",
  initialStock = "stone",
}: {
  initialRecipient?: string;
  initialSender?: string;
  initialWish?: string;
  initialStock?: PaperStock;
}) {
  const { celebrate } = useCelebration();
  const [recipient, setRecipient] = useState(initialRecipient);
  const [sender, setSender] = useState(initialSender || "Gozirim");
  const [wish, setWish] = useState(initialWish || "here is to a great 2027");
  const [stock, setStock] = useState<PaperStock>(
    initialStock in PAPER_STOCKS ? initialStock : "stone"
  );
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const activeStock = PAPER_STOCKS[stock];
  const headlineRecipient = recipient.trim() || "Friend";
  const headlineSender = sender.trim() || "Gozirim";
  const headlineWish = wish.trim() || "here is to a great 2027";

  const shareUrl = useMemo(() => {
    const params = new URLSearchParams();
    if (recipient.trim()) params.set("to", recipient.trim());
    if (sender.trim()) params.set("from", sender.trim());
    if (wish.trim()) params.set("wish", wish.trim());
    if (stock !== "stone") params.set("stock", stock);
    const query = params.toString();
    if (typeof window === "undefined") {
      return query ? `/?${query}` : "/";
    }
    return query
      ? `${window.location.origin}/?${query}`
      : window.location.origin;
  }, [recipient, sender, wish, stock]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      celebrate("Share link copied to clipboard");
      setTimeout(() => setCopied(false), 2200);
    } catch {
      celebrate("Copy the URL from your address bar");
    }
  };

  const handleDownloadPng = () => {
    setDownloading(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 630;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Background
      ctx.fillStyle = activeStock.bg;
      ctx.fillRect(0, 0, 1200, 630);

      // Hairline inner frame
      ctx.strokeStyle = activeStock.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(36, 36, 1128, 558);

      // Top metadata row
      ctx.fillStyle = activeStock.muted;
      ctx.font = "500 20px 'DM Sans', system-ui, sans-serif";
      ctx.fillText("JANUARY 1, 2027", 80, 102);

      const yearText = "2027";
      ctx.font = "600 92px 'Schibsted Grotesk', system-ui, sans-serif";
      ctx.fillStyle = activeStock.fg;
      const yearWidth = ctx.measureText(yearText).width;
      ctx.fillText(yearText, 1120 - yearWidth, 148);

      // Main headline
      ctx.fillStyle = activeStock.fg;
      ctx.font = "600 62px 'Schibsted Grotesk', system-ui, sans-serif";
      ctx.fillText(`Happy New Year, ${headlineRecipient}`, 80, 290);

      // Second line wish
      ctx.fillStyle = activeStock.dim;
      ctx.font = "600 54px 'Schibsted Grotesk', system-ui, sans-serif";
      const lines = wrapCanvasText(ctx, headlineWish, 1020).slice(0, 2);
      lines.forEach((line, idx) => {
        ctx.fillText(line, 80, 364 + idx * 66);
      });

      // Bottom divider
      ctx.strokeStyle = activeStock.border;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(80, 504);
      ctx.lineTo(1120, 504);
      ctx.stroke();

      // Footer attribution
      ctx.fillStyle = activeStock.muted;
      ctx.font = "500 22px 'DM Sans', system-ui, sans-serif";
      ctx.fillText(`From ${headlineSender}`, 80, 550);

      ctx.fillStyle = activeStock.fg;
      ctx.font = "600 22px 'Schibsted Grotesk', system-ui, sans-serif";
      const colophon = "gozirim.tech";
      const colophonWidth = ctx.measureText(colophon).width;
      ctx.fillText(colophon, 1120 - colophonWidth, 550);

      const link = document.createElement("a");
      const safeName = headlineRecipient
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      link.download = `happy-new-year-2027-${safeName || "card"}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      celebrate("Downloaded 2027 keepsake card");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section
      id="card-studio"
      className="mx-auto w-full max-w-6xl border-t border-border-subtle px-5 py-16 sm:px-8 md:py-24"
    >
      <Reveal className="mb-10 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-3xl">
            Keepsake Card Studio
          </h2>
          <p className="max-w-[56ch] text-base text-ink-secondary">
            Compose a minimal 2027 greeting card in the gozirim.tech style. Copy
            a personalized link or save a high-resolution PNG.
          </p>
        </div>
        <span className="text-sm text-ink-muted tabular-nums">1200 × 630 PNG</span>
      </Reveal>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Controls */}
        <Reveal className="flex flex-col gap-5 rounded-xl border border-border-subtle bg-surface p-6 lg:col-span-5">
          <div className="space-y-2">
            <label
              htmlFor="card-recipient"
              className="block text-sm font-medium text-ink-primary"
            >
              Recipient name
            </label>
            <input
              id="card-recipient"
              type="text"
              maxLength={40}
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="Ada"
              className="min-h-[44px] w-full rounded-lg border border-border-strong bg-canvas px-3.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="card-sender"
              className="block text-sm font-medium text-ink-primary"
            >
              From
            </label>
            <input
              id="card-sender"
              type="text"
              maxLength={40}
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="Gozirim"
              className="min-h-[44px] w-full rounded-lg border border-border-strong bg-canvas px-3.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="card-wish"
              className="block text-sm font-medium text-ink-primary"
            >
              New Year line
            </label>
            <textarea
              id="card-wish"
              rows={2}
              maxLength={90}
              value={wish}
              onChange={(e) => setWish(e.target.value)}
              placeholder="here is to a great 2027"
              className="w-full resize-none rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
            />
            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_WISHES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setWish(preset)}
                  className="min-h-[36px] rounded-full border border-border-subtle bg-elevated px-3 text-xs font-medium text-ink-secondary transition-all duration-150 ease-snappy hover:-translate-y-0.5 hover:border-border-strong hover:text-ink-primary active:scale-[0.98]"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-sm font-medium text-ink-primary">
              Paper stock
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PAPER_STOCKS) as PaperStock[]).map((key) => {
                const option = PAPER_STOCKS[key];
                const isSelected = stock === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setStock(key)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border px-2 text-xs font-medium whitespace-nowrap transition-all duration-150 ease-snappy active:scale-[0.98] sm:gap-2 sm:px-3 ${
                      isSelected
                        ? "border-accent bg-accent text-accent-ink"
                        : "border-border-subtle bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink-primary"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-border-strong"
                      style={{ backgroundColor: option.swatch }}
                    />
                    <span>{option.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Live card preview + actions */}
        <Reveal
          delayMs={100}
          className="flex flex-col justify-between gap-5 lg:col-span-7"
        >
          <div
            key={stock}
            className="flex aspect-[16/9] w-full flex-col justify-between rounded-xl border p-6 transition-colors duration-200 ease-snappy animate-[card-pop_240ms_var(--ease-snappy)_both] sm:p-10"
            style={{
              backgroundColor: activeStock.bg,
              color: activeStock.fg,
              borderColor: activeStock.border,
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <span
                className="text-xs font-medium tracking-[0.06em] uppercase tabular-nums"
                style={{ color: activeStock.muted }}
              >
                January 1, 2027
              </span>
              <span className="font-display text-4xl leading-none font-semibold tracking-[-0.05em] tabular-nums sm:text-5xl">
                2027
              </span>
            </div>

            <div className="my-auto py-4">
              <p className="font-display text-[clamp(1.45rem,3vw,2.55rem)] leading-[1.08] font-semibold tracking-[-0.03em]">
                Happy New Year, {headlineRecipient}
              </p>
              <p
                className="mt-1 font-display text-[clamp(1.25rem,2.5vw,2.1rem)] leading-[1.12] font-semibold tracking-[-0.03em]"
                style={{ color: activeStock.dim }}
              >
                {headlineWish}
              </p>
            </div>

            <div
              className="flex items-center justify-between gap-4 border-t pt-4 text-xs sm:text-sm"
              style={{ borderColor: activeStock.border }}
            >
              <span style={{ color: activeStock.muted }}>
                From {headlineSender}
              </span>
              <span className="font-display font-semibold tracking-[-0.03em]">
                gozirim.tech
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink transition-all duration-150 ease-snappy hover:-translate-y-0.5 active:scale-[0.98]"
            >
              {copied ? (
                <Check className="h-4 w-4" strokeWidth={2} />
              ) : (
                <Copy className="h-4 w-4" strokeWidth={1.75} />
              )}
              <span>{copied ? "Link Copied" : "Copy Share Link"}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloading}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-strong bg-transparent px-5 text-sm font-medium text-ink-primary transition-all duration-150 ease-snappy hover:bg-elevated active:scale-[0.98] disabled:opacity-60"
            >
              <Download className="h-4 w-4" strokeWidth={1.75} />
              <span>{downloading ? "Saving..." : "Download PNG"}</span>
            </button>

            <a
              href="#wish-wall"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-subtle bg-surface px-5 text-sm font-medium text-ink-secondary transition-all duration-150 ease-snappy hover:-translate-y-0.5 hover:border-border-strong hover:text-ink-primary active:scale-[0.98]"
            >
              <PenLine className="h-4 w-4" strokeWidth={1.75} />
              <span>Sign the Wish Wall</span>
            </a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
