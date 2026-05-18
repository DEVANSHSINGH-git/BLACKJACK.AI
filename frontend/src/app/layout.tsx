import type { Metadata } from "next";
import { Inter, Orbitron, Playfair_Display } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-orbitron",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BLACKJACK.AI — AI-Powered Competitive Blackjack",
  description:
    "AI-enhanced multiplayer strategy gaming platform with realtime gameplay, probability intelligence, and competitive ranking systems.",
  robots: "noindex, nofollow", // Private platform
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${orbitron.variable} ${playfair.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-casino-gradient font-sans antialiased">
        <div id="app-root" className="relative min-h-screen">
          {children}
        </div>
      </body>
    </html>
  );
}
