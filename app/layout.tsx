import type { Metadata } from "next";
import { Cormorant_Garamond, DM_Sans, Oswald } from "next/font/google";
import { themeInitScript } from "@/lib/theme-script";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Alexander Klondiras — Freelance Film Editor",
  description:
    "Portfolio of Alexander Klondiras, freelance film editor based in Stockholm. Rhythm, atmosphere, and detail.",
  openGraph: {
    title: "Alexander Klondiras — Freelance Film Editor",
    description:
      "Freelance film editor based in Stockholm. Crafting compelling stories through precise editing.",
    locale: "en_SE",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      className={`${cormorant.variable} ${oswald.variable} ${dmSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
