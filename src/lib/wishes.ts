import { mkdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { z } from "zod";

export const wishCategories = [
  "self",
  "friends",
  "family",
  "general",
  "custom",
] as const;
export type WishCategory = (typeof wishCategories)[number];

export const createWishSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Please enter at least 2 characters for your name.")
      .max(50, "Name must be 50 characters or fewer."),
    role: z
      .string()
      .trim()
      .max(60, "Role or city must be 60 characters or fewer.")
      .optional()
      .default(""),
    category: z.enum(wishCategories, {
      message: "Please pick a valid category.",
    }),
    customRecipient: z
      .string()
      .trim()
      .max(40, "Recipient must be 40 characters or fewer.")
      .optional()
      .default(""),
    message: z
      .string()
      .trim()
      .min(6, "Please write a wish of at least 6 characters.")
      .max(280, "Keep your wish to 280 characters or fewer."),
  })
  .superRefine((data, ctx) => {
    if (data.category === "custom" && data.customRecipient.length < 2) {
      ctx.addIssue({
        code: "custom",
        path: ["customRecipient"],
        message: "Please enter who this note is for.",
      });
    }
  });

export type CreateWishInput = z.infer<typeof createWishSchema>;

export interface WishRecord {
  id: string;
  name: string;
  role: string;
  category: WishCategory;
  customRecipient?: string;
  message: string;
  createdAt: string;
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

async function ensureStore(): Promise<WishRecord[]> {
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
  const wishes = await ensureStore();
  return [...wishes]
    .map((item) => {
      const legacyCategory = String(item.category);
      const normalizedCategory: WishCategory =
        legacyCategory === "builders" ? "self" : item.category;
      return { ...item, category: normalizedCategory };
    })
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export async function addWish(input: CreateWishInput): Promise<WishRecord> {
  const existing = await ensureStore();
  const nextWish: WishRecord = {
    id: `wish-${crypto.randomUUID().slice(0, 8)}`,
    name: input.name,
    role: input.role ?? "",
    category: input.category,
    ...(input.category === "custom" && input.customRecipient
      ? { customRecipient: input.customRecipient }
      : {}),
    message: input.message,
    createdAt: new Date().toISOString(),
  };

  const updated = [nextWish, ...existing];
  await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(updated, null, 2), "utf8");
  return nextWish;
}
