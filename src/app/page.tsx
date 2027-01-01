import React from "react";
import { CelebrationProvider } from "@/components/celebration-canvas";
import { CornerChrome } from "@/components/corner-chrome";
import { HeroSection } from "@/components/hero-section";
import {
  KeepsakeStudio,
  type PaperStock,
} from "@/components/keepsake-studio";
import { MonthIntentions } from "@/components/month-intentions";
import { SiteFooter } from "@/components/site-footer";
import { WishWall } from "@/components/wish-wall";
import { formatReferralLabel, getPublicWishes } from "@/lib/wishes";

export const dynamic = "force-dynamic";

function firstString(value: string | string[] | undefined): string {
  if (typeof value === "string") return value;
  if (Array.isArray(value) && typeof value[0] === "string") return value[0];
  return "";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const recipient = firstString(params.to).slice(0, 40);
  const sender = firstString(params.from).slice(0, 40);
  const customWish = firstString(params.wish).slice(0, 90);
  const rawStock = firstString(params.stock);
  const stock: PaperStock =
    rawStock === "carbon" || rawStock === "linen" ? rawStock : "stone";
  const initialRef = formatReferralLabel(firstString(params.ref));

  const initialWishes = await getPublicWishes();

  return (
    <CelebrationProvider>
      <CornerChrome />
      <main>
        <HeroSection
          recipient={recipient}
          sender={sender}
          customWish={customWish}
        />
        <MonthIntentions />
        <KeepsakeStudio
          initialRecipient={recipient}
          initialSender={sender}
          initialWish={customWish}
          initialStock={stock}
        />
        <WishWall initialWishes={initialWishes} initialRef={initialRef} />
      </main>
      <SiteFooter />
    </CelebrationProvider>
  );
}
