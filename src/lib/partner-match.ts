import type { PublicWishRecord } from "@/lib/wishes";

export const focusAreas = [
  "building",
  "health",
  "career",
  "learning",
  "finances",
  "calm",
] as const;
export type FocusArea = (typeof focusAreas)[number];

export const FOCUS_AREA_LABELS: Record<FocusArea, string> = {
  building: "Building & Shipping",
  health: "Health & Habits",
  career: "Career & Growth",
  learning: "Learning & Craft",
  finances: "Finances",
  calm: "Calm & Rest",
};

export const contactPlatforms = [
  "whatsapp",
  "email",
  "instagram",
  "x",
  "linkedin",
] as const;
export type ContactPlatform = (typeof contactPlatforms)[number];

export const CONTACT_PLATFORM_LABELS: Record<ContactPlatform, string> = {
  x: "X (Twitter)",
  instagram: "Instagram",
  linkedin: "LinkedIn",
  email: "Email",
  whatsapp: "WhatsApp",
};

export const CONTACT_PLACEHOLDERS: Record<ContactPlatform, string> = {
  whatsapp: "+234 801 234 5678",
  email: "you@example.com",
  instagram: "@username",
  x: "@username",
  linkedin: "linkedin.com/in/your-name",
};

const STOP_WORDS = new Set([
  "2027",
  "2026",
  "year",
  "years",
  "wishing",
  "wish",
  "with",
  "this",
  "that",
  "from",
  "have",
  "your",
  "everyone",
  "will",
  "make",
  "more",
  "into",
  "them",
  "they",
  "about",
  "just",
  "been",
  "very",
  "good",
  "great",
  "happy",
  "hope",
  "people",
  "life",
  "want",
  "every",
  "stay",
]);

function extractKeywords(text: string): Set<string> {
  const tokens = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 4 && !STOP_WORDS.has(word));
  return new Set(tokens);
}

export function buildContactHref(
  platform: ContactPlatform | undefined,
  rawHandle: string | undefined
): string | null {
  if (!platform || !rawHandle) return null;
  const handle = rawHandle.trim();
  if (!handle) return null;

  // Reject dangerous schemes upfront
  if (/^(javascript|data|vbscript):/i.test(handle)) return null;

  if (platform === "email") {
    const clean = handle.replace(/^mailto:/i, "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return null;
    return `mailto:${clean}`;
  }

  if (platform === "whatsapp") {
    let digits = handle.replace(/\D/g, "");
    if (digits.length === 11 && digits.startsWith("0")) {
      digits = `234${digits.slice(1)}`;
    }
    if (digits.length < 7 || digits.length > 15) return null;
    return `https://wa.me/${digits}`;
  }

  if (platform === "x") {
    const cleaned = handle
      .replace(/^https?:\/\/(www\.)?(x|twitter)\.com\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, "")
      .trim();
    if (!/^[A-Za-z0-9_]{1,20}$/.test(cleaned)) return null;
    return `https://x.com/${cleaned}`;
  }

  if (platform === "instagram") {
    const cleaned = handle
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, "")
      .trim();
    if (!/^[A-Za-z0-9._]{1,30}$/.test(cleaned)) return null;
    return `https://instagram.com/${cleaned}`;
  }

  if (platform === "linkedin") {
    if (/^https?:\/\/(www\.)?linkedin\.com\//i.test(handle)) {
      return handle.startsWith("https://")
        ? handle
        : handle.replace(/^http:\/\//i, "https://");
    }
    const cleaned = handle
      .replace(/^(www\.)?linkedin\.com\/in\//i, "")
      .replace(/^@/, "")
      .replace(/[/?#].*$/, "")
      .trim();
    if (!/^[A-Za-z0-9-]{2,80}$/.test(cleaned)) return null;
    return `https://linkedin.com/in/${cleaned}`;
  }

  return null;
}

export interface PartnerMatch {
  wish: PublicWishRecord;
  score: number;
  reason: string;
}

export function findSimilarPartners(
  target: PublicWishRecord,
  allWishes: PublicWishRecord[],
  limit = 3
): PartnerMatch[] {
  const targetKeywords = extractKeywords(target.message);

  const candidates = allWishes.filter(
    (w) => w.openToPartner && w.id !== target.id
  );

  const scored: PartnerMatch[] = candidates.map((candidate) => {
    let score = 0;
    const reasons: string[] = [];

    if (
      target.focusArea &&
      candidate.focusArea &&
      target.focusArea === candidate.focusArea
    ) {
      score += 5;
      reasons.push(`Shared focus: ${FOCUS_AREA_LABELS[candidate.focusArea]}`);
    }

    const candidateKeywords = extractKeywords(candidate.message);
    const overlap: string[] = [];
    for (const word of targetKeywords) {
      if (candidateKeywords.has(word)) {
        overlap.push(word);
      }
    }
    if (overlap.length > 0) {
      score += overlap.length * 2;
      reasons.push(`Both mentioned: ${overlap.slice(0, 2).join(", ")}`);
    }

    if (target.category === candidate.category) {
      score += 1;
    }

    return {
      wish: candidate,
      score,
      reason:
        reasons[0] ??
        (candidate.focusArea
          ? `Focus: ${FOCUS_AREA_LABELS[candidate.focusArea]}`
          : "Also looking for a 2027 partner"),
    };
  });

  return scored
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (
        new Date(b.wish.createdAt).getTime() -
        new Date(a.wish.createdAt).getTime()
      );
    })
    .slice(0, limit);
}
