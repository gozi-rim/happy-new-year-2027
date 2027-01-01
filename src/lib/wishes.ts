import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { list, put } from "@vercel/blob";
import { z } from "zod";
import {
  buildContactHref,
  contactPlatforms,
  focusAreas,
  type ContactPlatform,
  type FocusArea,
} from "@/lib/partner-match";
import { stripControlChars } from "@/lib/security";

export const wishCategories = [
  "self",
  "friends",
  "family",
  "general",
  "custom",
] as const;
export type WishCategory = (typeof wishCategories)[number];

const cleanString = () => z.string().transform((v) => stripControlChars(v).trim());

export const createWishSchema = z
  .object({
    name: cleanString()
      .pipe(
        z
          .string()
          .min(2, "Please enter at least 2 characters for your name.")
          .max(50, "Name must be 50 characters or fewer.")
      ),
    role: cleanString()
      .pipe(z.string().max(60, "Role or city must be 60 characters or fewer."))
      .optional()
      .default(""),
    category: z.enum(wishCategories, {
      message: "Please pick a valid category.",
    }),
    customRecipient: cleanString()
      .pipe(z.string().max(40, "Recipient must be 40 characters or fewer."))
      .optional()
      .default(""),
    referredBy: cleanString()
      .pipe(
        z.string().max(40, "Community name must be 40 characters or fewer.")
      )
      .optional()
      .default(""),
    message: cleanString()
      .pipe(
        z
          .string()
          .min(6, "Please write a wish of at least 6 characters.")
          .max(280, "Keep your wish to 280 characters or fewer.")
      ),
    openToPartner: z.boolean().optional().default(false),
    focusArea: z.enum(focusAreas).optional(),
    contactPlatform: z.enum(contactPlatforms).optional(),
    contactHandle: cleanString()
      .pipe(z.string().max(80, "Contact must be 80 characters or fewer."))
      .optional()
      .default(""),
  })
  .superRefine((data, ctx) => {
    if (data.category === "custom" && data.customRecipient.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["customRecipient"],
        message: "Please enter who this note is for.",
      });
    }
    if (data.openToPartner) {
      if (!data.focusArea) {
        ctx.addIssue({
          code: "custom",
          path: ["focusArea"],
          message: "Please pick a 2027 focus area so we can match you.",
        });
      }
      if (!data.contactPlatform) {
        ctx.addIssue({
          code: "custom",
          path: ["contactPlatform"],
          message: "Please choose how a partner can reach you.",
        });
      }
      if (data.contactHandle.length < 2) {
        ctx.addIssue({
          code: "custom",
          path: ["contactHandle"],
          message: "Please enter your handle, email, or link.",
        });
      } else if (
        data.contactPlatform &&
        buildContactHref(data.contactPlatform, data.contactHandle) === null
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["contactHandle"],
          message:
            "Please enter a valid handle, email, or phone number for that platform.",
        });
      }
    }
  });

export type CreateWishInput = z.infer<typeof createWishSchema>;

export interface WishRecord {
  id: string;
  name: string;
  role: string;
  category: WishCategory;
  customRecipient?: string;
  referredBy?: string;
  message: string;
  createdAt: string;
  openToPartner?: boolean;
  focusArea?: FocusArea;
  contactPlatform?: ContactPlatform;
  contactHandle?: string;
}

const REFERRAL_ALIASES: Record<string, string> = {
  jullians: "Jullians",
  julirose: "Julirose (Jullians)",
  "julirose jullians": "Julirose (Jullians)",
  gln: "GLN (Jullians)",
  "gln jullians": "GLN (Jullians)",
  housenest: "House Nest (Jullians)",
  "house nest": "House Nest (Jullians)",
  "house nest jullians": "House Nest (Jullians)",
};

export function formatReferralLabel(raw: string): string {
  const cleaned = stripControlChars(raw)
    .replace(/[-_]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 40);
  if (!cleaned) return "";

  const alias = REFERRAL_ALIASES[cleaned.toLowerCase()];
  if (alias) return alias;

  return cleaned
    .split(" ")
    .map((word) =>
      word === word.toLowerCase()
        ? word.charAt(0).toUpperCase() + word.slice(1)
        : word
    )
    .join(" ");
}

export type PublicWishRecord = Omit<WishRecord, "contactHandle">;

export function toPublicWish(wish: WishRecord): PublicWishRecord {
  const { contactHandle: _hidden, ...publicFields } = wish;
  void _hidden;
  return publicFields;
}

const LOCAL_DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_DATA_FILE = path.join(LOCAL_DATA_DIR, "wishes.json");
const DATA_DIR = process.env.VERCEL === "1" ? os.tmpdir() : LOCAL_DATA_DIR;
const DATA_FILE =
  process.env.VERCEL === "1"
    ? path.join(os.tmpdir(), "gozirim-wishes-2027.json")
    : LOCAL_DATA_FILE;

const SEED_WISHES: WishRecord[] = [
  {
    id: "seed-2027-gozirim",
    name: "Blessed Onyenaucheya",
    role: "Product Engineer, Port Harcourt",
    category: "self",
    message:
      "Building clean software, staying consistent with my craft, and checking in with fellow builders throughout 2027.",
    createdAt: "2027-01-01T10:15:00.000Z",
    openToPartner: true,
    focusArea: "building",
    contactPlatform: "x",
    contactHandle: "@goziriminc",
  },
  {
    id: "seed-2027-01",
    name: "Tomiwa Adeyemi",
    role: "Frontend Engineer, Lagos",
    category: "self",
    message:
      "Wishing everyone shipping software in 2027 fewer late-night regressions, calmer sprints, and products people genuinely enjoy opening.",
    createdAt: "2027-01-01T00:08:00.000Z",
  },
  {
    id: "seed-2027-02",
    name: "Chisom Okafor",
    role: "Port Harcourt",
    category: "friends",
    message:
      "May this year bring steady health, open doors, and unhurried weekends with the people who make life worth building for.",
    createdAt: "2027-01-01T01:24:00.000Z",
  },
  {
    id: "seed-2027-03",
    name: "Nnamdi & Ngozi",
    role: "Abuja",
    category: "family",
    message:
      "Praying for peace at home, wisdom in every decision, and joy that stays long after the January greetings quiet down.",
    createdAt: "2027-01-01T03:12:00.000Z",
  },
  {
    id: "seed-2027-04",
    name: "Hannah Patel",
    role: "Design Lead, London",
    category: "self",
    message:
      "Here is to clear typography, honest interfaces, and teams that care about the small interactions nobody writes a ticket for.",
    createdAt: "2027-01-01T06:45:00.000Z",
  },
  {
    id: "seed-2027-05",
    name: "David Kamau",
    role: "Hardware Systems, Nairobi",
    category: "self",
    message:
      "May your boards power up on the first revision and your curiosity stay sharp through every prototype in 2027.",
    createdAt: "2027-01-01T08:15:00.000Z",
  },
  {
    id: "seed-2027-06",
    name: "Sade Bello",
    role: "Product Researcher, Ibadan",
    category: "general",
    message:
      "Happy New Year to everyone reading this. Take one quiet step each week toward the life and craft you actually want.",
    createdAt: "2027-01-01T09:40:00.000Z",
  },
];

function normalizeWish(item: WishRecord): WishRecord {
  const legacyCategory = String(item.category);
  const normalizedCategory: WishCategory =
    legacyCategory === "builders" ? "self" : item.category;
  return { ...item, category: normalizedCategory };
}

function hasBlobToken(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function ensureLocalStore(): Promise<WishRecord[]> {
  try {
    const raw = await readFile(DATA_FILE, "utf8");
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed)) {
      return parsed as WishRecord[];
    }
  } catch {
    let seed = SEED_WISHES;
    if (process.env.VERCEL === "1") {
      try {
        const bundledRaw = await readFile(LOCAL_DATA_FILE, "utf8");
        const bundledParsed = JSON.parse(bundledRaw) as unknown;
        if (Array.isArray(bundledParsed)) {
          seed = bundledParsed as WishRecord[];
        }
      } catch {
        seed = SEED_WISHES;
      }
    }
    try {
      await mkdir(DATA_DIR, { recursive: true });
      await writeFile(DATA_FILE, JSON.stringify(seed, null, 2), "utf8");
    } catch {
      // Fall back to returning in-memory seed if filesystem is read-only
    }
    return seed;
  }
  return SEED_WISHES;
}

export async function getWishes(): Promise<WishRecord[]> {
  if (hasBlobToken()) {
    try {
      const { blobs } = await list({ prefix: "wishes/", limit: 100 });
      const fetched = await Promise.all(
        blobs.map(async (blob) => {
          try {
            const res = await fetch(blob.url, { cache: "no-store" });
            if (!res.ok) return null;
            return (await res.json()) as WishRecord;
          } catch {
            return null;
          }
        })
      );

      const merged = new Map<string, WishRecord>();
      for (const seed of SEED_WISHES) {
        merged.set(seed.id, normalizeWish(seed));
      }
      for (const item of fetched) {
        if (
          item &&
          typeof item.id === "string" &&
          typeof item.message === "string"
        ) {
          merged.set(item.id, normalizeWish(item));
        }
      }

      return Array.from(merged.values()).sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    } catch {
      // Fall through to local/seed fallback if Blob list fails transiently
    }
  }

  const wishes = await ensureLocalStore();
  return [...wishes]
    .map(normalizeWish)
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function getPublicWishes(): Promise<PublicWishRecord[]> {
  const wishes = await getWishes();
  return wishes.map(toPublicWish);
}

export async function getWishById(id: string): Promise<WishRecord | null> {
  const wishes = await getWishes();
  return wishes.find((w) => w.id === id) ?? null;
}

export async function addWish(input: CreateWishInput): Promise<WishRecord> {
  const nextWish: WishRecord = {
    id: `wish-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name,
    role: input.role ?? "",
    category: input.category,
    ...(input.category === "custom" && input.customRecipient
      ? { customRecipient: input.customRecipient }
      : {}),
    ...(input.referredBy ? { referredBy: input.referredBy } : {}),
    message: input.message,
    createdAt: new Date().toISOString(),
    ...(input.openToPartner
      ? {
          openToPartner: true,
          focusArea: input.focusArea,
          contactPlatform: input.contactPlatform,
          contactHandle: input.contactHandle,
        }
      : {}),
  };

  if (hasBlobToken()) {
    await put(
      `wishes/${Date.now()}-${nextWish.id}.json`,
      JSON.stringify(nextWish),
      {
        access: "public",
        addRandomSuffix: false,
        contentType: "application/json",
      }
    );
    return nextWish;
  }

  const existing = await ensureLocalStore();
  const updated = [nextWish, ...existing];
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(updated, null, 2), "utf8");
  return nextWish;
}
