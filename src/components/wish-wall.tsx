"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Send } from "lucide-react";
import { useCelebration } from "@/components/celebration-canvas";
import { Reveal } from "@/components/reveal";
import type { WishCategory, WishRecord } from "@/lib/wishes";

const CATEGORY_LABELS: Record<WishCategory | "all", string> = {
  all: "All",
  self: "Self",
  friends: "Friends",
  family: "Family",
  general: "General",
  custom: "Custom",
};

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return "1 Jan 2027";
  }
}

export function WishWall({
  initialWishes,
}: {
  initialWishes: WishRecord[];
}) {
  const { celebrate } = useCelebration();
  const [wishes, setWishes] = useState<WishRecord[]>(initialWishes);
  const [filter, setFilter] = useState<WishCategory | "all">("all");

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState<WishCategory>("self");
  const [customRecipient, setCustomRecipient] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const filteredWishes = useMemo(() => {
    if (filter === "all") return wishes;
    return wishes.filter((w) => w.category === filter);
  }, [wishes, filter]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});
    setSuccessNote(null);

    try {
      const response = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          role,
          category,
          customRecipient: category === "custom" ? customRecipient : "",
          message,
        }),
      });

      const payload = (await response.json()) as {
        wish?: WishRecord;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (!response.ok || !payload.wish) {
        setFormError(
          payload.error ?? "Unable to save your wish. Please try again."
        );
        if (payload.fieldErrors) setFieldErrors(payload.fieldErrors);
        return;
      }

      setWishes((prev) => [payload.wish as WishRecord, ...prev]);
      setName("");
      setRole("");
      setCustomRecipient("");
      setMessage("");
      setSuccessNote("Your wish is now on the 2027 wall.");
      celebrate("Thank you for signing the 2027 Wish Wall");
    } catch {
      setFormError("Network error while saving your wish. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="wish-wall"
      className="mx-auto w-full max-w-6xl border-t border-border-subtle px-5 py-16 sm:px-8 md:py-24"
    >
      <Reveal className="mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="space-y-2">
          <h2 className="font-display text-2xl font-semibold tracking-[-0.025em] text-ink-primary sm:text-3xl">
            2027 Wish Wall
          </h2>
          <p className="max-w-[54ch] text-base text-ink-secondary">
            Notes left by friends, family, and builders stepping into the new
            year. Add yours to the ledger.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter wishes by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            ["all", "self", "friends", "family", "general", "custom"] as const
          ).map((key) => {
              const active = filter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setFilter(key)}
                  aria-pressed={active}
                  className={`min-h-[40px] rounded-full border px-4 text-xs font-medium transition-all duration-150 ease-snappy hover:-translate-y-0.5 active:scale-[0.98] ${
                    active
                      ? "border-accent bg-accent text-accent-ink"
                      : "border-border-subtle bg-surface text-ink-secondary hover:border-border-strong hover:text-ink-primary"
                  }`}
                >
                  {CATEGORY_LABELS[key]}
                </button>
              );
            }
          )}
        </div>
      </Reveal>

      {/* Inline submission card */}
      <Reveal delayMs={60}>
      <form
        onSubmit={handleSubmit}
        noValidate
        className="mb-10 rounded-xl border border-border-subtle bg-surface p-6 sm:p-8"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink-primary">
            Leave a 2027 wish
          </h3>
          <span className="text-xs text-ink-muted tabular-nums">
            {message.length} / 280
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-1.5">
            <label
              htmlFor="wish-name"
              className="block text-sm font-medium text-ink-primary"
            >
              Your name
            </label>
            <input
              id="wish-name"
              name="name"
              type="text"
              required
              maxLength={50}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Chinedu Eze"
              className="min-h-[44px] w-full rounded-lg border border-border-strong bg-canvas px-3.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
            />
            {fieldErrors.name && (
              <p className="text-xs text-status-error">{fieldErrors.name}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="wish-role"
              className="block text-sm font-medium text-ink-primary"
            >
              Role or city (optional)
            </label>
            <input
              id="wish-role"
              name="role"
              type="text"
              maxLength={60}
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Port Harcourt"
              className="min-h-[44px] w-full rounded-lg border border-border-strong bg-canvas px-3.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="wish-category"
              className="block text-sm font-medium text-ink-primary"
            >
              Note for
            </label>
            <select
              id="wish-category"
              name="category"
              value={category}
              onChange={(e) => {
                const next = e.target.value as WishCategory;
                setCategory(next);
                if (next !== "custom") {
                  setCustomRecipient("");
                  setFieldErrors((prev) => {
                    const rest = { ...prev };
                    delete rest.customRecipient;
                    return rest;
                  });
                }
              }}
              className="min-h-[44px] w-full rounded-lg border border-border-strong bg-canvas px-3.5 text-base text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
            >
              <option value="self">Self</option>
              <option value="friends">Friends</option>
              <option value="family">Family</option>
              <option value="general">General</option>
              <option value="custom">Custom</option>
            </select>
          </div>
        </div>

        {category === "custom" && (
          <div className="mt-4 space-y-1.5 animate-[panel-swap_220ms_var(--ease-snappy)_both]">
            <label
              htmlFor="wish-custom-recipient"
              className="block text-sm font-medium text-ink-primary"
            >
              Who is this note for?
            </label>
            <input
              id="wish-custom-recipient"
              name="customRecipient"
              type="text"
              required
              maxLength={40}
              value={customRecipient}
              onChange={(e) => setCustomRecipient(e.target.value)}
              placeholder="e.g. Ada, My team, Future me"
              className="min-h-[44px] w-full rounded-lg border border-border-strong bg-canvas px-3.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
            />
            {fieldErrors.customRecipient && (
              <p className="text-xs text-status-error">
                {fieldErrors.customRecipient}
              </p>
            )}
          </div>
        )}

        <div className="mt-4 space-y-1.5">
          <label
            htmlFor="wish-message"
            className="block text-sm font-medium text-ink-primary"
          >
            Your wish for 2027
          </label>
          <textarea
            id="wish-message"
            name="message"
            required
            rows={3}
            maxLength={280}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Share a hope, blessing, or note for the year ahead."
            className="w-full resize-none rounded-lg border border-border-strong bg-canvas px-3.5 py-2.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
          />
          {fieldErrors.message && (
            <p className="text-xs text-status-error">{fieldErrors.message}</p>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="min-h-[24px] text-sm">
            {formError && (
              <p role="alert" className="text-status-error">
                {formError}
              </p>
            )}
            {successNote && (
              <p
                role="status"
                className="inline-flex items-center gap-1.5 text-status-success"
              >
                <CheckCircle2 className="h-4 w-4" strokeWidth={2} />
                <span>{successNote}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-6 text-sm font-medium text-accent-ink transition-all duration-150 ease-snappy hover:-translate-y-0.5 active:scale-[0.98] disabled:opacity-60"
          >
            <Send className="h-4 w-4" strokeWidth={1.75} />
            <span>{submitting ? "Posting..." : "Post Wish"}</span>
          </button>
        </div>
      </form>
      </Reveal>

      {/* Equal-height wish grid */}
      {filteredWishes.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
          <p className="text-base text-ink-secondary">
            No wishes in this category yet. Post the first one above.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredWishes.map((item, idx) => (
            <Reveal
              key={item.id}
              delayMs={Math.min(idx * 45, 270)}
              className="h-full"
            >
              <article
                className={`flex h-full flex-col justify-between gap-6 rounded-xl border border-border-subtle bg-surface p-6 transition-all duration-200 ease-snappy hover:-translate-y-1 hover:border-border-strong ${
                  idx === 0 && successNote
                    ? "animate-[card-pop_260ms_var(--ease-snappy)_both]"
                    : ""
                }`}
              >
                <p className="text-base leading-relaxed text-ink-primary">
                  {item.message}
                </p>

                <div className="flex items-end justify-between gap-3 border-t border-border-subtle pt-4">
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-semibold tracking-[-0.015em] text-ink-primary">
                      {item.name}
                    </p>
                    {item.role ? (
                      <p className="truncate text-xs text-ink-muted">
                        {item.role}
                      </p>
                    ) : (
                      <p className="text-xs text-ink-muted">
                        {CATEGORY_LABELS[item.category]}
                      </p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs text-ink-muted tabular-nums">
                    {formatDate(item.createdAt)}
                  </span>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
