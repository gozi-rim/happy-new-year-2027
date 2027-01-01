import React from "react";
import type { Metadata } from "next";
import { CelebrationProvider } from "@/components/celebration-canvas";
import { CornerChrome } from "@/components/corner-chrome";
import { HeroSection } from "@/components/hero-section";
import { KeepsakeStudio } from "@/components/keepsake-studio";
import { MonthIntentions } from "@/components/month-intentions";
import { SiteFooter } from "@/components/site-footer";
import { WishWall } from "@/components/wish-wall";
import { decodeCardRoute } from "@/lib/share-card";
import { formatReferralLabel, getPublicWishes } from "@/lib/wishes";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ recipient: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const { recipient: slug } = await params;
  const query = await searchParams;
  const card = decodeCardRoute(slug, query);
  const title = `Happy New Year, ${card.recipient} | gozirim.tech`;
  const description = card.customWish
    ? `A 2027 keepsake card from ${card.sender || "Gozirim"}: ${card.customWish}`
    : `A 2027 keepsake card from ${card.sender || "Gozirim"} wishing you a great year ahead.`;

  const ogParams = new URLSearchParams();
  ogParams.set("to", card.recipient);
  if (card.sender) ogParams.set("from", card.sender);
  if (card.customWish) ogParams.set("wish", card.customWish);
  if (card.stock !== "stone") ogParams.set("stock", card.stock);
  const ogUrl = `/api/og?${ogParams.toString()}`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      images: [
        {
          url: ogUrl,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogUrl],
    },
  };
}

export default async function PersonalizedCardPage({
  params,
  searchParams,
}: {
  params: Promise<{ recipient: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { recipient: slug } = await params;
  const query = await searchParams;
  const card = decodeCardRoute(slug, query);
  const rawRef =
    typeof query.ref === "string"
      ? query.ref
      : Array.isArray(query.ref) && typeof query.ref[0] === "string"
      ? query.ref[0]
      : "";
  const initialRef = formatReferralLabel(rawRef);
  const initialWishes = await getPublicWishes();

  return (
    <CelebrationProvider>
      <CornerChrome />
      <main>
        <HeroSection
          recipient={card.recipient}
          sender={card.sender}
          customWish={card.customWish}
        />
        <MonthIntentions />
        <KeepsakeStudio
          initialRecipient={card.recipient}
          initialSender={card.sender}
          initialWish={card.customWish}
          initialStock={card.stock}
        />
        <WishWall initialWishes={initialWishes} initialRef={initialRef} />
      </main>
      <SiteFooter />
    </CelebrationProvider>
  );
}
