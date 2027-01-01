"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Send,
  Users,
  X,
} from "lucide-react";
import { useCelebration } from "@/components/celebration-canvas";
import { Reveal } from "@/components/reveal";
import {
  CONTACT_PLACEHOLDERS,
  CONTACT_PLATFORM_LABELS,
  contactPlatforms,
  findSimilarPartners,
  FOCUS_AREA_LABELS,
  focusAreas,
  type ContactPlatform,
  type FocusArea,
  type PartnerMatch,
} from "@/lib/partner-match";
import type { PublicWishRecord, WishCategory } from "@/lib/wishes";

type FilterKey = WishCategory | "all" | "partners";

const FILTER_LABELS: Record<FilterKey, string> = {
  all: "All",
  self: "Self",
  friends: "Friends",
  family: "Family",
  general: "General",
  custom: "Custom",
  partners: "Partners",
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
  initialRef = "",
}: {
  initialWishes: PublicWishRecord[];
  initialRef?: string;
}) {
  const { celebrate } = useCelebration();
  const [wishes, setWishes] = useState<PublicWishRecord[]>(initialWishes);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [activeCommunityFilter, setActiveCommunityFilter] = useState<
    string | null
  >(null);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [category, setCategory] = useState<WishCategory>("self");
  const [customRecipient, setCustomRecipient] = useState("");
  const [referredBy, setReferredBy] = useState(initialRef);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");

  const [openToPartner, setOpenToPartner] = useState(false);
  const [focusArea, setFocusArea] = useState<FocusArea>("building");
  const [contactPlatform, setContactPlatform] =
    useState<ContactPlatform>("whatsapp");
  const [contactHandle, setContactHandle] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [successNote, setSuccessNote] = useState<string | null>(null);

  const [recentMatches, setRecentMatches] = useState<PartnerMatch[]>([]);
  const [activePartner, setActivePartner] = useState<PublicWishRecord | null>(
    null
  );
  const [revealedContact, setRevealedContact] = useState<{
    contactPlatform: ContactPlatform;
    contactHandle: string;
    href: string | null;
  } | null>(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [introCopied, setIntroCopied] = useState(false);
  const [handleCopied, setHandleCopied] = useState(false);

  useEffect(() => {
    if (!activePartner) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActivePartner(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePartner]);

  const filteredWishes = useMemo(() => {
    return wishes.filter((w) => {
      if (
        activeCommunityFilter &&
        (w.referredBy ?? "").toLowerCase() !==
          activeCommunityFilter.toLowerCase()
      ) {
        return false;
      }
      if (filter === "all") return true;
      if (filter === "partners") return Boolean(w.openToPartner);
      return w.category === filter;
    });
  }, [wishes, filter, activeCommunityFilter]);

  const referralCount = useMemo(() => {
    if (!initialRef) return 0;
    const target = initialRef.toLowerCase();
    return wishes.filter((w) => (w.referredBy ?? "").toLowerCase() === target)
      .length;
  }, [wishes, initialRef]);

  const partnerMatchesInModal = useMemo(() => {
    if (!activePartner) return [];
    return findSimilarPartners(activePartner, wishes, 2);
  }, [activePartner, wishes]);

  const introMessage = useMemo(() => {
    if (!activePartner) return "";
    return `Hey ${activePartner.name}, I saw your 2027 wish on 2027.gozirim.tech. Want to be accountability partners this year?`;
  }, [activePartner]);

  const handleOpenPartnerModal = async (wish: PublicWishRecord) => {
    setIntroCopied(false);
    setHandleCopied(false);
    setRevealedContact(null);
    setContactError(null);
    setContactLoading(true);
    setActivePartner(wish);

    try {
      const response = await fetch("/api/wishes/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wishId: wish.id }),
      });
      const payload = (await response.json()) as {
        contactPlatform?: ContactPlatform;
        contactHandle?: string;
        href?: string | null;
        error?: string;
      };
      if (!response.ok || !payload.contactPlatform || !payload.contactHandle) {
        setContactError(
          payload.error ?? "Contact details are unavailable right now."
        );
        return;
      }
      setRevealedContact({
        contactPlatform: payload.contactPlatform,
        contactHandle: payload.contactHandle,
        href: payload.href ?? null,
      });
    } catch {
      setContactError("Network error while loading contact details.");
    } finally {
      setContactLoading(false);
    }
  };

  const handleCopyIntro = async () => {
    try {
      await navigator.clipboard.writeText(introMessage);
      setIntroCopied(true);
      setTimeout(() => setIntroCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

  const handleCopyHandle = async (handle: string) => {
    try {
      await navigator.clipboard.writeText(handle);
      setHandleCopied(true);
      setTimeout(() => setHandleCopied(false), 2000);
    } catch {
      // Ignore clipboard failures in restricted contexts
    }
  };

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
          referredBy,
          message,
          website,
          openToPartner,
          ...(openToPartner
            ? { focusArea, contactPlatform, contactHandle }
            : {}),
        }),
      });

      const payload = (await response.json()) as {
        wish?: PublicWishRecord;
        ignored?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
      };

      if (payload.ignored) {
        setSuccessNote("Your wish is now on the 2027 wall.");
        return;
      }

      if (!response.ok || !payload.wish) {
        setFormError(
          payload.error ?? "Unable to save your wish. Please try again."
        );
        if (payload.fieldErrors) setFieldErrors(payload.fieldErrors);
        return;
      }

      const created = payload.wish;
      const updatedWishes = [created, ...wishes];
      setWishes(updatedWishes);

      if (created.openToPartner) {
        const matches = findSimilarPartners(created, updatedWishes, 3);
        setRecentMatches(matches);
      } else {
        setRecentMatches([]);
      }

      setName("");
      setRole("");
      setCustomRecipient("");
      setReferredBy(initialRef);
      setMessage("");
      setWebsite("");
      setOpenToPartner(false);
      setContactHandle("");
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
            year. Opt in below to find a 2027 accountability partner.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter wishes by category"
          className="flex flex-wrap items-center gap-1.5"
        >
          {(
            [
              "all",
              "self",
              "friends",
              "family",
              "general",
              "custom",
              "partners",
            ] as const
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
                {FILTER_LABELS[key]}
              </button>
            );
          })}
        </div>
      </Reveal>

      {/* Community referral banner when arriving via ?ref= */}
      {initialRef && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-strong bg-surface px-5 py-3.5 animate-[panel-swap_220ms_var(--ease-snappy)_both]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="font-display font-semibold tracking-[-0.015em] text-ink-primary">
              Referred via {initialRef}
            </span>
            <span className="text-ink-muted tabular-nums">
              {referralCount} {referralCount === 1 ? "wish" : "wishes"} from{" "}
              {initialRef}
            </span>
          </div>
          {activeCommunityFilter?.toLowerCase() === initialRef.toLowerCase() ? (
            <div className="flex items-center gap-3 text-sm">
              <span className="text-ink-muted">Showing {initialRef} only</span>
              <button
                type="button"
                onClick={() => setActiveCommunityFilter(null)}
                className="min-h-[36px] cursor-pointer text-sm font-medium text-ink-primary underline decoration-border-strong underline-offset-4 transition-colors duration-150 ease-snappy hover:decoration-ink-primary"
              >
                Show all
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setActiveCommunityFilter(initialRef)}
              className="min-h-[36px] cursor-pointer text-sm font-medium text-ink-primary underline decoration-border-strong underline-offset-4 transition-colors duration-150 ease-snappy hover:decoration-ink-primary"
            >
              Show only {initialRef}
            </button>
          )}
        </div>
      )}

      {!initialRef && activeCommunityFilter && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle bg-surface px-5 py-3 text-sm">
          <span className="text-ink-secondary">
            Filtering wishes from{" "}
            <strong className="font-medium text-ink-primary">
              {activeCommunityFilter}
            </strong>
          </span>
          <button
            type="button"
            onClick={() => setActiveCommunityFilter(null)}
            className="min-h-[36px] cursor-pointer text-sm font-medium text-ink-primary underline decoration-border-strong underline-offset-4 transition-colors duration-150 ease-snappy hover:decoration-ink-primary"
          >
            Show all
          </button>
        </div>
      )}

      {/* Inline submission card */}
      <Reveal delayMs={60}>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mb-8 rounded-xl border border-border-subtle bg-surface p-6 sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold tracking-[-0.02em] text-ink-primary">
              Leave a 2027 wish
            </h3>
            <span className="text-xs text-ink-muted tabular-nums">
              {message.length} / 280
            </span>
          </div>

          {/* Invisible honeypot field for automated spam bots */}
          <input
            type="text"
            name="website"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="sr-only"
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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

            <div className="space-y-1.5">
              <label
                htmlFor="wish-referred-by"
                className="block text-sm font-medium text-ink-primary"
              >
                Community / Referred by (optional)
              </label>
              <input
                id="wish-referred-by"
                name="referredBy"
                type="text"
                maxLength={40}
                value={referredBy}
                onChange={(e) => setReferredBy(e.target.value)}
                placeholder="e.g. Javod"
                className="min-h-[44px] w-full rounded-lg border border-border-strong bg-canvas px-3.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
              />
              {fieldErrors.referredBy && (
                <p className="text-xs text-status-error">
                  {fieldErrors.referredBy}
                </p>
              )}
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

          {/* Opt-in accountability partner pairing */}
          <div className="mt-5 rounded-lg border border-border-subtle bg-canvas p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={openToPartner}
                onChange={(e) => {
                  const checked = e.target.checked;
                  setOpenToPartner(checked);
                  if (!checked) {
                    setFieldErrors((prev) => {
                      const rest = { ...prev };
                      delete rest.focusArea;
                      delete rest.contactPlatform;
                      delete rest.contactHandle;
                      return rest;
                    });
                  }
                }}
                className="mt-1 h-4 w-4 rounded border-border-strong accent-[var(--accent-solid)]"
              />
              <span className="space-y-0.5">
                <span className="block text-sm font-medium text-ink-primary">
                  Open to a 2027 accountability partner
                </span>
                <span className="block text-xs text-ink-muted">
                  Your contact is hidden from the page and only revealed on
                  click to people who open Connect.
                </span>
              </span>
            </label>

            {openToPartner && (
              <div className="mt-4 grid grid-cols-1 gap-4 border-t border-border-subtle pt-4 animate-[panel-swap_220ms_var(--ease-snappy)_both] md:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="partner-focus"
                    className="block text-sm font-medium text-ink-primary"
                  >
                    2027 focus
                  </label>
                  <select
                    id="partner-focus"
                    value={focusArea}
                    onChange={(e) => setFocusArea(e.target.value as FocusArea)}
                    className="min-h-[44px] w-full rounded-lg border border-border-strong bg-surface px-3.5 text-base text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
                  >
                    {focusAreas.map((area) => (
                      <option key={area} value={area}>
                        {FOCUS_AREA_LABELS[area]}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.focusArea && (
                    <p className="text-xs text-status-error">
                      {fieldErrors.focusArea}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="partner-platform"
                    className="block text-sm font-medium text-ink-primary"
                  >
                    Connect via
                  </label>
                  <select
                    id="partner-platform"
                    value={contactPlatform}
                    onChange={(e) =>
                      setContactPlatform(e.target.value as ContactPlatform)
                    }
                    className="min-h-[44px] w-full rounded-lg border border-border-strong bg-surface px-3.5 text-base text-ink-primary focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
                  >
                    {contactPlatforms.map((platform) => (
                      <option key={platform} value={platform}>
                        {CONTACT_PLATFORM_LABELS[platform]}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.contactPlatform && (
                    <p className="text-xs text-status-error">
                      {fieldErrors.contactPlatform}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="partner-handle"
                    className="block text-sm font-medium text-ink-primary"
                  >
                    Handle or contact
                  </label>
                  <input
                    id="partner-handle"
                    type="text"
                    maxLength={80}
                    value={contactHandle}
                    onChange={(e) => setContactHandle(e.target.value)}
                    placeholder={CONTACT_PLACEHOLDERS[contactPlatform]}
                    className="min-h-[44px] w-full rounded-lg border border-border-strong bg-surface px-3.5 text-base text-ink-primary placeholder:text-ink-muted/70 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring"
                  />
                  {fieldErrors.contactHandle && (
                    <p className="text-xs text-status-error">
                      {fieldErrors.contactHandle}
                    </p>
                  )}
                </div>
              </div>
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

      {/* Instant accountability matches after posting */}
      {recentMatches.length > 0 && (
        <div className="mb-8 rounded-xl border border-border-strong bg-surface p-6 animate-[panel-swap_240ms_var(--ease-snappy)_both]">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-ink-primary" strokeWidth={1.75} />
              <h3 className="font-display text-base font-semibold tracking-[-0.015em] text-ink-primary">
                Accountability matches for your 2027 wish
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setRecentMatches([])}
              aria-label="Dismiss matches"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-elevated hover:text-ink-primary"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {recentMatches.map((match) => (
              <div
                key={match.wish.id}
                className="flex flex-col justify-between gap-4 rounded-lg border border-border-subtle bg-canvas p-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-medium text-ink-muted">
                    {match.reason}
                  </p>
                  <p className="font-display text-sm font-semibold text-ink-primary">
                    {match.wish.name}
                  </p>
                  <p className="line-clamp-2 text-sm text-ink-secondary">
                    {match.wish.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleOpenPartnerModal(match.wish)}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-border-strong bg-surface px-4 text-xs font-medium text-ink-primary transition-colors hover:bg-elevated"
                >
                  <span>Connect</span>
                  <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Equal-height wish grid (clean, no top pill badges) */}
      {filteredWishes.length === 0 ? (
        <div className="rounded-xl border border-border-subtle bg-surface p-8 text-center">
          <p className="text-base text-ink-secondary">
            {filter === "partners"
              ? "No one has opted into accountability pairing yet. Check the box above to be first."
              : "No wishes in this category yet. Post the first one above."}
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

                <div className="space-y-3 border-t border-border-subtle pt-4">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-semibold tracking-[-0.015em] text-ink-primary">
                        {item.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-ink-muted">
                        <span className="truncate">
                          {item.role || FILTER_LABELS[item.category]}
                        </span>
                        {item.referredBy && (
                          <button
                            type="button"
                            onClick={() =>
                              setActiveCommunityFilter((prev) =>
                                prev?.toLowerCase() ===
                                item.referredBy?.toLowerCase()
                                  ? null
                                  : item.referredBy ?? null
                              )
                            }
                            className="shrink-0 underline decoration-border-strong underline-offset-2 transition-colors hover:text-ink-primary"
                          >
                            via {item.referredBy}
                          </button>
                        )}
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-ink-muted tabular-nums">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>

                  {item.openToPartner && (
                    <button
                      type="button"
                      onClick={() => handleOpenPartnerModal(item)}
                      className="inline-flex min-h-[36px] w-full items-center justify-between gap-2 rounded-full border border-border-strong bg-canvas px-3.5 text-xs font-medium text-ink-primary transition-colors duration-150 ease-snappy hover:bg-elevated active:scale-[0.98]"
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span>Partner</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <span>Connect</span>
                        <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                      </span>
                    </button>
                  )}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      {/* Connect Modal */}
      {activePartner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(18,18,18,0.45)] p-4 backdrop-blur-sm"
          onClick={() => setActivePartner(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="connect-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl border border-border-strong bg-surface p-6 shadow-[0_24px_64px_rgba(0,0,0,0.28)] animate-[card-pop_220ms_var(--ease-snappy)_both] sm:p-7"
          >
            <div className="flex items-start justify-between gap-4 border-b border-border-subtle pb-4">
              <div>
                <h3
                  id="connect-modal-title"
                  className="font-display text-xl font-semibold tracking-[-0.02em] text-ink-primary"
                >
                  Connect with {activePartner.name}
                </h3>
                <p className="mt-0.5 text-xs text-ink-muted">
                  {[
                    activePartner.role,
                    activePartner.focusArea
                      ? FOCUS_AREA_LABELS[activePartner.focusArea]
                      : null,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePartner(null)}
                aria-label="Close dialog"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-border-subtle text-ink-secondary transition-colors hover:bg-elevated hover:text-ink-primary"
              >
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>

            <p className="mt-4 text-base leading-relaxed text-ink-primary">
              {activePartner.message}
            </p>

            <div className="mt-5 space-y-2 rounded-xl border border-border-subtle bg-canvas p-4">
              <p className="text-xs font-medium text-ink-muted">
                Suggested intro message
              </p>
              <p className="text-sm leading-relaxed text-ink-secondary">
                {introMessage}
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {contactLoading ? (
                <span className="inline-flex min-h-[44px] items-center rounded-full border border-border-subtle bg-elevated px-5 text-sm font-medium text-ink-muted">
                  Loading contact...
                </span>
              ) : contactError ? (
                <span className="text-sm text-status-error">{contactError}</span>
              ) : revealedContact?.href ? (
                <a
                  href={revealedContact.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink transition-transform duration-150 ease-snappy hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span>
                    Reach out on{" "}
                    {CONTACT_PLATFORM_LABELS[revealedContact.contactPlatform]}
                  </span>
                  <ArrowUpRight className="h-4 w-4" strokeWidth={1.75} />
                </a>
              ) : revealedContact?.contactHandle ? (
                <button
                  type="button"
                  onClick={() =>
                    handleCopyHandle(revealedContact.contactHandle)
                  }
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent px-5 text-sm font-medium text-accent-ink transition-transform duration-150 ease-snappy active:scale-[0.98]"
                >
                  {handleCopied ? (
                    <Check className="h-4 w-4" strokeWidth={2} />
                  ) : (
                    <Copy className="h-4 w-4" strokeWidth={1.75} />
                  )}
                  <span>
                    {handleCopied
                      ? "Contact copied"
                      : `Copy ${revealedContact.contactHandle}`}
                  </span>
                </button>
              ) : null}

              <button
                type="button"
                onClick={handleCopyIntro}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border-strong bg-transparent px-5 text-sm font-medium text-ink-primary transition-colors hover:bg-elevated active:scale-[0.98]"
              >
                {introCopied ? (
                  <Check className="h-4 w-4" strokeWidth={2} />
                ) : (
                  <Copy className="h-4 w-4" strokeWidth={1.75} />
                )}
                <span>{introCopied ? "Intro copied" : "Copy intro"}</span>
              </button>
            </div>

            {partnerMatchesInModal.length > 0 && (
              <div className="mt-6 border-t border-border-subtle pt-4">
                <p className="mb-2 text-xs font-medium text-ink-muted">
                  Other similar 2027 partners
                </p>
                <div className="flex flex-col gap-2">
                  {partnerMatchesInModal.map((match) => (
                    <button
                      key={match.wish.id}
                      type="button"
                      onClick={() => handleOpenPartnerModal(match.wish)}
                      className="flex items-center justify-between gap-2 rounded-lg border border-border-subtle bg-canvas px-3 py-2 text-left text-xs transition-colors hover:bg-elevated"
                    >
                      <span className="font-medium text-ink-primary">
                        {match.wish.name}
                      </span>
                      <span className="truncate text-ink-muted">
                        {match.reason}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
