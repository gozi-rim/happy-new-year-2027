export type PaperStock = "stone" | "carbon" | "linen";

export const QUICK_WISHES = [
  "here is to a great 2027",
  "steady health and clear days",
  "fewer bugs, deeper calm",
  "open doors and good company",
] as const;

export function slugifyName(input: string): string {
  const cleaned = input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 40);
  return cleaned || "friend";
}

function unslugifyName(slug: string): string {
  const decoded = decodeURIComponent(slug).replace(/-/g, " ").trim();
  if (!decoded) return "Friend";
  return decoded
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
    .slice(0, 40);
}

function encodeBase64Url(value: string): string {
  if (typeof window !== "undefined") {
    const bytes = new TextEncoder().encode(value);
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  return Buffer.from(value, "utf8").toString("base64url");
}

function decodeBase64Url(token: string): string {
  try {
    if (typeof window !== "undefined") {
      const padded = token.replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(padded);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      return new TextDecoder().decode(bytes);
    }
    return Buffer.from(token, "base64url").toString("utf8");
  } catch {
    return "";
  }
}

export function encodeCardSharePath({
  recipient,
  sender,
  wish,
  stock,
}: {
  recipient: string;
  sender: string;
  wish: string;
  stock: PaperStock;
}): string {
  const slug = slugifyName(recipient);
  const params = new URLSearchParams();

  const trimmedSender = sender.trim();
  if (trimmedSender && trimmedSender.toLowerCase() !== "gozirim") {
    params.set("f", trimmedSender.slice(0, 40));
  }

  const trimmedWish = wish.trim();
  if (trimmedWish) {
    const presetIndex = QUICK_WISHES.findIndex(
      (preset) => preset.toLowerCase() === trimmedWish.toLowerCase()
    );
    if (presetIndex > 0) {
      params.set("w", String(presetIndex));
    } else if (presetIndex === -1) {
      params.set("m", encodeBase64Url(trimmedWish.slice(0, 90)));
    }
  }

  if (stock === "carbon") params.set("s", "c");
  else if (stock === "linen") params.set("s", "l");

  const query = params.toString();
  return query ? `/for/${slug}?${query}` : `/for/${slug}`;
}

function firstString(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

export function decodeCardRoute(
  recipientSlug: string,
  searchParams: Record<string, string | string[] | undefined>
): {
  recipient: string;
  sender: string;
  customWish: string;
  stock: PaperStock;
} {
  const recipient = unslugifyName(recipientSlug);
  const sender =
    firstString(searchParams.f).trim().slice(0, 40) ||
    firstString(searchParams.from).trim().slice(0, 40);

  let customWish = "";
  const presetParam = firstString(searchParams.w);
  const encodedParam = firstString(searchParams.m);
  const legacyWish = firstString(searchParams.wish);

  if (presetParam) {
    const idx = Number.parseInt(presetParam, 10);
    if (idx >= 0 && idx < QUICK_WISHES.length) {
      customWish = QUICK_WISHES[idx];
    }
  } else if (encodedParam) {
    customWish = decodeBase64Url(encodedParam).trim().slice(0, 90);
  } else if (legacyWish) {
    customWish = legacyWish.trim().slice(0, 90);
  }

  const rawStock = firstString(searchParams.s) || firstString(searchParams.stock);
  let stock: PaperStock = "stone";
  if (rawStock === "c" || rawStock === "carbon") stock = "carbon";
  else if (rawStock === "l" || rawStock === "linen") stock = "linen";

  return { recipient, sender, customWish, stock };
}
