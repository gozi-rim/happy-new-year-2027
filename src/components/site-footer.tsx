"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Reveal } from "@/components/reveal";

const DIRECT_EMAIL = "chimonyebless@gmail.com";

export function SiteFooter() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(DIRECT_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked in insecure contexts
    }
  };

  return (
    <footer className="mx-auto w-full max-w-6xl border-t border-border-subtle px-5 pt-16 pb-24 sm:px-8 md:pb-16">
      <Reveal className="grid grid-cols-1 gap-10 md:grid-cols-12">
        <div className="space-y-4 md:col-span-6">
          <p className="text-xs font-medium tracking-[0.06em] text-ink-muted uppercase">
            Direct email
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={`mailto:${DIRECT_EMAIL}`}
              className="font-display text-lg font-semibold tracking-[-0.02em] text-ink-primary hover:underline sm:text-xl"
            >
              {DIRECT_EMAIL}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="Copy email address"
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-border-strong bg-transparent px-3.5 text-xs font-medium text-ink-primary transition-colors duration-150 ease-snappy hover:bg-elevated active:scale-[0.98]"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5" strokeWidth={2} />
              ) : (
                <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
              )}
              <span>{copied ? "Copied" : "Copy"}</span>
            </button>
          </div>
          <p className="max-w-[42ch] text-sm text-ink-muted">
            Available for product engineering, UI/UX design, and frontend roles
            in 2027.
          </p>
        </div>

        <div className="space-y-3 md:col-span-3">
          <p className="text-xs font-medium tracking-[0.06em] text-ink-muted uppercase">
            Navigate
          </p>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li>
              <a
                href="#top"
                className="transition-colors hover:text-ink-primary"
              >
                Top
              </a>
            </li>
            <li>
              <a
                href="#letter"
                className="transition-colors hover:text-ink-primary"
              >
                Letter &amp; Calendar
              </a>
            </li>
            <li>
              <a
                href="#card-studio"
                className="transition-colors hover:text-ink-primary"
              >
                Card Studio
              </a>
            </li>
            <li>
              <a
                href="#wish-wall"
                className="transition-colors hover:text-ink-primary"
              >
                Wish Wall
              </a>
            </li>
            <li>
              <a
                href="https://gozirim.tech"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink-primary"
              >
                gozirim.tech
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3 md:col-span-3">
          <p className="text-xs font-medium tracking-[0.06em] text-ink-muted uppercase">
            Elsewhere
          </p>
          <ul className="space-y-2 text-sm text-ink-secondary">
            <li>
              <a
                href="https://github.com/gozi-rim"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink-primary"
              >
                GitHub
              </a>
            </li>
            <li>
              <a
                href="https://linkedin.com/in/gozi-rim"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink-primary"
              >
                LinkedIn
              </a>
            </li>
            <li>
              <a
                href="https://x.com/goziriminc"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink-primary"
              >
                X
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com/goziriminc"
                target="_blank"
                rel="noreferrer"
                className="transition-colors hover:text-ink-primary"
              >
                Instagram
              </a>
            </li>
          </ul>
        </div>
      </Reveal>

      <Reveal delayMs={80} className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-border-subtle pt-8 sm:flex-row sm:items-end">
        <a
          href="https://gozirim.tech"
          target="_blank"
          rel="noreferrer"
          className="font-display text-3xl font-semibold tracking-[-0.04em] text-ink-primary transition-opacity duration-150 hover:opacity-80 sm:text-5xl"
        >
          gozirim.tech
        </a>
        <p className="text-xs text-ink-muted tabular-nums">
          Happy New Year 2027, Blessed Onyenaucheya
        </p>
      </Reveal>
    </footer>
  );
}
