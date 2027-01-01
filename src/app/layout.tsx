import type { Metadata } from "next";
import { DM_Sans, Schibsted_Grotesk } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const schibstedGrotesk = Schibsted_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-schibsted",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://2027.gozirim.tech"),
  title: "Happy New Year 2027 | gozirim.tech",
  description:
    "A warm New Year 2027 greeting, monthly craft calendar, keepsake card studio, and wish wall from Blessed Onyenaucheya (Gozirim).",
  openGraph: {
    title: "Happy New Year 2027 | gozirim.tech",
    description:
      "Send a custom 2027 keepsake card, browse the monthly craft calendar, and sign the New Year wish wall.",
    type: "website",
    images: [
      {
        url: "/api/og",
        width: 1200,
        height: 630,
        alt: "Happy New Year 2027 | gozirim.tech",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Happy New Year 2027 | gozirim.tech",
    description:
      "Send a custom 2027 keepsake card and sign the New Year wish wall.",
    images: ["/api/og"],
  },
};

const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('gozirim-ny-theme');
    if (stored === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (stored === 'light') {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${schibstedGrotesk.variable} ${dmSans.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-canvas text-ink-primary antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
