import type { Metadata } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://vanguardretreats.com"),
  title: {
    default: "Vanguard Retreats",
    template: "%s | Vanguard Retreats",
  },
  description: "Curated performance and longevity retreats for executives, founders, and high achievers.",
  openGraph: {
    title: "Vanguard Retreats",
    description: "Curated performance and longevity retreats for executives, founders, and high achievers.",
    url: "https://vanguardretreats.com",
    siteName: "Vanguard Retreats",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vanguard Retreats",
    description: "Curated performance and longevity retreats for executives, founders, and high achievers.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.variable} ${cormorant.variable}`}>
        {children}
      </body>
    </html>
  );
}
